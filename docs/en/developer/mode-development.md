# Mode Bundle v1 & Plugin Development Guide

This guide explains how to design, build, validate, and distribute custom **Modes** using **Mode Bundle v1** (`mode.toml`), the host-controlled Sandbox Execution Layer, Agent Skills, and the `Apache-2.0`-licensed `@saturn-universe/plugin-sdk` v1.

<SaturnDiagram
  name="saturn-mode-bundle-lifecycle"
  alt="Mode Bundle v1 anatomy, configuration precedence, and AI-assisted development workflow"
  caption="Mode Bundle v1 package layout, 3-layer merge precedence, and AI-assisted build-verify loop"
/>

::: tip Want AI to build a Mode for you?
See the hands-on walkthrough for generating, validating, and iterating on a Mode Bundle v1 with Saturn itself or another coding agent: [Build a Mode with AI](/en/developer/ai-mode-development).
:::

## 1. Mode Lifecycle

One Runtime Host owns the workspace, SQLite journal, and artifact store. It opens them once for all sessions. The startup Mode is the default for sessions without a selection.

1. The Host starts with the built-in `default@1` Mode, scans `$SATURN_HOME/modes/*/mode.toml` (default `~/.saturn/modes/*/mode.toml`), then applies `[modes."<ref>"]` overrides from `config.toml`. The scan sorts directories by name and uses the last definition when packages share a ref. Config overrides preserve fields they omit.
2. The Host and CLI use the same selector. A versioned reference selects that exact mode. A short name such as `code-audit` selects the highest matching version. Two digit-only versions compare numerically. Other pairs compare using locale order. The legacy name `m4-c` selects `default@1`.
3. In an open session, use `/mode <name|name@version>` or send `session.mode.select` with `sessionId` and `modeRef`. The Host returns `SESSION_BUSY` while a Run is created, running, paused, or cancelling. Every accepted Run freezes its Mode and contributions for its lifetime. An explicit Mode on `run.submit` must match the session's selection or default.
4. The Host mounts each in-use Mode in an isolated Cordis scope. When the last session leaves a scope, the Host disposes its plugins, hooks, and tools before activating the next scope. Other sessions can continue using their scopes. Failed activation restores the previous scope and selection.
5. When building a model request, Saturn represents calls from older Modes to tools absent from the current tool list as historical text (tool name, up to 512 UTF-8 bytes of arguments, and up to 1,024 UTF-8 bytes of result text) while retaining original messages in the SQLite journal.

A `ModeDefinition` controls six layers: `prompts`, `tools`, `plugins`, `sandbox`, `team`, and `skills`.

## 2. Mode Bundle v1 Specification & `mode.toml`

A **Mode Bundle v1** is a self-contained directory or Git repository with `mode.toml` at its root. It can declare one or more Mode refs alongside prompts, Cordis plugins, Skills, and unit tests.

### `[bundle]` Manifest Fields

| Field | Type | Required | Validation | Description |
| --- | --- | :---: | --- | --- |
| `schema_version` | `1` | Recommended | Literal `1` | Mode Bundle manifest specification version |
| `name` | `string` | Recommended | `/^[a-z0-9][a-z0-9._-]{0,63}$/` | Bundle package identifier |
| `version` | `string` | Recommended | Strict SemVer (e.g. `1.0.0`) | Bundle semantic version |
| `min_saturn_version` | `string` | Recommended | Strict SemVer (including prerelease) | Minimum Saturn version; Host rejects loading with an upgrade message if older |
| `license` | `string` | No | SPDX ID | e.g. `Apache-2.0`, `MIT`, `AGPL-3.0-only` |
| `homepage` | `string` | No | URL | Project homepage or repository |
| `description` | `string` | No | Text | Short summary |

### External Prompt File Rules

In `mode.toml`, `instructions_file` and `text_file` can reference external Markdown files instead of inline `instructions` / `text` (mutually exclusive):
- Relative to `mode.toml` only — no absolute paths, `..`, `:`, or `\0`;
- Must end with `.md` and resolve to a regular, unlinked file (`nlink === 1`) inside the bundle;
- Maximum **`16 KiB`** valid UTF-8 per file.

