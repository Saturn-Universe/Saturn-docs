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
| `saturn mode` | `list` · `check [path]` · `install <dir\|git-url>` · `remove <name>` | Manage local and Git-installed Mode Bundle v1 packages |
| `saturn skill` | `list` · `add <path\|git\|github:...>` · `remove <name>` | Manage user and project Agent Skills |
| `saturn mcp` | `list` · `get` · `add` · `add-json` · `auth` · `remove` · `trust` · `untrust` | Manage MCP servers and workspace `.mcp.json` trust |
| `saturn sandbox` | `list` · `clean [--all\|--older-than <hours>]` | Inspect and clean container sandboxes and disk usage |
| `saturn serve` | `[--bind HOST:PORT] [--tls-cert FILE --tls-key FILE] [--host-identity UID\|SID]` | Publish a remote collaboration gateway for the workspace |
| `saturn access` | `invite` · `list` · `revoke` · `grant` · `revoke-scope` · `audit` · `login` | Manage remote members, devices, scoped grants, and audit logs |
| `saturn --remote ALIAS steer` | `--run RUN_ID [--member MEMBER_ID] [--token-stdin] "text"` | Send targeted steering to a remote run from the shell |
| `saturn session` | `list` · `new [--title ...]` | List or create sessions |
| `saturn run` | `list` · `show` · `attach` · `wait` · `cancel` | Inspect and manage runs programmatically |
| `saturn backup / restore` | `<WORKSPACE> <BACKUP_FILE>` | Archive or restore Host SQLite state and artifacts |

Run `saturn --advanced-help` for scripting flags (`--json`, `-C`, `--command-id`) and exit codes.

### Run a task in CI

Set `SATURN_PROVIDER_BASE_URL`, `SATURN_PROVIDER_PROTOCOL`, and `SATURN_PROVIDER_MODEL` in the job environment. Supply `SATURN_PROVIDER_API_KEY` through your CI secret store. If the key already has a variable name such as `TEAM_MODEL_KEY`, set `SATURN_PROVIDER_CREDENTIAL_REF` to `env:TEAM_MODEL_KEY`.

```bash
saturn exec --text "Summarize the changes in this commit" --json
```

`exec` streams progress as the task runs. The workspace Host keeps running after the task finishes. Once the workspace is idle, use `saturn shutdown` to stop it.

## TUI Slash Commands

| Command | Action |
| --- | --- |
| `/provider` | Open the interactive provider setup wizard |
| `/model [profile\|default]` | Switch active model |
| `/effort [worker] <level\|off\|default>` | Change main or subagent reasoning effort |
| `/mode [name\|name@version]` | List or switch Modes |
| `/permission [strict\|default\|full]` | Change tool approval policy |
| `/new [title]` | Start a new session |
| `/resume [sessionId\|runId]` | Pick a recent session or resume a paused run |
| `/reconcile` | Review unresolved tool actions in the current run |
| `/team [--preset\|--concurrency\|--max-members\|--file]` | Launch or inspect an agent team |
| `/skill [list\|show\|toggle\|enable\|disable\|add\|remove\|clear]` | Inspect or toggle active Skills |
| `/mcp [list\|status\|trust\|untrust\|show\|auth]` | Inspect MCP servers, update auth, or manage `.mcp.json` trust |
| `/steer <text>` (or type & press `Enter` while active) | Steer an active run live |
| `/respond <request-id> <text\|choice\|done\|cancel>` | Answer or cancel a durable operator request (`ask_operator`) |
| `/btw <question>` | Ask a side question without polluting history |
| `/board` | Show the active Mode plugin’s web board URL |
| `/usage` | Inspect context window usage, tokens, rate, and estimated cost |
| `/compact` | Manually compact conversation context |
| `/export [path]` | Export the full session as JSONL to a new file. An existing path is preserved. |
| `/config [show\|check\|init]` | Inspect, check, or initialize user config |
| `/cancel` | Cancel the active run |
| `/update` | Check for and install Saturn updates |
| `/clear` · `/help` · `/exit` | Clear screen, show help, or exit |
