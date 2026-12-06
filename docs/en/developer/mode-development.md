# Mode Development Guide

This guide explains how to design, configure, extend, and test custom **Modes** in Saturn using `ModeDefinition` TOML configuration, the host-controlled Sandbox Execution Layer, Agent Skills, and `@saturn-universe/plugin-sdk` v1 (`Apache-2.0`).

## 1. Mode Lifecycle

One Runtime Host owns the workspace, SQLite journal, and artifact store. It opens them once for all sessions. The startup Mode is the default for sessions without a selection.

1. The Host starts with the built-in `default@1` Mode, scans `$SATURN_HOME/modes/*/mode.toml` (default `~/.saturn/modes/*/mode.toml`), then applies `[modes."<ref>"]` overrides from `config.toml`. The scan sorts directories by name and uses the last definition when packages share a ref. Config overrides preserve fields they omit.
2. The Host and CLI use the same selector. A versioned reference selects that exact mode. A short name such as `code-audit` selects the highest matching version. Two digit-only versions compare numerically. Other pairs compare using locale order. The legacy name `m4-c` selects `default@1`.
3. In an open session, use `/mode <name|name@version>` or send `session.mode.select` with `sessionId` and `modeRef`. The Host returns `SESSION_BUSY` while a Run is created, running, paused, or cancelling. Every accepted Run freezes its Mode and contributions for its lifetime. An explicit Mode on `run.submit` must match the session's selection or default.
4. The Host mounts each in-use Mode in an isolated Cordis scope. When the last session leaves a scope, the Host disposes its plugins, hooks, and tools before activating the next scope. Other sessions can continue using their scopes. Failed activation restores the previous scope and selection.
5. When building a model request, Saturn represents calls from older Modes to tools absent from the current tool list as historical text (tool name, up to 512 UTF-8 bytes of arguments, and up to 1,024 UTF-8 bytes of result text) while retaining original messages in the SQLite journal.

A `ModeDefinition` controls six layers: `prompts`, `tools`, `plugins`, `sandbox`, `team`, and `skills`.

## 2. Mode Bundle v1 & `mode.toml` Reference

A bundle can declare one or more Mode refs in a single `mode.toml` alongside its prompts, plugins, and Skills:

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

## 3. `@saturn-universe/plugin-sdk` v1 API (`Apache-2.0`)

`packages/plugin-sdk/src/index.ts` defines the versioned plugin contract (`Apache-2.0`, usable for open-source or proprietary plugins):

- **Helpers**: `SATURN_PLUGIN_API_VERSION = 1`, `defineSaturnPlugin`, `defineCordisPlugin`, `validatePluginCompatibility`
- **`SaturnPluginRegistrarV1` surface**:

| Member | Purpose |
| --- | --- |
| `pluginId` / `pluginVersion` / `workspaceRoot` / `logger` | Plugin identity, workspace root, and structured Pino logger |
| `registerTool(definition, handler, options?)` | Registers a tool (`global`, `role`, or `agentSession` scope) and returns a disposer |
| `registerModelProfile(profile)` | Contributes a `ProviderProfile` |
| `registerContextProvider(provider, options?)` | Injects prompt or background sections during context assembly |
| `registerHook(hook, options?)` | Registers `RuntimeHooks` (such as `evaluateToolPermission`) |
| `defineSandboxJob(spec)` | Binds an in-image executable for deterministic offline sandbox jobs |
| `registerSandboxConfigProvider(provider)` | Dynamically provides `run`/`session`-scoped sandbox proxy, `/readonly/` CA mounts, and env vars |
| `queryToolExecutions(query?)` | Pages redacted settled tool execution records and artifact refs for the current Run (default 20, max 50) |
| `registerCompletionGuard(id, guard)` | Evaluates whether a Run can finish (`allow`), wait (`wait`), or admit a follow-up Coordinator turn (`continue`) |
| `bindCoordinatorWake(runId?)` | Captures a wake handle from a Run callback to wake the Coordinator when external state changes |
| `createBoardActionGrant(runId)` | Mints a short-lived Run-scoped grant for authenticated `board.action` requests |
| `onDispose(cleanup)` | Registers async cleanup invoked on plugin deactivation or Host shutdown |

### Tool Permissions, Operator Requests & Completion Guards

- **Tool permissions & settled records**: `evaluateToolPermission(request, permission)` receives deep-frozen validated tool `arguments` plus `agentSessionId`, `memberId`, and `role`, and may return `ask` or `deny` to tighten permissions. Call `await api.queryToolExecutions?.({ agentSessionId, limit })` inside a Run callback to inspect redacted settled tool calls in settlement order.
- **Durable operator requests (`ask_operator`)**: Supports `text`, `choice` (with `{ id, label }` options), and `external` requests. Pauses the caller's turn, releases its worker slot, survives Host restarts, and resumes the originating turn once answered via `/respond <request-id> text|choice|done|cancel` or remote `operator.respond`.
- **Completion guards**: `api.registerCompletionGuard(id, check)` runs when a Run is about to complete normally and returns `{ kind: 'allow' }`, `{ kind: 'wait', reason }`, or `{ kind: 'continue', reason, input }`. Pair with `api.bindCoordinatorWake()` captured during a Run callback to wake the Coordinator when external conditions settle.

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

## 5. Validation, Installation & Testing

```bash
saturn mode check ./modes/code-audit
saturn mode install ./modes/code-audit
saturn mode list --json
saturn mode check
```

For Git installs (`saturn mode install <git-url> --ref <tag>`), `mode.toml` must sit at the repository root. Inside the Saturn repository, run the Mode and Plugin suites:

```bash
pnpm exec vitest run tests/single-host-mode.test.ts tests/external-plugins.test.ts packages/context/src/removed-tool-history.test.ts
```