```text
code-audit/
  mode.toml
  prompts/
    instructions.md
    core.md
    worker.md
  plugin/
    index.mjs
  skills/
    review/
      SKILL.md
```

```toml
[bundle]
schema_version = 1
name = "code-audit"
version = "1.0.0"
min_saturn_version = "0.1.2-dev.14"
license = "AGPL-3.0-only"
homepage = "https://example.com/code-audit"
description = "Static review and reporting"

[modes."code-audit@1"]
display_name = "Code Audit Mode"
description = "Read-focused static audit with isolated Docker verification"
# remote_write = false

[modes."code-audit@1".prompts]
instructions_file = "prompts/instructions.md"

[modes."code-audit@1".prompts.core]
mode = "append"
text_file = "prompts/core.md"

[[modes."code-audit@1".prompts.roles.worker]]
id = "review-worker"
priority = 30
required = true
text_file = "prompts/worker.md"

[modes."code-audit@1".tools]
workspace_tools = true
process_manager = true
builtin_agent_tools = true
permission_mode = "default"       # "strict" | "default" | "full"

[modes."code-audit@1".tools.roles.main]
denied_tools = ["write_file", "shell"]

[modes."code-audit@1".reasoning]
main_effort = "low"
worker_effort = "medium"

[modes."code-audit@1".plugins.audit_helper]
enabled = true
entry = "./plugin/index.mjs"
allowed_tools = ["audit_record_finding", "audit_list_findings"]
read_only_tools = ["audit_list_findings"]
auto_approve_tools = ["audit_record_finding"]

[modes."code-audit@1".sandbox]
backend = "docker"                # "host" | "docker" | "gvisor" | "sysbox"
scope = "per_run_and_worker"      # "none" | "per_run_and_worker"
image = "saturn-sandbox:latest"
network = "none"                  # "none" | "internal" | "proxy" | "strict_proxy" | "bridge"
fallback_policy = "fail_closed"   # "fail_closed" | "allow_host_fallback"

[[modes."code-audit@1".sandbox.readonly_mounts]]
host_path = "/opt/shared-rules"
container_path = "/readonly/rules"

[modes."code-audit@1".sandbox.resources]
# gpu_device = 0                  # Optional single NVIDIA GPU for main Docker container
cpus = 2
memory_mb = 2048
pids_limit = 256
disk_soft_limit_mb = 2048

[modes."code-audit@1".sandbox.retention]
mode = "ttl"                      # "always" | "on_success" | "ttl"
ttl_hours = 24
```

External prompt files (`instructions_file` / `text_file`) resolve relative to `mode.toml`, must be regular `.md` files inside the bundle, and may contain up to 16 KiB of valid UTF-8.

### Container Proxies, CA Mounts & Strict Egress (`strict_proxy`)

- **Ordinary proxy (`network = "proxy"`)**: The sandbox keeps its configured Docker network (default `bridge`) and receives both lowercase and uppercase HTTP/HTTPS proxy variables from `proxy_url`. To reach a proxy running on a Linux Docker host, opt in to Docker's host gateway mapping via `extra_hosts`:

```toml
[modes."code-audit@1".sandbox]
backend = "docker"
scope = "per_run_and_worker"
network = "proxy"
proxy_url = "http://host.docker.internal:8888"

[modes."code-audit@1".sandbox.extra_hosts]
"host.docker.internal" = "host-gateway"
```

- **Dynamic plugin provider (`registerSandboxConfigProvider`)**: Trusted Mode plugins can register a resolver in `setup(api)` with `scope: 'run'` (per-Run port) or `scope: 'session'` (reused within the Session) returning `proxyUrl`, `/readonly/` CA mounts, and env vars (`SSL_CERT_FILE`, `NODE_EXTRA_CA_CERTS`, `REQUESTS_CA_BUNDLE`). Precedence is `run` > `session` > static Mode config.
- **Strict allowlisted egress (`network = "strict_proxy"`)**: Requires Docker Engine 28+ (internal bridge with isolated gateway mode) and Python 3.11+ in the proxy image. Workloads join an isolated internal bridge without a default route; only a Saturn-managed proxy bridges outbound traffic and permits HTTP/HTTPS CONNECT to exact `host:port` entries in `allowed_destinations`. If the proxy exits, direct egress remains blocked.

