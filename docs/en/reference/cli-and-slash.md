# CLI & Slash Commands

## Top-Level CLI

```bash
saturn                 # Launch the local TUI workbench (default: default@1)
saturn --mode REF      # Launch with a specific Mode
saturn --session ID    # Reopen an existing session
saturn --remote ALIAS  # Connect to a remote collaboration gateway
saturn --version, -v   # Show installed version
saturn doctor          # Diagnose environment, config, and installed Mode bundles
saturn update          # Check for and install CLI updates
```

### Command Groups

| Group | Common Actions | Description |
| --- | --- | --- |
| `saturn provider` | `add` · `list` · `use` · `test [--vision] [--json]` · `rename` · `remove` | Manage AI providers, vision testing, named instances, and default model |
| `saturn config` | `init` · `show` · `check` | Initialize, inspect, and validate `~/.saturn/config.toml` |
| `saturn mode` | `list` · `show <name\|ref>` · `create <name>` · `check [path]` · `install <dir\|git\|github:...>` · `remove <name>` (`rm`) | Create, inspect, validate, and manage local/Git Mode Bundle v1 packages (`--json` supported across all actions) |
| `saturn skill` | `list` · `show <name>` · `check [path]` · `add <path\|git\|github:...>` · `remove <name>` | Manage, inspect, and validate user and project Agent Skills |
| `saturn mcp` | `list` · `get` · `test` · `tools` · `add` · `add-json` · `auth` · `remove` · `trust` · `untrust` | Manage MCP servers, test connectivity, list tools, and control `.mcp.json` trust |
| `saturn sandbox` | `doctor` · `list` · `clean [--all\|--older-than <hours>]` | Check native isolation and manage containers |
| `saturn artifacts` | `list [--session ID]` · `verify <id>` · `export <id> --to DIR` · `usage` · `inventory` | Find working copies, verify saved content and export to a new directory |
| `saturn serve` | `[--bind HOST:PORT] [--tls-cert FILE --tls-key FILE] [--host-identity UID\|SID]` | Publish a remote collaboration gateway for the workspace |
| `saturn access` | `invite` · `list` · `revoke` · `grant` · `revoke-scope` · `audit` · `login` | Manage remote members, devices, scoped grants, and audit logs |
| `saturn --remote ALIAS steer` | `--run RUN_ID [--member MEMBER_ID] [--token-stdin] "text"` | Send targeted steering to a remote run from the shell |
| `saturn session` | `list` · `new [--title ...]` | List or create sessions. With the Host stopped, `list` reads the latest 50 sessions from a committed SQLite snapshot |
| `saturn exec` · `saturn submit` | `--text TEXT` · `--text-file FILE` · `--stdin` | Choose one input method. File and pipe input require 0.1.4+ |
| `saturn run` | `list` · `show` · `attach` · `wait` · `cancel` | Inspect and manage runs programmatically |
| `saturn compact RUN` (npm) | `[--through-turn ID]` · `[--summary TEXT]` | Compact conversation history for the specified Run |

Run `saturn --advanced-help` for `compact RUN` usage, scripting flags (`--json`, `-C`, `--command-id`) and exit codes.

### Manage local Hosts {#local-hosts}

On the `dev` channel, use `saturn --help` to browse commands by group. Set `NO_COLOR` to disable color. Scripts can use `saturn hosts --json` for structured results.

| Command | Purpose |
| --- | --- |
| `saturn status` | Inspect the current workspace Host version, Mode and model configuration |
| `saturn hosts` | List your Hosts on this system with PID, version, workspace and state |
| `saturn hosts prune` | Preview cleanup without stopping any Host |
| `saturn hosts prune --yes` | Request shutdown of verifiably idle Hosts older than the CLI with no registered TUI |
| `saturn hosts stop <PID>` | Ask a specific Host to exit if idle |

Run `saturn hosts` from any directory without `-C`. Check Windows and WSL separately. Listing instances neither starts a Host nor scans archives. Cleanup leaves workspace data intact.

A `Legacy` Host cannot report connected terminals, so batch cleanup skips it. After an upgrade, check the version and workspace, confirm other terminals are finished, and wait for active runs to end before stopping it by PID. Run `saturn` in the project directory to start a new Host. The TUI command `/hosts` accepts the same subcommands and protects the current workspace.

### Standalone ZIP commands

Use the launcher in the extracted release directory. The npm command `saturn compact RUN` summarizes conversation history. The ZIP command with the same name takes a workspace path and compacts stored data. Stop the workspace Host before maintenance.

