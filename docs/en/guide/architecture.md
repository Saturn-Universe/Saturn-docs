# Architecture & Runtime Principles

This page breaks down Saturn’s engineering design across four views: **Runtime Layered Architecture**, **CLI & Remote Gateway Architecture**, **Event Sourcing & Cordis Scope Mechanics**, and the **Run Execution Flowchart**.

---

## 1. Saturn Runtime Layered Architecture

Saturn enforces strict **Clean Architecture / Dependency Inversion** boundaries:
- **`packages/core`** is a zero-I/O deterministic domain kernel (contracts, event schemas, Mode/Team/Budget types) with **zero dependencies** on SQLite, Docker, or LLM SDKs;
- Only outer L4 adapters (`packages/model`, `packages/tools`, `packages/storage`) communicate with LLM providers, container/MCP runtimes, and SQLite;
- One **`apps/runtime-host`** per workspace owns the Cordis root container and mounts every active Mode inside its own isolated Cordis scope.

<SaturnDiagram
  name="saturn-architecture"
  alt="Saturn Runtime Layered Architecture"
  caption="Five-layer Saturn architecture: Clients, Transport & Trust Boundary, Cordis Runtime Host, Domain Packages + Pure Core, and External Substrates"
/>

---

## 2. CLI, TUI & Remote Gateway Architecture

`apps/cli` powers both the local interactive TUI and remote collaboration clients, with key separation for cold-start performance and privilege isolation:
- **Session snapshots**. The TUI can use a read-only snapshot to show recent sessions in `/resume`. With the Host stopped, `saturn session list` reads a committed SQLite snapshot from the workspace data directory.
- **Occupied session reattach**: Connecting to a session with an active run automatically reattaches the terminal stream instead of failing with a busy error;
- **Two-account OS isolation**: In production, `saturn serve` (Gateway account) and `saturn host` (Host account) run under separate low-privilege OS accounts over a UID/GID or Windows SID-verified pipe, keeping model credentials strictly on the Host.

<SaturnDiagram
  name="saturn-cli-architecture"
  alt="Saturn CLI and Remote Gateway Architecture"
  caption="Local TUI, read-only cold resume snapshot path, local IPC, and two-account isolated HTTP v1 remote gateway"
/>

---

## 3. Event Sourcing & Cordis Scope Principles

All agent state evolves through a **replayable, append-only event stream**:

1. **Admission & Freeze**: Validates idempotent `commandId` and freezes the Mode definition, prompts, tool allow/denylists, Skills snapshot, and per-worker model routes/budgets for the Run’s lifetime;
2. **Ref-Counted Cordis Scopes**: Each session or cross-Mode worker holds a reference to its Mode’s Cordis scope; when the last reference exits, plugins, hooks, and tools dispose cleanly. Removed tools from earlier Modes project as readable historical text;
3. **Append-Only SQLite EventLog + CAS**: Compressed events commit to WAL-mode SQLite while images, large tool outputs, and offline job artifacts persist in SHA-256 content-addressed storage (CAS) alongside native BLOB checkpoints;
4. **Pure Projections**: `@saturn-universe/projections` folds events deterministically into session views, cursor streams (`run.progress`), and redacted tool records (`queryToolExecutions`).

<SaturnDiagram
  name="saturn-runtime-principles"
  alt="Saturn Runtime Event Sourcing and Cordis Scope Principles"
  caption="End-to-end deterministic pipeline from admission freezing and Cordis scopes to SQLite EventLog + CAS and pure projections"
/>

---

## 4. Run Execution & Collaboration Flowchart

This standard flowchart traces how a Run moves across model turns, permission & approval gates, durable `ask_operator` requests, parallel `spawn_team` workers, container sandboxes, and `Completion Guards`:

<SaturnDiagram
  name="saturn-execution-flow"
  alt="Saturn Run Execution and Collaboration Flowchart"
  caption="Standard flowchart covering model turns, tool dispatch, permission/approval gates, ask_operator suspend/resume, multi-agent teams, and completion guards"
/>

### Related Guides

- [Modes & Container Sandboxes (`strict_proxy` Topology)](/en/guide/modes-and-sandboxes)
- [Mode Bundle v1 & Plugin Development Guide](/en/developer/mode-development)
- [Complete `config.toml` Reference](/en/reference/configuration)