```toml
[modes."code-audit@1".sandbox]
backend = "docker"
scope = "per_run_and_worker"
network = "strict_proxy"

[modes."code-audit@1".sandbox.strict_proxy]
allowed_destinations = ["packages.example.com:443", "status.example.com:80"]
# image = "saturn-sandbox:latest"
```

### Runtime Tuning, Worker Routing & Team Orchestration

Modes can also define `[modes."<ref>".limits]`, `[modes."<ref>".retry]`, `[modes."<ref>".compaction]`, `[modes."<ref>".worker]`, and `[modes."<ref>".team]`:

```toml
[modes."code-audit@1".limits]
model_timeout_ms = 120000
stream_idle_timeout_ms = 30000
request_total_timeout_ms = 180000
shell_timeout_ms = 60000
max_parallel_tools = 4

[modes."code-audit@1".worker]
provider_id = "local"
model_id = "small"
max_total_tokens = 12000
max_turns = 2

[modes."code-audit@1".team]
max_depth = 1
default_concurrency = 2
max_concurrency = 4
max_active_depth1 = 4
worker_soft_checkpoint_ms = 900000
default_preset = "audit-review"
```

- Each member in `spawn_team` or a TOML preset may set `modeRef`, `providerId` / `modelId`, and independent `limits` (`maxTotalTokens` / `maxTurns`, where `0` lifts that worker cap while Run-wide limits still apply). Saturn freezes each worker's route, Provider binding, and budgets at admission, restores them across Host restarts, and releases its Cordis scope reference when the worker ends.
- **Key invariants**:
  - Do not duplicate `instructions`, `allowed_tools`, or `denied_tools` at both top-level and nested Mode tables.
  - `read_only_tools` and `auto_approve_tools` must be subsets of `allowed_tools`.
  - Trusted config (`$SATURN_HOME/modes/`, `~/.saturn/config.toml`, or `--config`) is required to enable executable plugins.
  - Every `sandbox.readonly_mounts[].container_path` must normalize under `/readonly/`.

### Ship a terminal theme with a Mode

Put `themes/harbor.toml` next to the bundle's `mode.toml` and add the following table to the manifest. Replace `notes@1` with your Mode ref.

```toml
[modes."notes@1".tui]
theme = "harbor"
```

Run `saturn mode check ./notes` to check the recommendation. After installation, users can select `/theme notes@1/harbor`. Automatic switching requires `follow_mode_theme = true` in the client's `tui.toml`. See [Bundle themes with a Mode](../guide/themes#mode-themes).

## 3. `@saturn-universe/plugin-sdk` v1 API (`Apache-2.0`)

`packages/plugin-sdk/src/index.ts` defines the versioned plugin contract (`Apache-2.0`, usable for open-source or proprietary plugins):

- `SATURN_PLUGIN_API_VERSION` is `1`. `SATURN_PLUGIN_SDK_VERSION` is the installed SDK package version. Use `defineSaturnPlugin` or `defineCordisPlugin<Config, Context>` to define plugins. `validatePluginCompatibility` includes SemVer prereleases when checking `dependencies` and `peerDependencies` and skips `devDependencies`.
- **`SaturnPluginRegistrarV1` surface**:

