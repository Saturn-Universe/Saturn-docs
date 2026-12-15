# TUI Workbench & Workflows

Run `saturn` to enter the interactive terminal workbench. The TUI uses incremental history layout and tiered tool summaries designed for long-running sessions and parallel subagent runs.

Press `Ctrl+O` to switch between timeline summaries and details. Use `Ctrl+B` to toggle the sidebar. On narrow screens, hide it to give code and tool output more room.

Use `/theme` to toggle light and dark. Open `/theme list` and move with ↑ and ↓ to preview a palette. Press Enter to apply it or Esc to restore the previous one. Run `/theme --save` to keep your choice. See [Terminal themes](./themes) for custom colors and per-terminal settings. Set `SATURN_REDUCED_MOTION=1` before launch to turn off animation, including the rotating planet.

## Review before making changes

In the development preview, try asking the built-in Default Mode to “Review the test configuration and list likely causes with evidence. Read only.” Once you have reviewed the findings, ask it to “Fix only the first issue and run relevant tests. Do not install dependencies.” To narrow the scope mid-task, say “Stop editing and explain the cause only.” Earlier writes remain in place.

Default reassesses repeated failures and stops retrying when it has no new evidence. An unfinished checklist alone does not trigger another turn. Press `Ctrl+O` to inspect the checks that actually ran. Use tool permissions or a sandbox to enforce write restrictions.

<SaturnDiagram
  name="saturn-execution-flow"
  alt="Saturn Run Execution and Collaboration Flowchart"
  caption="End-to-end execution flow across model turns, permission gates, ask_operator, parallel teams, and completion guards"
/>

## Leaving the TUI and returning to a task {#returning-to-a-task}

