# TUI Workbench & Workflows

Run `saturn` to enter the interactive terminal workbench. The TUI uses incremental history layout and tiered tool summaries designed for long-running sessions and parallel subagent runs.

## High-Frequency Slash Commands

- **Model & Reasoning Controls**
  - `/provider`: launch the interactive provider setup wizard inside the TUI;
  - `/model [profile|default]`: switch the active session model;
  - `/effort <level|off|default>`: set reasoning effort for the main agent;
  - `/effort worker <level|off|default>`: override reasoning effort for subagents.
- **Session & Mode Controls**
  - `/mode [name|name@version]`: inspect available Modes or switch Modes in an idle session;
  - `/new [title]`: create and switch to a new session;
  - `/resume [sessionId|runId]`: open recent sessions immediately from a read-only SQLite snapshot, or continue a paused run;
  - `/compact`: compact conversation context;
  - `/export [path]`: export the full session as JSONL.
- **Live Intervention & Observability**
  - **Type and press `Enter` while a run is active** (or run `/steer <message>`): queue or inject live steering without cancelling the run;
  - `/btw <question>`: ask a side question without invoking tools or polluting shared history;
  - `/board`: display the web board URL provided by the active Mode plugin;
  - `/usage`: inspect context usage, tokens, throughput, and estimated cost;
  - `/update`: check for and install Saturn updates.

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

Modes can bound team behavior in `[modes."<ref>".team]` (`max_depth`, `default_concurrency`, `max_concurrency`, `max_active_depth1`), coordinated automatically with sandbox concurrency limits.

## Skills & MCP

### Agent Skills

The Host auto-discovers `<skill-name>/SKILL.md` in priority order (first match wins):

1. Workspace `.saturn/skills/` and `.agents/skills/`
2. User `$SATURN_HOME/skills/` and `~/.agents/skills/`
3. Active Mode bundle’s `skills/` directory
4. Explicit `[skills."name@1"]` entries in `config.toml`

```bash
saturn skill list
saturn skill add github:owner/repo/path/to/skill --scope user
saturn skill remove <name>
```

Inside the TUI, use `/skill list` and `/skill toggle <name>` to manage active skills.

### MCP Servers

Saturn supports global servers (`[mcp_servers.<name>]` in `~/.saturn/config.toml`) and project-level `.mcp.json`. For safety, **project-level `.mcp.json` servers are never connected automatically** until explicitly trusted with `saturn mcp trust` (or `/mcp trust`):

```bash
saturn mcp add docs https://example.com/mcp
saturn mcp auth docs              # Hidden prompt to update HTTP MCP credentials
saturn mcp trust                  # Trust .mcp.json in the current workspace
saturn mcp list
```

## SQLite Storage & Backups

Session events are compressed and content-address deduplicated (CAS) in `.saturn/runtime.sqlite` with crash recovery. To archive or migrate a workspace:

```bash
saturn backup <WORKSPACE> <BACKUP_FILE>
saturn restore <WORKSPACE> <BACKUP_FILE>
```