| Member | Purpose |
| --- | --- |
| `pluginId` / `pluginVersion` / `workspaceRoot` / `logger` | Plugin identity, workspace root, and structured Pino logger |
| `registerTool(definition, handler, options?)` | Registers a tool (`source`/`version`/`supportsIdempotencyKey`/`supportsReconcile` optional; defaults filled by Host); returns a disposer |
| `registerModelProfile(profile)` | Contributes a `ProviderProfile` |
| `registerContextProvider(provider, options?)` | Injects prompt or background sections during context assembly |
| `registerHook(hook, options?)` | Registers `RuntimeHooks` (such as `evaluateToolPermission`) |
| `defineSandboxJob(spec)` | Binds an in-image executable for deterministic offline sandbox jobs |
| `registerSandboxConfigProvider(provider)` | Dynamically provides `run`/`session`-scoped sandbox proxy, `/readonly/` CA mounts, and env vars |
| `resolveSessionPaths(sessionId)` | Resolves workspace-contained per-session directories (`sessionDir` / `assetsDir` / `pluginDataDir`) owned by this plugin |
| `resolveWorkspaceAssignment(context)` | Returns the caller's team role (`main` / `worker`) and optional `workSubpath` |
| `syncWorkspaceSubpaths(context, subpaths)` | Mirrors newly created Host workspace paths into an active sandboxed main container |
| `onWorkerLifecycle(listener)` | Subscribes to Worker sandbox lifecycle events (`started` / `completed`) |
| `registerSecret(value)` / `redactValue(value)` | Registers secrets with the Host redactor and redacts structured log/export values |
| `reportStatus(status)` | Reports non-sensitive plugin status fields (e.g., `boardUrl`) for `/board` and sidebar display |
| `queryToolExecutions(query?)` | Pages redacted settled tool execution records and artifact refs for the current Run (default 20, max 50) |
| `registerCompletionGuard(id, guard)` | Evaluates whether a Run can finish (`allow`), wait (`wait`), or admit a follow-up Coordinator turn (`continue`) |
| `bindCoordinatorWake(runId?)` | Captures a wake handle from a Run callback to wake the Coordinator when external state changes |
| `createBoardActionGrant(runId)` | Mints a short-lived Run-scoped grant for authenticated `board.action` requests |
| `onDispose(cleanup)` | Registers async cleanup invoked on plugin deactivation or Host shutdown |

### Append Dynamic Background

Import `BackgroundSection` from `@saturn-universe/plugin-sdk` to define the `background` sections a Context Provider returns. Omit `placement` to put stable material in the prefix. Set `placement: 'suffix'` for small, frequent changes. Regular model requests using tool set `11` or `mcp-compact-v2-*` append these sections after the conversation input, including when a continuation has a frozen prefix.

Keep each section `id` stable within the Run. Saturn skips a section when its text matches the version last delivered for that ID in the current history epoch. Earlier delivered versions replay with the conversation, so use short updates. Other tool sets and side-context requests follow the existing prefix or frozen-context rules.

### Tool Permissions, Operator Requests & Completion Guards

- **Tool permissions & settled records**: `evaluateToolPermission(request, permission)` receives deep-frozen validated tool `arguments` plus `agentSessionId`, `memberId`, and `role`, and may return `ask` or `deny` to tighten permissions. Call `await api.queryToolExecutions?.({ agentSessionId, limit })` inside a Run callback to inspect redacted settled tool calls in settlement order.
- **Durable operator requests (`ask_operator`)**: Supports `text`, `choice` (with `{ id, label }` options), and `external` requests. Pauses the caller's turn, releases its worker slot, survives Host restarts, and resumes the originating turn once answered via `/respond <request-id> text|choice|done|cancel` or remote `operator.respond`.
- **Completion guards**: `api.registerCompletionGuard(id, check)` runs when a Run is about to complete normally and returns `{ kind: 'allow' }`, `{ kind: 'wait', reason }`, or `{ kind: 'continue', reason, input }`. Pair with `api.bindCoordinatorWake()` captured during a Run callback to wake the Coordinator when external conditions settle.

### Choose a plugin interface

| Goal | Interface | Boundary |
| --- | --- | --- |
| Add a local command | `[[commands]]` and `setupCommands` | An idle local main session can invoke it. The model and remote clients cannot. |
| Share an approved resource | `registerRunResource` | Authorize members individually, including late joiners. Check availability after restart. |
| Run a slow handler | `defineIsolatedTool` and `registerTool` | The process runs with the user's OS permissions. Use a sandbox for filesystem or network restrictions. |
| Transfer a document | `defineArtifactExchange` | Name one receiving plugin and a versioned contract. Return the ID to the model and keep the bytes in the exchange. |

Check for optional SDK methods before use. Fail closed if a required resource is missing. For writes, persist a receipt keyed by `executionKey` and check it during reconciliation. The Host cannot infer whether an interrupted write succeeded.