Enter `/exit` to leave the TUI. When idle with an empty composer, you can also press `Ctrl+C` twice. By default, the workspace Host keeps running submitted tasks. You can change the [Host exit policy](../reference/configuration#host-exit). While following a task, `Ctrl+C` detaches and `Esc` first dismisses an open panel, clears a selection or withdraws pending input. In the local `dev` build, Esc returns from a worker to main first. In main, with an empty composer and nothing left to withdraw, Esc asks for confirmation before stopping the whole Run. Use `/attach [runId]` to reattach, or reopen the original session.

When a task is paused or an unconfirmed submission is pending, typing `continue` routes to `/resume`. After a normally completed run, `continue` submits as a regular prompt. When a tool may already have changed something, Saturn offers a review of that operation before continuing.

Use `/reconcile` in a paused session to inspect the unresolved operation and available evidence. Only confirm an outcome you can verify. After a model connection interruption, `continue` resumes the task. An intentional cancellation ends it. In scripts, `saturn exec` follows its own task and requests cancellation if you interrupt the command or its `--timeout-ms` expires.

Use `/resume` to open the session picker, or launch `saturn --session <id>` to open a specific session. Select **加载更早的会话** at the end of the list to see older sessions. While the list or next page is loading, press `Esc` to cancel that request and close the picker.

A configured MCP server that misses its startup deadline is listed as unavailable under `/mcp status`. The other tools remain available.

## Steer a run or queue the next turn

These controls are available in the local TUI on the `dev` channel. Install it with `npm install -g @saturn-universe/cli@dev`. If the workspace still uses an older Host, wait for active tasks to finish before you [check and restart the Host](../reference/cli-and-slash#local-hosts).

Suppose Saturn is fixing a test. Type “Check the failing case first” and press **Enter** to steer the active run. Type “Write a summary of the fix” and press **Tab** to queue it for the next turn. Tab still completes commands when the command palette is open.

- **Edit a queued message.** Press ↑ in an empty composer to retrieve the first message. Use `/queue` to edit, prioritize or remove another entry. The main session terminal advances the queue only after it observes a successful run. Check `/queue` after reattaching.
- **Withdraw steering.** Press Esc while withdrawal is offered. If you already have a draft, Ctrl+R retrieves the withdrawn text. Once the run records the message, you can no longer withdraw it. Check the session before resending if delivery is uncertain.
- **Work during recovery.** While the index rebuilds, you can type and press Enter. The terminal holds your input until history verification finishes. Press Esc to take it back. Preview excerpts can omit newer messages. Check the restored session for the full history.

The Host stores up to 64 queued messages per session, totaling at most 256 KiB. Keep secrets out of the queue. Drafts and input history stay in the current terminal.

| Shortcut | Action |
| --- | --- |
| Ctrl+P / Ctrl+R | Find a command / search input history |
| Ctrl+S / Ctrl+G | Stash or swap a draft / open an external editor |
| Ctrl+F | Search loaded output and press Enter to inspect one entry |
| Ctrl+Z / Ctrl+O | Undo a composer edit / toggle timeline details |

### Follow work in the sidebar

Click an agent to view its timeline. Esc returns to main. Each agent keeps its own draft in this terminal. Scroll over agents or changed files independently. The range in each heading shows which rows are visible. Click Board ↗ to open the board.

Press → with an empty composer to enter the sidebar. Tab switches between agents and files. Use ↑ ↓ to select, Home or End to jump, and Enter to open. Click a section heading or press / inside a list to filter it. Esc clears the filter, then leaves the list. On narrow terminals, Ctrl+B opens a temporary sidebar.

`/search`, `/usage`, `/rewind` and `/diff` open in the timeline area. Press Esc to return. Use `/usage` to compare request counts, input and output by agent. Input includes cached tokens. Requests with missing usage are marked separately.

### Continue from history or restore files

Use `/fork` to start from the current session or `/rewind` to choose a point in history. Both prepare an editable excerpt for a new session and preserve the original session and files. Review the excerpt before sending.

Use `/diff` to inspect Git changes and ← → to switch files. Untracked files appear by name only. Default and Coding show changed files in the sidebar. Other Modes can opt in with `diff_sidebar = true` in the Mode table. Set `SATURN_DIFF_SIDEBAR=0` or `1` before launch to override the Mode. Timeline edit summaries and manual `/diff` review remain available with the file list hidden.

To restore edits, run `/checkpoint` before starting the task, then use `/undo` to review and confirm the file list after it finishes. The checkpoint lives in the current terminal and covers tracked plain text files up to 1 MiB each and 32 MiB total.

**Restoring a file can overwrite edits you made during the task.** Saturn skips files modified again after the task ended. It leaves new files, deleted paths, branches and the Git index alone.

## Configuring a model in the TUI

Use `/provider` to open the setup wizard. Press `Esc` to close it during model discovery, saving, or reloading. A save you already confirmed continues, and the TUI reports any failure. If the Host is running a task, follow the prompt to wait until the workspace is idle before reloading. The session switches models once the new profile is ready.

## Using the slash command palette

Type `/` in an empty composer to open the palette, then type the first few characters of a command to narrow the list. Use `↑` and `↓` to move the highlight and `Tab` to fill the composer with the highlighted entry. Add any arguments before pressing `Enter`. Press `Esc` to close the palette and keep your draft.

When you paste code, tables, or multiline prompts, Saturn preserves literal tabs and leading or trailing whitespace in the draft and the submitted text. The composer displays tabs as spaces. In a very short terminal, it reserves an editable row and shows the status information that fits.

The same keys work in Kitty. The arrow keys move the highlight and preserve the command text in the composer.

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
  - `/resume [sessionId|runId]`: open the session picker, or pass an ID to open a session or continue a paused run;
  - Run `/compact` to summarize earlier conversation and keep recent work. Use `--summary "progress and constraints to keep"` to supply your own summary.
  - `/export [path]`: export the full session as JSONL;
  - The composer supports `Shift+Enter` and `Ctrl+J` for newlines, wheel scrolling, and drag-selection copy.
- **Live Intervention & Observability**
  - **Type and press `Enter` while a run is active** (or run `/steer <message>`): steer the current run;
  - `/cancel`: cancel the active run immediately even while following output;
  - `/respond <request-id> <text <answer>|choice <option-id>|done|cancel>`: answer or cancel durable operator requests created via `ask_operator`;
  - `/btw <question>`: ask a side question without polluting shared history (supports mouse wheel/`Space` paging and `c` or `Ctrl+Y` to copy the answer);
  - Run `/board` to see the main session’s web board URL. The sidebar and footer link to that board while you view a subagent.
  - Run `/usage` to see context usage, compaction history, tokens, throughput, and estimated cost.
  - `/update`: check for and install Saturn updates.

## Context Usage and Compaction

The TUI uses the full model context window as the denominator for `CTX`. The `/usage` card shows the last completed request’s input and output usage, the effective input limit, and the last input estimate. Automatic compaction uses the estimated input for the next request. Output reservations and headroom affect the trigger. The card shows the effective trigger or whether automatic compaction is disabled, plus the last successful compaction’s time, method, and replacement count.

At the trigger, Saturn first tries to prune older tool results and then summarizes history if it still needs space. The summary must cover a contiguous prefix of the history it replaces. If coverage is incomplete, Saturn can keep request excerpts and assistant replies from completed turns and compact only the portion it can safely shorten. Work in progress stays in the session.

Run `/compact` to summarize older history in the current Run. When no history can safely be compacted, the TUI shows a message and leaves the recent conversation available. Use `/usage` to check the last compaction. See [the configuration reference](/en/reference/configuration) for the trigger formula.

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
/team --preset audit-review Review session recovery
/team --file ./team.json Review session recovery
```

Run `/team` alone to inspect the team. Include a task when starting one. The second example requires a preset named `audit-review` in `config.toml`.

```toml
[team_presets.audit-review]
members = [{ id = "reviewer", parent = "main", task = "{{prompt}}" }]
```

For the third example, save this as `team.json` in the workspace.

```json
{
  "members": [{ "id": "reviewer", "parent": "main", "task": "Review session recovery" }]
}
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

Session events are compressed in `runtime.sqlite` and artifacts are stored in `artifacts/` in the workspace data directory. New workspaces use `$SATURN_HOME/workspaces/<workspace-path-sha256>/` by default. The default `SATURN_HOME` is `~/.saturn`. Projects with an existing `<workspace>/.saturn/runtime.sqlite` keep using that directory.

Large workspaces can store a query cache alongside the database. `runtime.sqlite.query-cache` contains session data, so protect it like the database. You can omit it from backups or remove it after stopping the Host. Saturn rebuilds missing, stale or damaged caches from the archive, which can slow the next startup.

The cache uses up to about 192 MiB. On Linux, loading a cached archive may also use up to about 768 MiB of temporary disk space for query tables. Closing the database connection releases that space.

With the Host stopped, run `saturn session list` in the project or use `saturn -C <workspace> session list`. The CLI reads the latest 50 sessions from a committed SQLite snapshot. It reports errors if the database is locked or corrupt, or if the snapshot is unavailable.

The standalone release archive provides backup and restore commands for migrating or archiving a workspace.

```bash
saturn backup <WORKSPACE> <BACKUP_FILE>
saturn restore <WORKSPACE> <BACKUP_FILE>
```
