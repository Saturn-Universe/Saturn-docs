---
description: Saturn release notes, upgrade guidance, and previous downloads.
prev: false
next: false
---

# Changelog

[Install and upgrade](./guide/quickstart) · [GitHub Releases](https://github.com/Saturn-Universe/Saturn/releases)

## v0.1.5-dev.12

2026-12-21 · Development preview · npm `dev` · [Downloads and release notes](https://github.com/Saturn-Universe/Saturn/releases/tag/v0.1.5-dev.12) · [Compare with v0.1.5-dev.11](https://github.com/Saturn-Universe/Saturn/compare/v0.1.5-dev.11...v0.1.5-dev.12)

Let active tasks finish, then run `saturn shutdown` in the original workspace. Stop a standalone Web gateway first with `saturn-web shutdown`.

```bash
npm install -g @saturn-universe/cli@0.1.5-dev.12
saturn --version
```

Browser users can install `npm install -g @saturn-universe/web@0.1.0-dev.2` independently.

### Connect a model and check quota

- Search for GLM in `/provider` and select a Coding Plan or pay-as-you-go account from Zhipu or Z.AI. For example, run `saturn provider add zai-coding` for the international Coding Plan. [GLM setup](https://github.com/Saturn-Universe/Saturn/blob/v0.1.5-dev.12/docs/glm.md)
- `/model` shows remaining quota on official single-key Zhipu and Z.AI Coding Plan and OpenCode Go endpoints. `/model --info` shows model limits, sources and default reasoning settings. An unavailable quota service does not prevent selection.
- Custom models can use public catalog metadata. Use `--offline` to skip network access. A model test uses the effective reasoning settings and can retry once when reasoning exhausts the output budget.

### Multi-agent runs and recovery

- Configure multiple credentials or opt into a [pool of compatible endpoints](https://github.com/Saturn-Universe/Saturn/blob/v0.1.5-dev.12/docs/model-pools.md). Before output starts, a rate-limited attempt can switch to a healthy member immediately. If all members are cooling down, retries respect the earliest recovery time, attempt limits and deadlines.
- Coordinators and workers share [reasoning effort selection](https://github.com/Saturn-Universe/Saturn/blob/v0.1.5-dev.12/docs/reasoning.md). Automatic failover stops after partial output to avoid duplicate work.
- Context compaction tries a structured summary first and falls back to text when needed.

## v0.1.5-dev.11

2026-12-17 · Development preview · npm `dev` · [Downloads and release notes](https://github.com/Saturn-Universe/Saturn/releases/tag/v0.1.5-dev.11) · [Compare with v0.1.5-dev.10](https://github.com/Saturn-Universe/Saturn/compare/v0.1.5-dev.10...v0.1.5-dev.11)

Saturn Web is available as a separate npm package for the first time. Browser users only need Web. Terminal users can install the CLI without downloading the frontend.

Before upgrading, let active tasks finish and run `saturn shutdown` in the original workspace. If a preview gateway is running, stop it first with `saturn-web shutdown`.

### In the browser

```bash
npm install -g @saturn-universe/web@0.1.0-dev.1
saturn-web --open
```

Run the launcher in your project directory. A one-time link opens the local workspace in your browser. Resume conversations, inspect traces and artifacts, or manage model providers and installed Modes in settings. Closing the browser or running `saturn-web shutdown` leaves Host tasks running.

### In the terminal

```bash
npm install -g @saturn-universe/cli@0.1.5-dev.11
saturn --version
```

The packages use separate version numbers. Install the two versions above in the same global npm prefix to use `saturn init --start-host` followed by `saturn web --open`. Both clients share the Host and session history in the same workspace.

## v0.1.5-dev.10

2026-12-17 · Development preview · npm `dev` · [Downloads and release notes](https://github.com/Saturn-Universe/Saturn/releases/tag/v0.1.5-dev.10) · [Compare with v0.1.5-dev.9](https://github.com/Saturn-Universe/Saturn/compare/v0.1.5-dev.9...v0.1.5-dev.10)

```bash
npm install -g @saturn-universe/cli@0.1.5-dev.10
```

Before upgrading, let active runs finish and run `saturn shutdown` in each workspace with an older Host. Start `saturn` again after upgrading to use the new Host.

### Switch models without interrupting work

Save a local configuration in `/provider` to make it available to new runs without restarting the Host. Active runs and any workers they start keep their original model configuration, credentials, and pricing. If a reload fails, the Host keeps the last working configuration. Correct the configuration and try again. Workspace profiles still take precedence over local profiles with the same name.

### Delegate tasks and understand policy denials

For new runs, `spawn_team` infers the parent agent and makes `reason` optional. Worker assignments no longer have a fixed character limit. Model and run budgets still apply. When a policy blocks an action, the terminal shows the reason with sensitive details redacted.

## v0.1.5-dev.9

2026-12-16 · Development preview · npm `dev` · [Downloads and release notes](https://github.com/Saturn-Universe/Saturn/releases/tag/v0.1.5-dev.9) · [Compare with v0.1.5-dev.8](https://github.com/Saturn-Universe/Saturn/compare/v0.1.5-dev.8...v0.1.5-dev.9) · [#255](https://github.com/Saturn-Universe/Saturn/pull/255)

```bash
npm install -g @saturn-universe/cli@0.1.5-dev.9
```

### Reopen large workspaces

Saturn reads large legacy SQLite checkpoints in chunks and verifies their contents before restoring sessions. If it cannot read the layout directly, it replays committed events. No manual database conversion is needed. Very long messages load on demand, so opening one for the first time may take a little longer.

### Run teams and retry requests

Large workspaces save changes relative to a base checkpoint. On devices with limited memory, Saturn encodes these changes in small batches to reduce peak memory use while agents work. Retrying a model request after a Host restart preserves the background context from the original request.

## v0.1.5-dev.8

2026-12-15 · Development preview · npm `dev` · [Downloads and release notes](https://github.com/Saturn-Universe/Saturn/releases/tag/v0.1.5-dev.8) · [Compare with v0.1.5-dev.7](https://github.com/Saturn-Universe/Saturn/compare/v0.1.5-dev.7...v0.1.5-dev.8) · [Default 2.0](https://github.com/Saturn-Universe/Saturn/issues/240)

```bash
npm install -g @saturn-universe/cli@0.1.5-dev.8
```

### Control task scope and check the result

Built-in Default follows the requested scope for questions, reviews, plans and edits. A finished answer no longer triggers an extra model review or another turn just because checklist items remain open. With no new evidence, Default reassesses after two equivalent failures and stops after three. Existing Runs retain their original policy.

The result from `saturn exec --json` now includes an optional [`deliveryOutcome`](./reference/cli-and-slash). For example, an edit followed by a failed test reports `partial`. The Run still has status `failed` and the command exits with code `4`.

### Work in parallel and restore history

Independent Host Workers can run commands concurrently in separate Session assets subdirectories. Conflicting writes still queue. Working directories do not provide OS isolation. Saturn decodes large legacy JSON checkpoints in batches without a manual conversion or an extra persistent cache.

### Configure models and teams

Subscription presets now include OpenKodo, Command Code and OpenDesign. Ask the local main agent about Saturn commands, available Modes or current team concurrency. Changes to the team default or maximum require local approval. Restart the Host after active tasks finish to load the saved settings.

## v0.1.5-dev.7

2026-12-15 · Development preview · npm `dev` · [Downloads and release notes](https://github.com/Saturn-Universe/Saturn/releases/tag/v0.1.5-dev.7) · [Compare with v0.1.5-dev.6](https://github.com/Saturn-Universe/Saturn/compare/v0.1.5-dev.6...v0.1.5-dev.7) · [#239](https://github.com/Saturn-Universe/Saturn/pull/239)

```bash
npm install -g @saturn-universe/cli@0.1.5-dev.7
```

### Recover files after an interruption

Open `/artifacts` in the main session to see saved results. If delivery failed, wait for writers to stop and run `saturn artifacts inventory --session SESSION_ID --details` to find retained working copies. Use `saturn artifacts recover COPY_ID --file reports/summary.md --to recovered` to copy a file into a new directory. Summaries cannot restore missing originals.

### Control file access

Check execution and approval settings with `/permissions`. Grant edits to one file for a Run, session or workspace. Inspect grants with `saturn permissions list` and revoke future access with `saturn permissions revoke GRANT_ID`. Windows native isolation remains opt-in with limited Git and Python compatibility. The Board runtime API is available. External Mode interfaces do not yet expose it.

### Upgrade or roll back an existing workspace

New receipt names speed up lookups for sessions with no results. Older receipts remain readable. To apply the same optimization to them, stop the workspace Host and run `saturn artifacts upgrade`. The operation preserves bytes and IDs and can resume after an interruption. Before downgrading, stop the Host and run `saturn artifacts upgrade --legacy` with the newer CLI.

[Recovery and permission commands](./reference/cli-and-slash)

## v0.1.5-dev.6

2026-12-15 · Development preview · npm `dev` · [Downloads and release notes](https://github.com/Saturn-Universe/Saturn/releases/tag/v0.1.5-dev.6) · [Compare with v0.1.5-dev.5](https://github.com/Saturn-Universe/Saturn/compare/v0.1.5-dev.5...v0.1.5-dev.6) · [#238](https://github.com/Saturn-Universe/Saturn/pull/238)

```bash
npm install -g @saturn-universe/cli@0.1.5-dev.6
```

### Keep files after a Run

- Check saved files with `saturn artifacts list`, verify their bytes and export to a new directory. Unverified output keeps its working copy even after cancellation or a restart.
- Try [native offline workspaces](./guide/modes-and-sandboxes) on Windows or Linux/WSL with `saturn sandbox doctor`. Existing Modes retain their backend. Native changes stay in the isolated copy until you export them.
- File errors distinguish missing container paths from denied access. Invalid team arguments no longer masquerade as permission failures.

The [CTF Mode archive fix](https://github.com/Saturn-Universe/ctf-mode/pull/5) and [Knowledge Wiki import guard](https://github.com/Saturn-Universe/knowledge-wiki/pull/6) ship separately. Update those Modes to use historical sessions and reject empty documents.

## v0.1.5-dev.5

2026-12-15 · Development preview · npm `dev` · [Downloads and release notes](https://github.com/Saturn-Universe/Saturn/releases/tag/v0.1.5-dev.5) · [Compare with v0.1.5-dev.4](https://github.com/Saturn-Universe/Saturn/compare/v0.1.5-dev.4...v0.1.5-dev.5) · [#213](https://github.com/Saturn-Universe/Saturn/pull/213) · [#227](https://github.com/Saturn-Universe/Saturn/pull/227) · [#228](https://github.com/Saturn-Universe/Saturn/pull/228) · [#229](https://github.com/Saturn-Universe/Saturn/pull/229)

Install this preview with `npm install -g @saturn-universe/cli@0.1.5-dev.5`. npm `latest` remains on `0.1.5-dev.1`.

### Manage knowledge libraries in the terminal

- Modes can contribute local commands. With a compatible Knowledge Wiki installed, run `/wiki` from an idle local main session to manage libraries. Use `/wiki status` to check which library the project uses.
- Updated Modes can pass documents between workspaces by ID. A participating exporter can send redacted Markdown to the designated Wiki plugin. Wiki deduplicates imports by digest and continues to accept local receipts.

### Runtime reliability

- A Mode can share a read-only dataset or an approved private service with authorized members of one Run. Late joiners need a grant too. Dependent work pauses when a required resource is unavailable and resumes after revalidation.
- Plugin authors can run slow tools in separate processes. The Host limits message size and execution time and terminates cancelled processes. Plugins can reconcile uncertain writes against durable receipts.
- The CLI loads the storage module only for offline previews, reducing startup work and memory use on the normal path.

## v0.1.5-dev.4

2026-12-14 · Development preview · npm `dev` · [Downloads and release notes](https://github.com/Saturn-Universe/Saturn/releases/tag/v0.1.5-dev.4) · [Compare with v0.1.5-dev.3](https://github.com/Saturn-Universe/Saturn/compare/v0.1.5-dev.3..v0.1.5-dev.4) · [#208](https://github.com/Saturn-Universe/Saturn/pull/208) · [#211](https://github.com/Saturn-Universe/Saturn/pull/211)

Install this preview with `npm install -g @saturn-universe/cli@0.1.5-dev.4`. npm `latest` remains on `0.1.5-dev.1`.

### Terminal interaction

- Scroll, expand and filter agents and changed files independently. Click an agent to view its timeline and press Esc to return to main. Each agent keeps its draft in this terminal. Stopping the entire Run from an empty composer requires confirmation.
- `/search`, `/usage`, `/rewind` and `/diff` open in the timeline area. Compare request and token counts by agent in `/usage`. Confirm a message in `/rewind` to start a new draft from an excerpt while keeping the original session and files intact.
- Default and Coding show Git changes in the sidebar. Other Modes can opt in with `diff_sidebar`. Timeline edit summaries and manual `/diff` remain available. Use `/queue` for pending messages. The `/tasks` command has been removed.
- Fixed arrow keys inserting `9A` or `9B` in the slash command composer on affected terminals. Thanks to [@sai-7i for the report](https://github.com/Saturn-Universe/Saturn/pull/167#issuecomment-7701333755).

### Host and model input

- Switching agents cancels stale navigation requests. Model requests carry less repeated context. The TUI shows new event and pending approval counts on reconnect.

## v0.1.5-dev.3

2026-12-14 · Development preview · npm `dev` · [Downloads and release notes](https://github.com/Saturn-Universe/Saturn/releases/tag/v0.1.5-dev.3) · [Compare with v0.1.5-dev.2](https://github.com/Saturn-Universe/Saturn/compare/v0.1.5-dev.2..v0.1.5-dev.3) · [#205](https://github.com/Saturn-Universe/Saturn/pull/205)

Install this preview with `npm install -g @saturn-universe/cli@0.1.5-dev.3`. The npm `latest` tag stays on `0.1.5-dev.1`.

### Terminal workflows

- During a run, Enter steers the active task and Tab queues a message for the next turn. Use `/queue` to retrieve, prioritize or remove pending messages. Esc withdraws eligible input first. If you already have a draft, Ctrl+R retrieves the withdrawn text.
- Ctrl+P finds commands, Ctrl+T opens the task list and Ctrl+F searches loaded output. Use `/fork` or `/rewind` to prepare a draft for a new session from a conversation excerpt.
- Use `/checkpoint` and `/undo` in the same terminal to review and restore tracked text files. Review the list carefully because this can overwrite manual edits made during the task.

### Hosts and large workspaces

- `saturn hosts` and `/hosts` list local instances across workspaces. `saturn hosts prune` previews cleanup. Add `--yes` to ask idle older Hosts to exit. Batch cleanup skips Legacy Hosts that cannot report terminal connections.
- CLI help adapts to terminal width. Status and list views use the TUI color palette.
- Archive recovery decodes records on demand and bounds the buffer used for query decoding. The terminal accepts input during index rebuilds and waits for history verification before submitting it.

## v0.1.5-dev.2

2026-12-13 · Development preview · npm `dev` · [Downloads and release notes](https://github.com/Saturn-Universe/Saturn/releases/tag/v0.1.5-dev.2) · [Compare with v0.1.5-dev.1](https://github.com/Saturn-Universe/Saturn/compare/v0.1.5-dev.1..v0.1.5-dev.2)

Install this preview with `npm install -g @saturn-universe/cli@0.1.5-dev.2`. The `latest` tag remains on `0.1.5-dev.1`.

### Startup and recovery in large workspaces

- The Host reuses verified query caches and loads archived records on demand. Incremental checkpoints reduce memory use and keep repeated starts fast after edits.
- The terminal shows connection time and previews recent conversations when available. You can type ahead and press `Esc` to withdraw an unsent startup draft.
- Saturn remembers successful process cleanup across restarts. Missing or damaged caches are rebuilt from the archive, which makes the first launch slower. SQLite exports retain their full indexes.

In a WSL test copy with 232,012 archived events, six warm CLI starts reached a local mock provider in 2.32–2.49 seconds. Peak Host memory was 383–395 MiB. Rebuilding a damaged cache took about 14.5 seconds. Results vary with hardware and workspace size. [#204](https://github.com/Saturn-Universe/Saturn/pull/204)

## v0.1.5-dev.1

2026-12-13 · Major update · npm `latest` · [Downloads and release notes](https://github.com/Saturn-Universe/Saturn/releases/tag/v0.1.5-dev.1) · [Compare with v0.1.4](https://github.com/Saturn-Universe/Saturn/compare/v0.1.4..v0.1.5-dev.1)

This release ships on npm’s `latest` channel with the `-dev.1` suffix. Older CLI versions may skip the update notification. Run `npm install -g @saturn-universe/cli@latest` and check the installed version with `saturn --version`.

### Tool calls and long-running tasks

- When a report from a tool such as `wiki_lint` exceeds the journal budget, Saturn returns `TOOL_RESULT_TOO_LARGE` so the agent can narrow the query or try another approach. If the first content block is text, the agent gets a preview of up to 4,096 characters. History omits the full oversized report. The 8 MiB storage limit per batch still applies. [#200](https://github.com/Saturn-Universe/Saturn/issues/200)
- A batch of parallel calls counts as one failed decision if every call fails. The agent can use the feedback to change course. A nonzero exit code in a successful result no longer counts as a failure on its own. Repeated failed decisions across rounds still trigger loop protection. [#201](https://github.com/Saturn-Universe/Saturn/issues/201)
- The executor isolates cyclic or deeply nested tool results. Timed-out calls keep their slots until they exit, and retries after read exceptions use increasing delays. Uncertain writes still require verification to avoid duplicate effects. [#202](https://github.com/Saturn-Universe/Saturn/issues/202) · [#203](https://github.com/Saturn-Universe/Saturn/issues/203)

### Terminal and Host

- The TUI polls more frequently when fresh Thinking or response text arrives and backs off when the text stays unchanged. [#199](https://github.com/Saturn-Universe/Saturn/issues/199)
- Set `exit_policy = "if_idle"` under `[host]` in `~/.saturn/config.toml` to stop the Host after the last local TUI exits and all runs finish. Reconnecting cancels a pending shutdown. The default `keep_alive` keeps the Host running. Selecting `shutdown` may interrupt unfinished work. [#198](https://github.com/Saturn-Universe/Saturn/issues/198)

## v0.1.4

2026-12-12 · Stable · [Downloads and release notes](https://github.com/Saturn-Universe/Saturn/releases/tag/v0.1.4) · [Compare with v0.1.3](https://github.com/Saturn-Universe/Saturn/compare/v0.1.3..v0.1.4)

### Terminal and scripting

- The timeline, sidebar, usage display and composer support light and dark themes. Preview colors with `/theme list` and save preferences with `/theme --save`. Switching Modes now picks up the saved preference immediately. [Terminal themes](./guide/themes)
- Enter on `/mode` shows the active Mode and lists available Modes. Arrow keys still let you choose another completion. Continuing a tall draft with a backslash keeps the cursor visible. Long drafts, history pagination and terminal resizing reuse more work.
- `exec` and `submit` accept UTF-8 files and piped input. Oversized tasks are rejected before a session is created. With the Host stopped, `saturn session list` reads the latest 50 sessions from a committed SQLite snapshot. [CLI reference](./reference/cli-and-slash)

### Teams, sessions and long tasks

- After responding to steering, a parent with outstanding child reports releases its concurrency slot, waits for the reports, then incorporates them before reporting upstream. The main agent can also receive reports after an early response.
- JSONL exports preserve the identity of the main agent and distinct planners across runs. Member statistics cover all turns and steps. First-message previews preserve complete graphemes.
- Long tasks shorten older tool outputs before compacting complete turns. Shared context windows reserve space for input when a custom model's output limit approaches its window size.
- Improved Host reconnection, approval expiry and sandbox queuing. Completion checks distinguish missing evidence (`COMPLETION_UNVERIFIED`) from external blockers (`COMPLETION_BLOCKED`).

### Modes and distribution

- `saturn mode check` reports distinct Cordis paths for the plugin and Host before loading and explains how to isolate the configuration directory. [#195](https://github.com/Saturn-Universe/Saturn/issues/195)
- The [Mode quickstart](./developer/mode-quickstart) lists the tools and expected replies for the manual example and both scaffolds. The npm CLI now includes its own getting-started guide. [#196](https://github.com/Saturn-Universe/Saturn/issues/196) · [#197](https://github.com/Saturn-Universe/Saturn/issues/197)
- CLI, Runtime and Plugin SDK are at `0.1.4`. The Plugin API stays at `1`. Stop the workspace Host and back up its database and artifacts before upgrading. Run `npm install -g @saturn-universe/cli@0.1.4` with Node.js 26 or later. [Backup and restore](./guide/tui-and-workflow#sqlite-storage-backups)

## v0.1.4-dev.10

2026-12-12 · Development release on npm `dev`. [GitHub release](https://github.com/Saturn-Universe/Saturn/releases/tag/v0.1.4-dev.10)

- The TUI refreshes the timeline, composer, sidebar and usage indicators. `Ctrl+T` and `Ctrl+O` still toggle details. The welcome planet rotates while visible and respects `SATURN_REDUCED_MOTION=1`.
- `/theme` switches light and dark. The keyboard picker previews palettes before applying them. Export, edit and reload TOML themes, then save a preference globally or per terminal.
- Remote sessions use local preferences. Users can supply separate true-color and ANSI palettes, or opt in to themes recommended by installed Modes.
- CI selects focused CLI and REPL tests on Linux and Windows for changes limited to known TUI files. Full verification runs source test shards alongside archive checks. [PR #194](https://github.com/Saturn-Universe/Saturn/pull/194)

[Terminal themes](./guide/themes) · [TUI guide](./guide/tui-and-workflow) · [PR #193](https://github.com/Saturn-Universe/Saturn/pull/193)

## v0.1.4-dev.9

2026-12-12 · Development release on npm `dev`. [GitHub release](https://github.com/Saturn-Universe/Saturn/releases/tag/v0.1.4-dev.9)

- Pasting and submitting multiline prompts preserves literal tabs and leading or trailing whitespace. The composer reuses layout for long drafts and reserves an editable row in short terminals. [#183](https://github.com/Saturn-Universe/Saturn/issues/183) · [#184](https://github.com/Saturn-Universe/Saturn/issues/184) · [#189](https://github.com/Saturn-Universe/Saturn/issues/189)
- Fetching chunks of a large message reuses decoded content. History pagination works the same way in active workspaces and archive replay. [#185](https://github.com/Saturn-Universe/Saturn/issues/185)
- The npm CLI package declares Node.js 26 or later. Subcommands accept trailing `--help` after options, and MCP program arguments pass through. A submission above the Host request limit is rejected before session creation. [#186](https://github.com/Saturn-Universe/Saturn/issues/186) · [#187](https://github.com/Saturn-Universe/Saturn/issues/187) · [#188](https://github.com/Saturn-Universe/Saturn/issues/188)
- The Host can use a short, user-owned directory when the Unix socket would exceed the path limit. If that directory is unavailable, the diagnostic suggests a shorter `TMPDIR`. [#190](https://github.com/Saturn-Universe/Saturn/issues/190)
- The Windows Host loads common PowerShell modules from the system directory and waits for child process exit after a timeout. It creates new remote credentials directories with the current account as owner and private access.

[TUI guide](./guide/tui-and-workflow) · [CLI reference](./reference/cli-and-slash) · [PR #191](https://github.com/Saturn-Universe/Saturn/pull/191)

## v0.1.4-dev.8

2026-12-11 · Development release on npm `dev`. [GitHub release](https://github.com/Saturn-Universe/Saturn/releases/tag/v0.1.4-dev.8)

- Exiting after a long run no longer waits for background status queries. A standalone `Esc` goes through a single key-sequence timeout. You can also quit during startup and stop this client's wait for the Host. [#173](https://github.com/Saturn-Universe/Saturn/issues/173) · [#174](https://github.com/Saturn-Universe/Saturn/issues/174) · [#178](https://github.com/Saturn-Universe/Saturn/issues/178)
- `Esc` closes `/provider` during saving or reloading while a confirmed save continues. `/resume` loads sessions and later pages in the picker, where you can cancel the request. [#175](https://github.com/Saturn-Universe/Saturn/issues/175) · [#177](https://github.com/Saturn-Universe/Saturn/issues/177)
- `/run` reads just the run ID and status, so a long run's full details cannot push this query over the IPC reply limit. [#176](https://github.com/Saturn-Universe/Saturn/issues/176)
- On resize, the TUI lays out visible history first and updates the rest in batches, preserving Markdown formatting, scroll position, and copy selection. [#179](https://github.com/Saturn-Universe/Saturn/issues/179)

[TUI guide](./guide/tui-and-workflow) · [PR #180](https://github.com/Saturn-Universe/Saturn/pull/180)

## v0.1.4-dev.7

2026-12-10 · Development release on npm `dev`. [GitHub release](https://github.com/Saturn-Universe/Saturn/releases/tag/v0.1.4-dev.7)

- Restored the OpenAI Responses tool order and request prefix. MCP tools continue to be appended in discovery order. Only the compact tool set on `anthropic-messages` routes sorts initial tools by request name, before appending discovered MCP tools. [Prompt cache configuration](./reference/configuration#prompt-caching)
- Anthropic-compatible endpoints can set separate cache breakpoints on a non-empty system prompt and on the most recent user message or tool result. This release brings the system prompt breakpoint introduced in dev.6 to npm.
- Runtime, CLI, and Plugin SDK versions are aligned at `0.1.4-dev.7`. The Plugin API version is `1`.

## v0.1.4-dev.6

2026-12-10 · GitHub prerelease. A tool-order regression blocked npm publication. The fix is in [v0.1.4-dev.7](#v0-1-4-dev-7). [GitHub release](https://github.com/Saturn-Universe/Saturn/releases/tag/v0.1.4-dev.6)

- Model requests now send tool definitions in a stable order by request name, so plugin registration order does not break reuse of an otherwise identical prefix. [PR #170](https://github.com/Saturn-Universe/Saturn/pull/170)
- Anthropic-compatible endpoints using `anthropic-messages` caching can cache the non-empty system prompt separately. The most recent user message or tool result still gets its own breakpoint. [Prompt cache configuration](./reference/configuration#prompt-caching)
- Runtime, CLI, and Plugin SDK versions are aligned at `0.1.4-dev.6`. The Plugin API version is `1`.

## v0.1.4-dev.5

2026-12-10 · Development release on npm `dev`. [GitHub release](https://github.com/Saturn-Universe/Saturn/releases/tag/v0.1.4-dev.5)

- Fixed Kitty arrow-key navigation in the slash command palette. Pressing an arrow moves the highlight without inserting `/9A` or `/9B`. Holding the key repeats navigation, and releasing it leaves the highlight in place. [PR #167](https://github.com/Saturn-Universe/Saturn/pull/167)
- Preserved legacy terminal keys such as rxvt's Shift+arrow and bracketed paste. Restored code point validation for xterm extended keys and preserved Kitty text-only input and text containing multiple code points. [PR #167](https://github.com/Saturn-Universe/Saturn/pull/167)

## v0.1.4-dev.4

2026-12-10 · Development release on npm `dev`. [GitHub release](https://github.com/Saturn-Universe/Saturn/releases/tag/v0.1.4-dev.4)

### Long sessions, compaction, and model context

- Saturn checks summary coverage by turn. When coverage is incomplete, it can keep request excerpts and assistant replies from completed turns and compact the prefix it can safely shorten. Automatic, background, and manual compaction preserve the owning Run of a run-scoped Worker. [#152](https://github.com/Saturn-Universe/Saturn/issues/152) · [#163](https://github.com/Saturn-Universe/Saturn/issues/163)
- The TUI uses the full model window for `CTX`. Shared-window output reservation is capped at 131,072 tokens. A model with a 1,000,000-token window, an advertised 384,000-token output maximum, and a 64-token safety margin can use 868,864 tokens for input. `/usage` shows the input limit, input estimate, effective trigger, and latest compaction. `/compact` reports when there is no eligible history. [#153](https://github.com/Saturn-Universe/Saturn/issues/153) · [#161](https://github.com/Saturn-Universe/Saturn/issues/161) · [#162](https://github.com/Saturn-Universe/Saturn/issues/162)
- Context Providers can append short background updates with `placement: 'suffix'` on supported requests. Saturn skips repeated text for the same section ID and replays previously delivered versions with history, so these updates can preserve a reusable prefix. [#140](https://github.com/Saturn-Universe/Saturn/issues/140) · [PR #141](https://github.com/Saturn-Universe/Saturn/pull/141)

### CLI, Host, and workspace data

- When several clients start the same workspace at once, later clients wait for and reuse its Host. With the Host stopped, `saturn session list` reads the same recent 50 sessions from a committed SQLite snapshot. It reports errors for locked, corrupt, or unreadable data. [#149](https://github.com/Saturn-Universe/Saturn/issues/149) · [#150](https://github.com/Saturn-Universe/Saturn/issues/150)
- `exec` and `submit` accept UTF-8 task files or piped input with `--text-file` and `--stdin`. They also accept an explicit `--config` and check its path before reusing a Host. [#159](https://github.com/Saturn-Universe/Saturn/issues/159) · [#160](https://github.com/Saturn-Universe/Saturn/issues/160)
- New container sandboxes prefer working copies in the project’s `.saturn/sandboxes/`. Read-only projects and rejected mounts use the working directory under the original data directory. Existing sandboxes reopen their recorded working copies, including Windows copies with CRLF in `.gitignore`. [#151](https://github.com/Saturn-Universe/Saturn/issues/151)

### TUI and developer checks

- The Provider wizard distinguishes waiting for idle from reload failure and switches the session when the new model is ready. The sidebar, footer, and `/board` expose the main session’s board. Improved terminal link wrapping, idle redraws, and exit behavior with slow terminal output. [#142](https://github.com/Saturn-Universe/Saturn/issues/142) · [#143](https://github.com/Saturn-Universe/Saturn/issues/143) · [#144](https://github.com/Saturn-Universe/Saturn/issues/144) · [#145](https://github.com/Saturn-Universe/Saturn/issues/145) · [PR #146](https://github.com/Saturn-Universe/Saturn/pull/146)
- Generated-file verification and the protocol tests that run the TypeScript compiler have their own timeouts, preventing premature failures during the default Windows `pnpm verify` run. [#164](https://github.com/Saturn-Universe/Saturn/issues/164)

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