See the [Mode SDK examples](https://github.com/Saturn-Universe/Saturn/blob/main/docs/mode-development.md) for provider lifecycle, cancellation and message limits.

## 4. Offline Sandbox Jobs & Durable Outputs

Trusted registrar plugins can bind a fixed executable shipped inside the sandbox image (requires `tools.process_manager`, writable main sandbox, `network = "none"`, and target services disabled):

```js
const report = api.defineSandboxJob({
  id: 'dataset-report',
  program: '/opt/report/bin/summarize',
  args: ['/readonly/dataset'],
  timeoutMs: 30 * 60 * 1000,
  outputs: [{ path: 'summary.json', maxBytes: 1_048_576 }],
});
```

- `report.start(context)` launches the job and returns a handle (idempotency-key replay recovers its reservation).
- `report.read(context, handle, offsets)` streams incremental stdout/stderr; `report.stop(context, handle)` cancels execution.
- After successful exit, `await report.publish(context, handle)` atomically commits outputs to the session's `plugins/<plugin>/jobs/<handle>/files/` with a SHA-256 manifest artifact reference that survives sandbox retention cleanup.
- Starting a job with declared outputs records a pending delivery before launch. The Host verifies those outputs before completing the run and can reopen the original offline job directory after a restart. If delivery cannot be confirmed, the run reports `JOB_EXPORT_FAILED` and `on_success` retains the directory for recovery.

## 5. Complete Runnable Mode Bundle v1 Example (`dep-audit@1`)

Below is a complete, ready-to-run **Dependency Security Audit Mode** combining `mode.toml`, external role prompts, a Cordis plugin (custom tools + `registerCompletionGuard`), a Skill, and a zero-dependency Node test.

### Directory Tree

```text
dep-audit/
├── mode.toml
├── prompts/
│   ├── instructions.md
│   └── worker.md
├── plugin/
│   └── index.mjs
├── skills/
│   └── cve-triage/
│       └── SKILL.md
└── test/
    └── dep-audit.test.mjs
```

### `mode.toml`

```toml
[bundle]
schema_version = 1
name = "dep-audit"
version = "0.1.0"
min_saturn_version = "0.1.3-dev.13"
license = "Apache-2.0"
description = "Read-only dependency security audit with structured finding ledger"

[modes."dep-audit@1"]
display_name = "Dependency Security Audit"
description = "Inspect lockfiles and package manifests, record verified risks before completing"
remote_write = false

[modes."dep-audit@1".prompts]
instructions_file = "prompts/instructions.md"

[[modes."dep-audit@1".prompts.roles.worker]]
id = "dep-audit-worker"
priority = 20
required = true
text_file = "prompts/worker.md"

[modes."dep-audit@1".tools]
workspace_tools = true
process_manager = false
builtin_agent_tools = true
permission_mode = "strict"
denied_tools = ["write_file", "edit_file", "apply_patch", "shell"]

[modes."dep-audit@1".reasoning]
main_effort = "medium"
worker_effort = "high"

[modes."dep-audit@1".plugins.dep_audit]
enabled = true
entry = "./plugin/index.mjs"
allowed_tools = ["dep_record_finding", "dep_list_findings"]
read_only_tools = ["dep_list_findings"]
auto_approve_tools = ["dep_record_finding"]

[modes."dep-audit@1".sandbox]
backend = "host"
scope = "none"
fallback_policy = "fail_closed"
```

### `prompts/instructions.md` & `prompts/worker.md`

```markdown
<!-- prompts/instructions.md -->
You are the dependency security audit coordinator:
1. Locate all package manifests and lockfiles in the workspace (package.json, pnpm-lock.yaml, requirements.txt, Cargo.toml, etc.).
2. Record every verified finding with `dep_record_finding`, citing exact file paths, package names, and versions.
3. Even if no high-severity risks exist, record a `severity: "info"` summary entry before finishing.
```

```markdown
<!-- prompts/worker.md -->
Audit only the assigned subdirectory or lockfile. Report verifiable dependency risks only; never modify files.
```

### `plugin/index.mjs` (Tools + Completion Guard)

```js
export default {
  id: 'dep_audit',
  version: '0.1.0',
  kind: 'saturn-registrar',
  apiVersion: 1,
  sdkVersion: '0.1.3-dev.13',
  async setup(api) {
    const findings = [];

    api.registerTool(
      {
        name: 'dep_record_finding',
        version: '1',
        source: { kind: 'plugin', sourceId: 'dep_audit' },
        description: 'Record a verified dependency audit finding or summary conclusion.',
        effects: 'write',
        inputSchema: {
          type: 'object',
          properties: {
            pkg: { type: 'string', minLength: 1 },
            severity: { type: 'string', enum: ['critical', 'high', 'medium', 'low', 'info'] },
            evidence: { type: 'string', minLength: 1 },
          },
          required: ['pkg', 'severity', 'evidence'],
          additionalProperties: false,
        },
        supportsIdempotencyKey: true,
        supportsReconcile: false,
        concurrency: 'serial',
        timeoutMs: 2000,
      },
      {
        async invoke(input) {
          findings.push({ ...input, recordedAt: new Date().toISOString() });
          return {
            effect: 'applied',
            outcome: {
              status: 'success',
              content: [{ type: 'text', text: `Recorded #${findings.length}: ${input.pkg} (${input.severity})` }],
            },
          };
        },
      },
      { scope: { kind: 'global' } },
    );

    api.registerTool(
      {
        name: 'dep_list_findings',
        version: '1',
        source: { kind: 'plugin', sourceId: 'dep_audit' },
        description: 'List all dependency audit findings recorded in this run.',
        effects: 'read',
        inputSchema: { type: 'object', additionalProperties: false },
        supportsIdempotencyKey: true,
        supportsReconcile: false,
        concurrency: 'parallel',
        timeoutMs: 2000,
      },
      {
        async invoke() {
          return {
            effect: 'none',
            outcome: {
              status: 'success',
              content: [{ type: 'text', text: JSON.stringify(findings, null, 2) }],
            },
          };
        },
      },
      { scope: { kind: 'global' } },
    );

    // Completion guard: require at least one recorded audit entry before the Run settles
    api.registerCompletionGuard?.('require-audit-conclusion', async () => {
      if (findings.length > 0) return { kind: 'allow' };
      return {
        kind: 'continue',
        reason: 'No audit finding or conclusion recorded yet.',
        input: 'Call dep_record_finding at least once (use severity="info" if clean) before finishing.',
      };
    });
  },
};
```

### `skills/cve-triage/SKILL.md`

```markdown
---
name: cve-triage
description: Checklist for triaging dependency advisories and lockfile pins
---
Verify whether transitive vulnerabilities are reachable from runtime entrypoints; prioritize RCE, prototype pollution, and credential leaks.
```

### `test/dep-audit.test.mjs`

```js
import assert from 'node:assert/strict';
import test from 'node:test';
import plugin from '../plugin/index.mjs';

