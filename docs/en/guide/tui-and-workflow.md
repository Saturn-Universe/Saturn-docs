# TUI Workbench & Workflows

Run `saturn` to enter the interactive terminal workbench. The TUI uses incremental history layout and tiered tool summaries designed for long-running sessions and parallel subagent runs.

<SaturnDiagram
  name="saturn-execution-flow"
  alt="Saturn Run Execution and Collaboration Flowchart"
  caption="End-to-end execution flow across model turns, permission gates, ask_operator, parallel teams, and completion guards"
/>

## Returning to a task

You can leave the interactive UI while the workspace Host continues a submitted task. Open the session again to follow the same task. When a task is paused or an unconfirmed submission is pending, typing `continue` routes to `/resume`; after a normally completed run, `continue` submits as a regular prompt. When a tool may already have changed something, Saturn offers a review of that operation before continuing.

Use `/reconcile` in a paused session to inspect the unresolved operation and available evidence. Only confirm an outcome you can verify. After a model connection interruption, `continue` resumes the task. An intentional cancellation ends it. In scripts, `saturn exec` follows its own task and requests cancellation if you interrupt the command or its `--timeout-ms` expires.

Use `/resume` to pick a session. Select **加载更早的会话** at the end of the list to see older sessions. A configured MCP server that misses its startup deadline is listed as unavailable under `/mcp status`. The other tools remain available.

## High-Frequency Slash Commands

- **Model & Reasoning Controls**
  - `/provider`: launch the interactive provider setup wizard inside the TUI;
  - `/model [profile|default] [--save]`: switch the active session model (pass `--save` to persist to `~/.saturn/config.toml`);
  - `/effort <level|off|default> [--save]`: set reasoning effort for the main agent (pass `--save` for global defaults);
  - `/effort worker <level|off|default> [--save]`: override reasoning effort for subagents.
- **Session, Mode & Composer Shortcuts**
  - `/mode [name|name@version] [--save]`: inspect available Modes or switch Modes in an idle session;
  - `/permission [strict|default|full] [--save]`: adjust approval policy for the current session (`--save` persists globally);
  - `/new [title]`: create and switch to a new session;
  - `/resume [sessionId|runId]`: open recent sessions immediately from a read-only SQLite snapshot, or continue a paused run;
  - `/compact [summary]`: summarize earlier conversation while keeping recent work. Long tasks automatically make room as they approach the input limit. If the model cannot produce a complete summary, the UI shows the reason. Pass summary text directly or `--summary "progress and constraints to keep"`;
  - `/export [path]`: export the full session as JSONL;
  - The composer supports `Shift+Enter` and `Ctrl+J` for newlines, wheel scrolling, and drag-selection copy.
- **Live Intervention & Observability**
  - **Type and press `Enter` while a run is active** (or run `/steer <message>`): queue or inject live steering without cancelling the run;
  - `/cancel`: cancel the active run immediately even while following output;
  - `/respond <request-id> <text <answer>|choice <option-id>|done|cancel>`: answer or cancel durable operator requests created via `ask_operator`;
  - `/btw <question>`: ask a side question without polluting shared history (supports mouse wheel/`Space` paging and `c` or `Ctrl+Y` to copy the answer);
  - `/board`: display the web board URL provided by the active Mode plugin;
  - `/usage`: inspect context usage, tokens, throughput, and estimated cost;
  - `/update`: check for and install Saturn updates.

## Multimodal Input, Operator Requests & Reattach

- **Workspace Vision & MCP Images**: Built-in `view_image` inspects PNG, JPEG, or WebP files in the workspace (up to `4 MiB` and `4096px` per side), and images returned by MCP servers flow natively into multimodal context. Run `saturn provider test --vision` to confirm your active model accepts image inputs.
- **Durable Operator Requests (`ask_operator`)**: Agents can pause their current turn and release their worker slot while requesting `text` clarification, a `choice` selection, or an `external` operator action. Pending requests persist across Host restarts and resume the originating agent once answered with `/respond` (locally or by a remote `lead`).
- **Occupied Session Reattach**: Reconnecting a terminal to a session whose run is already active automatically reattaches to live run output instead of failing with a busy error.

## Permission & Approval Policies

Switch policies with `/permission [strict|default|full]` or set `[run_defaults].permission_mode` in `config.toml`:

| Policy | Behavior |
| --- | --- |
| `strict` | Auto-approves only read-only workspace tools and read-only plugin tools; writes, shell commands, out-of-workspace paths, and plugin writes require approval |
| `default` | Auto-approves in-workspace reads/writes/commands and allowlisted plugins; out-of-workspace paths and external writes require approval |
| `full` | Auto-approves normal operations and authorized MCP/plugin tools while keeping hard security guardrails intact |

## Multi-Agent Teams (`/team`)

The main coordinator can delegate parallel tasks to subagents automatically or on demand:

```text
/team --concurrency 4 --max-members 6 Audit authentication middleware and recovery paths
/team --preset audit-review
/team --file ./team.json
```

Modes can bound team behavior in `[modes."<ref>".team]` (`max_depth`, `default_concurrency`, `max_concurrency`, `max_active_depth1`), coordinated automatically with sandbox concurrency limits. Workers can also specify dedicated `provider_id` / `model_id` routes and independent `max_total_tokens` / `max_turns` budgets via `[modes."<ref>".worker]`, team presets, or `spawn_team` (frozen at admission and restored across Host restarts).

## Skills & MCP

### Agent Skills

The Host auto-discovers `<skill-name>/SKILL.md` in priority order (first match wins):

1. Workspace `.saturn/skills/` and `.agents/skills/`
2. User `$SATURN_HOME/skills/` and `~/.agents/skills/`
3. Active Mode bundle’s `skills/` directory
4. Explicit `[skills."name@1"]` entries in `config.toml`

```bash
saturn skill list
saturn skill show <name>
saturn skill check [path]
saturn skill add github:owner/repo/path/to/skill --scope user
saturn skill remove <name>
```

Inside the TUI, use `/skill list` and `/skill toggle <name>` to manage active skills.

### MCP Servers

Saturn supports global servers (`[mcp_servers.<name>]` in `~/.saturn/config.toml`) and project-level `.mcp.json`. For safety, **project-level `.mcp.json` servers are never connected automatically** until explicitly trusted with `saturn mcp trust` (or `/mcp trust`):

```bash
saturn mcp add docs https://example.com/mcp
saturn mcp test docs                      # Test MCP connectivity and latency
saturn mcp tools docs                     # List tools exposed by the server
saturn mcp auth docs --env-ref DOCS_TOKEN # Or omit --env-ref for hidden prompt input
saturn mcp trust                          # Trust .mcp.json in the current workspace
saturn mcp list
```

## SQLite Storage & Backups

Session events are compressed and content-address deduplicated (CAS) in `.saturn/runtime.sqlite` with crash recovery. To archive or migrate a workspace:

```bash
saturn backup <WORKSPACE> <BACKUP_FILE>
saturn restore <WORKSPACE> <BACKUP_FILE>
```
