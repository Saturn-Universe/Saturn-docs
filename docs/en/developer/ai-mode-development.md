# Build a Custom Mode with AI (Hands-On Guide)

Because **Mode Bundle v1** uses declarative `mode.toml`, standard ESM plugins, and Markdown prompts, it is an ideal target to generate, validate, and iterate on using **Saturn itself (`default@1`)** or any AI coding assistant.

<SaturnDiagram
  name="saturn-mode-bundle-lifecycle"
  alt="AI-assisted Mode Bundle v1 development workflow"
  caption="Five-step AI development loop: Scaffold → Feed spec → AI generates bundle → saturn mode check & tests → Install & live run"
/>

---

## Step 1: Prepare a Minimal Workspace & Context

Create a clean directory (or scaffold a starter from the Saturn repo with `pnpm mode:create pr-sec-review`):

```bash
mkdir pr-sec-review && cd pr-sec-review
git init
saturn --mode default@1
```

::: tip What context gives the best AI output?
Include these 4 hard constraints in your prompt so AI produces a Mode that passes `saturn mode check` on the first try:
1. **Workflow scope**: domain goal, read-only vs read-write, whether Docker / `strict_proxy` is needed, and whether multi-agent teams are used;
2. **Mode Bundle v1 schema**: `[bundle].schema_version = 1`, `min_saturn_version`, external `.md` prompts ≤ 16 KiB without duplicating inline `instructions`;
3. **Plugin contract**: ESM default export `{ id, version, kind: 'saturn-registrar', apiVersion: 1, sdkVersion, setup(api) }`, with `read_only_tools` and `auto_approve_tools` as strict subsets of `allowed_tools`;
4. **Verification gate**: instruct the AI to run `saturn mode check .` and `node --test` and fix any errors before finishing.
:::

---

## Step 2: Copy-Paste Prompt Template

Paste this template into Saturn `default@1` (or your coding assistant) and customize the domain specification:

```markdown
Create a Saturn Mode Bundle v1 package in the current directory:

## Specification
- Bundle name: `pr-sec-review` (Mode ref: `pr-sec-review@1`)
- Goal: Read-only security review of uncommitted changes or branch diffs (focus on injection, auth bypass, hardcoded secrets, broken access control, and unsafe deserialization).
- Roles:
  - `main` (Coordinator): partitions modules, dispatches read-only workers, and compiles the final report
  - `worker`: reviews assigned directory diffs using read-only tools only
- Sandbox: host read-only (`backend = "host"`, `scope = "none"`, `permission_mode = "strict"`), denying `write_file`, `edit_file`, `apply_patch`, and `shell`
- Plugin (`./plugin/index.mjs`):
  1. `sec_add_issue`: record a finding with `file`, `line`, `severity`, `category`, and `evidence` (auto-approved)
  2. `sec_report`: output a Markdown report grouped by severity (read-only)
  3. `registerCompletionGuard`: block normal completion until at least one conclusion/finding is recorded

## Hard Constraints
1. Place `mode.toml` at the repo root with `[bundle]` (`schema_version = 1`, `min_saturn_version = "0.1.3-dev.13"`) and `[modes."pr-sec-review@1"]`.
2. Split prompts into `prompts/instructions.md` and `prompts/worker.md` referenced via `instructions_file` / `text_file` (do not duplicate inline `instructions`).
3. Export `kind: 'saturn-registrar'`, `apiVersion: 1` with zero external npm dependencies (Node.js 26 built-ins only).
4. Keep `read_only_tools` and `auto_approve_tools` as subsets of `allowed_tools`.
5. Write `test/plugin.test.mjs` using `node:test` and `node:assert/strict` covering tool execution and the completion guard.
6. Run `saturn mode check .` and `node --test`, fixing any errors until both pass cleanly.
```

---

## Step 3: Generate, Verify & Run Live

### 1. Generated Bundle Tree

```text
pr-sec-review/
├── mode.toml
├── prompts/
│   ├── instructions.md
│   └── worker.md
├── plugin/
│   └── index.mjs
├── skills/
│   └── owasp-diff-checklist/
│       └── SKILL.md
└── test/
    └── plugin.test.mjs
```

### 2. Offline Static Validation & Unit Tests

```bash
# Validate Mode Bundle v1 schema, prompt boundaries, tool grants, and plugin entry
saturn mode check .

# Run plugin tests
node --test test/plugin.test.mjs
```

If `saturn mode check .` flags an invariant violation (such as a `read_only_tools` subset mismatch or duplicate `instructions` field), the AI reads the exact error path, patches `mode.toml`, and re-runs validation automatically.

### 3. Install & Test on a Real Project

```bash
saturn mode install . --force
saturn mode list

cd /path/to/your-app
saturn --mode pr-sec-review@1
```

At the Saturn prompt, try:

> Review authentication and session handling under `src/auth/`, record verified risks via `sec_add_issue`, and output the final report.

---

## Step 4: Iterating with AI for Advanced Capabilities

Once the baseline Mode works, ask AI to layer in production controls in follow-up turns:

- **Add strict allowlisted Docker egress**:
  > Upgrade `pr-sec-review@1` to `per_run_and_worker` Docker sandboxes with `network = "strict_proxy"` allowing only `api.osv.dev:443`, and update tests.
- **Pin workers to a dedicated cheaper model & budget**:
  > Add `[modes."pr-sec-review@1".worker]` with a lightweight model route, `max_total_tokens = 80000`, and `max_turns = 12`.
- **Add human-in-the-loop decisions (`ask_operator`)**:
  > Update `prompts/instructions.md` so ambiguous trust-boundary findings pause with `ask_operator` (`kind: "choice"`) for operator confirmation before assigning severity.

---

## Step 5: Common AI-Generated Mode Pitfalls

| Pitfall | Cause | Fix |
| --- | --- | --- |
| Duplicate field error in `mode check` | Setting `allowed_tools` at both Mode top level and `[modes."x@1".tools]` | Keep tool filters inside `[modes."x@1".tools]` only |
| Plugin tool hidden from agents | Called `registerTool` without listing the tool in `mode.toml` | Explicitly list it under `[modes."x@1".plugins.<id>].allowed_tools` |
| Plugin fails to load | Missing `kind: 'saturn-registrar'` or `apiVersion: 1` | Export the full v1 registrar contract |
| `readonly_mounts` rejected | `container_path` set to `/data/rules` | Must normalize under `/readonly/` (e.g. `/readonly/rules`) |
| Workers cannot read code | `denied_tools` accidentally blocked `read_file` / `search_files` | For read-only Modes, deny only mutating tools (`write_file`, `edit_file`, `apply_patch`, `shell`) |
| Remote teammates cannot write | External Modes default to `remote_write = false` | Explicitly override `remote_write = true` in server `config.toml` when needed |
