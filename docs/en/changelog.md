---
description: Saturn release notes, upgrade guidance, and previous downloads.
prev: false
next: false
---

# Changelog

[Install and upgrade](./guide/quickstart) · [GitHub Releases](https://github.com/Saturn-Universe/Saturn/releases)

## v0.1.4-dev.3

2026-12-09 · Development release on npm `dev`. [GitHub release](https://github.com/Saturn-Universe/Saturn/releases/tag/v0.1.4-dev.3)

### Runtime recovery & completion gates

- Read-only tools (including MCP tools marked with `readOnlyHint`) now retry transient failures automatically, stale write locks release once the prior process exit is confirmed, expired approvals return `APPROVAL_EXPIRED` errors so turns can keep progressing, and completion guards back off and retain checkpoints on exhaustion. [#131](https://github.com/Saturn-Universe/Saturn/issues/131) · [PR #135](https://github.com/Saturn-Universe/Saturn/pull/135)
- Completion gates verify deterministic evidence, settling missing verification and explicit blocks to `COMPLETION_UNVERIFIED` / `COMPLETION_BLOCKED` (with `saturn exec` exit code `4`). Clean streaming EOFs and HTTP `408`/`499` retry automatically, emergency compaction keeps large spilled tool outputs retrievable by call ID, and SQLite contention/channel timeouts recover by replaying request identities. [#132](https://github.com/Saturn-Universe/Saturn/issues/132) · [#133](https://github.com/Saturn-Universe/Saturn/issues/133) · [PR #130](https://github.com/Saturn-Universe/Saturn/pull/130)
- Container sandboxes add slot queuing, 8 MiB head/tail output retention, OOM `/workspace` preservation, and process-group teardown verification; MCP tool hashing ignores `serverInfo.version`, and custom Mode workers default to 100 model attempts with a 15-minute soft wind-down window. [#134](https://github.com/Saturn-Universe/Saturn/issues/134)

### TUI visuals, input & slash commands

- Replaced dark-only terminal colors with adaptive styling, upgraded Markdown headings, code fences (preserving clean selection copy), link URLs, table separators, narrow-screen status summaries, and `Shift+Enter` newline input while prioritizing sandbox/permission badges in the composer header. [#122](https://github.com/Saturn-Universe/Saturn/issues/122) · [PR #136](https://github.com/Saturn-Universe/Saturn/pull/136)
- Added wheel scrolling and `Space` pagination plus `c`/`Ctrl+Y` copy in `/btw`, immediate `/cancel` execution while following runs, paused/unconfirmed guards for natural-language `"continue"`, and session-local defaults for `/permission`, `/effort`, `/model`, and `/mode` (use `--save` to write `~/.saturn/config.toml`). [#123](https://github.com/Saturn-Universe/Saturn/issues/123)

### Setup, MCP/Skill CLI & Mode developer workflow

- Made Docker optional in installer scripts (`--no-docker` / `-NoDocker`, plus `--registry` / `-Registry`), added automatic detection of standard provider env vars and keyless loopback endpoints, fixed wizard short-terminal clipping and orphan credential cleanup, and added TOML parse line/column diagnostics. [#124](https://github.com/Saturn-Universe/Saturn/issues/124) · [#125](https://github.com/Saturn-Universe/Saturn/issues/125) · [PR #137](https://github.com/Saturn-Universe/Saturn/pull/137)
- Fixed global `-C`/`--json` argument routing, remote approval context display, and live-container guards for `saturn sandbox clean --all`. [#126](https://github.com/Saturn-Universe/Saturn/issues/126) · [#128](https://github.com/Saturn-Universe/Saturn/issues/128)
- Added `saturn mcp test` / `saturn mcp tools`, `saturn skill show` / `saturn skill check`, and `saturn mode create` / `saturn mode show` (`--json` across Mode subcommands and `github:` shorthand); added `--env-ref`/`--token-stdin` and shadowing warnings for MCP, atomic `--force` backup/rollback for Skills, offline `package.json` SemVer prerelease checks (`includePrerelease: true`), sandbox Zod/timeout error details, and omitted tool metadata defaults in `api.registerTool`. [#127](https://github.com/Saturn-Universe/Saturn/issues/127) · [#129](https://github.com/Saturn-Universe/Saturn/issues/129)

## v0.1.4-dev.2

2026-12-07 · Development release on npm `dev`. [GitHub release](https://github.com/Saturn-Universe/Saturn/releases/tag/v0.1.4-dev.2)

- Long tasks shorten older tool results and summarize earlier conversation as needed to stay within the model input budget. Original tool results remain available, and the shorter history survives restarts. [Issue #116](https://github.com/Saturn-Universe/Saturn/issues/116)
- Summary requests on reasoning models reserve room for reasoning and visible text. A truncated response gets one retry within the same deadline. If summarization still fails, `/compact` shows the reason and preserves the original history. [Issue #117](https://github.com/Saturn-Universe/Saturn/issues/117)

- Each `default@1` worker now gets 100 model responses per turn by default. Rate limits follow the per-request retry policy. When a worker reaches its round limit, the main view shows its name and usage. [Issue #103](https://github.com/Saturn-Universe/Saturn/issues/103)
- Following a local run now retries temporary connection failures during Host recovery from the last observed cursor. When the Host wakes from a long pause, it gives the SQLite worker time to deliver pending replies. [Issue #96](https://github.com/Saturn-Universe/Saturn/issues/96)
- `saturn exec` and `saturn submit` accept the same short mode names as the interactive UI, including `--mode default`.

## v0.1.4-dev.1

2026-12-07 · Development release on npm `dev`. [GitHub release](https://github.com/Saturn-Universe/Saturn/releases/tag/v0.1.4-dev.1)

- Workspace tasks keep running when you leave the interactive UI. Recovery distinguishes a network interruption from a tool write whose result still needs checking.
- When the main agent finishes, the team waits for active descendants before archiving their sessions. Previously, an early archive could fail the entire run. [Issue #111](https://github.com/Saturn-Universe/Saturn/issues/111)
- Provider setup uses the effective workspace catalog. Chinese conversation compaction uses the same text estimate as the Host and checks for a truncated summary.
- Session export preserves existing files. Container file reading handles UTF-8 page boundaries and lines beyond the first chunk. A failed sandbox output delivery is reported before the run can complete.

## v0.1.3

2026-12-07 · [GitHub Release](https://github.com/Saturn-Universe/Saturn/releases/tag/v0.1.3)

### Multi-agent collaboration

- Set `async_workers = true` and `max_depth = 2` in a Mode’s `team` table to let a parent Worker delegate and continue in the same turn. The Worker can call `team_wait` to yield its execution slot while waiting for any or all selected children. [Issue #97](https://github.com/Saturn-Universe/Saturn/issues/97)
- The TUI distinguishes parents that are working from those waiting for children. Team status is restored when the client reconnects. [PR #99](https://github.com/Saturn-Universe/Saturn/pull/99)

### Model requests and context

- The compact tool set gives frequently used tools a stable position and discovers MCP tools on demand. Conversation history grows while it fits the context budget, with pruning and compaction triggered by token usage.
- When you add a Provider, Saturn matches its endpoint, protocol, and model against models.dev to pick the cache settings automatically. Known official endpoints use built-in defaults if catalog data is incomplete. Providers with implicit caching handle it on their side. Cache hits depend on the model, endpoint, and reusable request prefix. [Issue #98](https://github.com/Saturn-Universe/Saturn/issues/98) · [PR #102](https://github.com/Saturn-Universe/Saturn/pull/102)

### History storage and Host recovery

Before upgrading an existing workspace, stop the Host and back up its runtime database and artifacts. If you downgrade, restore that pre-upgrade backup. Older Hosts cannot open an archived database. [Backup and restore](https://github.com/Saturn-Universe/Saturn/blob/main/docs/remote-access.md#备份与恢复)

- New workspaces store Run history and artifacts in `$SATURN_HOME/workspaces/<workspace-path-sha256>/`. Workspaces with an existing `.saturn/runtime.sqlite` keep using that directory. Completed Runs can be archived in the background. Release archives also provide `saturn compact WORKSPACE` and `saturn export-sqlite WORKSPACE OUTPUT_DB`. [Issue #100](https://github.com/Saturn-Universe/Saturn/issues/100) · [PR #101](https://github.com/Saturn-Universe/Saturn/pull/101)
- Host diagnostics include redacted IPC exception details. After local Host recovery, the CLI can resume following the same Run from its saved position. [Issue #95](https://github.com/Saturn-Universe/Saturn/issues/95) · [Issue #96](https://github.com/Saturn-Universe/Saturn/issues/96)

### Tools and workflows

- `saturn exec` supports managed, non-interactive Runs, with Provider routes configured through the environment. Host Workers run in their assigned directories, and child Workers can inherit their parent’s directory scope. [PR #94](https://github.com/Saturn-Universe/Saturn/pull/94)
- Users who installed Saturn through npm can run `saturn update` or use `/update` in the TUI. [PR #51](https://github.com/Saturn-Universe/Saturn/pull/51)

## v0.1.2

Remote collaborators can submit tasks, message child agents, and steer Runs in Modes that allow remote writes. Leads can resolve tool approvals, cancel Runs, and resume Runs. Administrators can scope member access, review audit records, and back up workspace data. [0.1.2 release notes](https://github.com/Saturn-Universe/Saturn/releases/tag/v0.1.2)