| ZIP command | Purpose |
| --- | --- |
| `saturn backup WORKSPACE BACKUP_DB` | Back up SQLite state and referenced artifacts |
| `saturn restore WORKSPACE BACKUP_DB` | Restore the backup into a workspace |
| `saturn export-sqlite WORKSPACE OUTPUT_DB` | Export a queryable SQLite snapshot |
| `saturn compact WORKSPACE` | Compact stored workspace history |

### Submit Tasks from Scripts

File and pipe input require Saturn 0.1.4 or later (first available in 0.1.4-dev.4). On 0.1.3, use `--text`.

`exec` starts or reuses the workspace Host and follows the Run to completion. `submit` returns the Run ID and exits. Use `--start-host` with `submit` when the Host is stopped. Choose one task input method. Use inline text with `--text TEXT`, a UTF-8 file with `--text-file FILE`, or UTF-8 piped or redirected input with `--stdin`.

Append `--help` to view options for `exec` and `submit`, as in `saturn exec --text-file ./task.md --help`. In `saturn mcp add`, everything after `--` belongs to the MCP program, including `--help`.

If a submission exceeds the Host request size limit, the CLI rejects it before creating a session or a Run. Put long reference material in a workspace file and submit a shorter prompt asking the agent to read it.

```bash
saturn exec --config ./automation.toml --permission-mode strict --text-file ./task.md --json
saturn submit --start-host --non-interactive --config ./automation.toml --permission-mode strict --stdin --json < ./task.md
```

Place `--config FILE` before or after `exec` or `submit`. Relative task and configuration paths resolve from the shell’s current directory. A workspace Host running with a different configuration path returns `HOST_CONFIG_MISMATCH` before submitting the Run. Use its configuration file, or wait until the workspace is idle and run `saturn shutdown` before starting with the selected file.

### Run a task in CI

Set `SATURN_PROVIDER_BASE_URL`, `SATURN_PROVIDER_PROTOCOL`, and `SATURN_PROVIDER_MODEL` in the job environment. Supply `SATURN_PROVIDER_API_KEY` through your CI secret store. If the key already has a variable name such as `TEAM_MODEL_KEY`, set `SATURN_PROVIDER_CREDENTIAL_REF` to `env:TEAM_MODEL_KEY`. Non-interactive runs require an explicit `--permission-mode` (or a configured permission mode):

```bash
saturn exec --permission-mode default --text "Summarize the changes in this commit" --json
```

`exec` streams progress as the task runs and exits with code `4` if the completion gate stops the run (`COMPLETION_UNVERIFIED` / `COMPLETION_BLOCKED`). The workspace Host keeps running after the task finishes. Once the workspace is idle, use `saturn shutdown` to stop it.

In the development preview, read the last `type: "result"` record from `--json`. Use `result.status` for the Run lifecycle and the optional `result.deliveryOutcome` for the work delivered. Older records and cancelled Runs may omit this field.

| Outcome | How to respond |
| --- | --- |
| `completed` | The request finished. Consult tool records to see which tests ran. |
| `partial` | Files changed and a check failed. Keep the changes for inspection and review the failure. |
| `unverified` | A check is missing or its result is inconclusive. Verify the changes before using them. |
| `needs_input` | Check the pause reason and resolve pending approvals or uncertain operations. |
| `blocked` | Resolve the permission issue or repeated failure before retrying. |
| `failed` | Inspect the error code and diagnostics. |

For example, an edit followed by a failed test produces `status: "failed"` and `deliveryOutcome: "partial"`. Keep checking the exit code in CI.

## Recover working files and review access (development preview)

These commands require v0.1.5-dev.7 or later.

Open `/artifacts` in the main session. A working copy ID differs from a saved receipt ID. If a result is missing, wait for writers to stop, then run these commands from the project.

```bash
saturn artifacts inventory --session SESSION_ID --details
saturn artifacts recover COPY_ID --file reports/summary.md --to recovered
```

Use `--run RUN_ID` and `--member MEMBER_ID` to disambiguate filenames. Recovery copies the file into a new directory and leaves the original intact. Stop the workspace Host before maintaining a known, stopped copy.

| Operation | Command |
| --- | --- |
| Retry after fixing the cause | `saturn artifacts retry COPY_ID` |
| Save a file without releasing the hold | `saturn artifacts save COPY_ID --file reports/summary.md` |
| Preview permanent removal | `saturn artifacts discard COPY_ID`. Add `--confirm COPY_ID` only after independently verifying the files |
| Upgrade existing receipt names in place | `saturn artifacts upgrade`. IDs and bytes stay unchanged. Retry after interruption. Before rolling back run `saturn artifacts upgrade --legacy` with the newer CLI so older readers can find the receipts |