test('dep_audit records findings and unlocks completion guard', async () => {
  const tools = new Map();
  let guard;
  await plugin.setup({
    registerTool(def, handler) { tools.set(def.name, handler); },
    registerCompletionGuard(_id, fn) { guard = fn; },
  });

  assert.equal((await guard()).kind, 'continue');
  const res = await tools.get('dep_record_finding').invoke({
    pkg: 'lodash@4.17.15',
    severity: 'high',
    evidence: 'package-lock.json line 412',
  });
  assert.equal(res.outcome.status, 'success');
  assert.equal((await guard()).kind, 'allow');
});
```

---

## 6. Validation, Installation & Testing

```bash
saturn mode create code-audit
saturn mode check ./code-audit
saturn mode install ./code-audit
saturn mode list --json
saturn mode show code-audit --json
saturn mode check
```

Use `saturn mode create <name>` to scaffold a complete bundle (`mode.toml`, prompts, starter plugin, skill, and `package.json`). Installation accepts local directories, `github:owner/repo[/subpath]` shorthand, or Git URLs (`mode.toml` at repository root, supporting `--ref`, `--name`, `--force`, and `--json`). `saturn mode check` also validates SDK/Cordis SemVer ranges in `package.json` and reports sandbox warnings such as `strict_proxy` with `host`. Inside the Saturn repository, run the Mode and Plugin suites:

```bash
pnpm exec vitest run tests/single-host-mode.test.ts tests/external-plugins.test.ts packages/context/src/removed-tool-history.test.ts
```