Use `/permissions` to inspect the execution location and approval settings. Set the local ceiling with `saturn permissions set read-only`, `auto` or `full`. Host commands still need separate approval. Changing the profile revokes previous grants.

```bash
saturn permissions set auto
saturn permissions grant session SESSION_ID default@1 edit_file reports/summary.md sandbox "Review the report"
saturn permissions list
saturn permissions revoke GRANT_ID
saturn permissions audit
```

Use the existing approval prompt for one operation. Auto grants are limited to the main agent, Mode, execution location and a single file, for `edit_file` or `write_file` only. Other scopes are `run RUN_ID` and `workspace .`. A `host` grant can affect real project files. Revocation takes effect on subsequent calls.

## TUI Slash Commands

| Command | Action |
| --- | --- |
| `/provider` | Open the interactive provider setup wizard |
| `/model [profile\|default] [--save]` | Switch model for the current session (pass `--save` to persist to `~/.saturn/config.toml`) |
| `/effort [worker] <level\|off\|default> [--save]` | Change main or subagent reasoning effort (pass `--save` for global defaults) |
| `/mode [name\|name@version] [--save]` | Inspect or switch session/Host Modes (pass `--save` for global defaults) |
| `/theme` · `/theme light` · `/theme dark` | Toggle or set the appearance in the full-screen TUI ([theme guide](../guide/themes)) |
| `/theme list` · `/theme <id> [--save]` | Preview themes or apply one by ID, including a bundled ID such as `notes@1/harbor` |
| `/theme --save` · `/theme reset [--save]` | Save preferences or restore Saturn colors while keeping the current appearance |
| `/theme export <id>` · `/theme reload` | Write an editable copy or reload themes and preferences on the client |
| `/permission [strict\|default\|full] [--save]` | Change tool approval policy for this session (`--save` for global defaults) |
| `/sandbox` | Inspect active sandbox backend and isolation status |
| `/new [title]` | Start a new session |
| `/resume [sessionId\|runId]` | Pick a recent session or resume a paused run |
| `/attach [runId]` | Reattach to an active run |
| `/run [runId]` | Show a run's ID and status. With no ID, show the most recent run in the session |
| `/approve <id>` · `/deny <id>` | Approve or deny a pending tool request in the active run |
| `/reconcile` | Review unresolved tool actions in the current run |
| `/team` · `/team [options] <prompt>` | Launch or inspect an agent team |
| `/skill [list\|show\|toggle\|enable\|disable\|add\|remove\|clear]` | Inspect or toggle active Skills |
| `/mcp [list\|status\|trust\|untrust\|show\|auth]` | Inspect MCP servers, update auth, or manage `.mcp.json` trust |
| `/hosts` | Inspect and manage Hosts across workspaces (`dev`) |
| `/queue` | Retrieve, prioritize or remove pending messages (`dev`) |
| `/search` | Search loaded output (`dev`) |
| `/fork` · `/rewind` | Prepare a draft for a new session from a conversation excerpt (`dev`) |
| `/diff` · `/checkpoint` · `/undo` | Inspect Git changes, take a checkpoint or review a file restore (`dev`) |
| `/steer <text>` (or type & press `Enter` while active) | Steer an active run live |
| `/respond <request-id> <text\|choice\|done\|cancel>` | Answer or cancel a durable operator request (`ask_operator`) |
| `/btw <question>` | Ask a side question (supports wheel/`Space` paging and `c` to copy) |
| `/board` | Show the active Mode plugin’s web board URL |
| `/usage` | Inspect per-agent request and token counts, the last completed request’s CTX, effective input limit, last input estimate, actual auto-compaction trigger, latest compaction, and cost |
| `/compact [RUN] [--through-turn ID] [--summary TEXT]` | Summarize earlier conversation. Omit the summary to generate it with the model. Shows a message when no history is eligible |
| `/export [path]` | Export the full session as JSONL to a new file. An existing path is preserved. |
| `/config [show\|check\|init]` | Inspect, check, or initialize user config |
| `/cancel [runId] [reason]` | Cancel the active run (runs immediately while following) |
| `/update` | Check for and install Saturn updates |
| `/clear` · `/help` | Clear screen or show help |
| `/exit` | Leave the TUI while the workspace Host continues submitted tasks |
