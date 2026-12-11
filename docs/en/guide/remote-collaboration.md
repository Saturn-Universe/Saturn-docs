# Remote Team Collaboration

One gateway exposes one workspace. Members inspect authorized sessions, agents, history, and live runs; `collaborator` members submit work and send targeted steering; `lead` members also resolve tool approvals and control runs. **Model configurations and credentials remain strictly on the Host machine.**

<SaturnDiagram
  name="saturn-cli-architecture"
  alt="Saturn CLI and Two-Account Isolated Remote Gateway Architecture"
  caption="Remote CLI, HTTPS / HTTP v1 Gateway account, verified gateway pipe, and Host account isolation boundary"
/>

## Role Matrix

| Action | `observer` | `collaborator` | `lead` |
| --- | :---: | :---: | :---: |
| Inspect authorized sessions, history, runs, pending approvals, and outcomes | ✓ | ✓ | ✓ |
| Create sessions, submit runs, message agents, follow up, steer, and submit `planner_hint` via authorized boards | | ✓ | ✓ |
| Ask private `/btw` questions | | ✓ | ✓ |
| Approve, deny, answer `/respond` operator requests, stop workers via authorized boards, cancel, or resume runs | | | ✓ |
| Manage member scopes, devices, or audit logs | Gateway host | Gateway host | Gateway host |

Except for `/btw`, remote writes must pass the `remote_write` check for the actual session and target Mode. Once a session allowlist is enabled for a member, remote users can only access granted sessions while a local admin creates and authorizes new sessions.

## Local Development & WSL2

Start the gateway in the server workspace. If a Host is already running, the gateway attaches to it; on first start, it launches the local Host and initializes the workspace automatically over dedicated gateway IPC.

```sh
saturn serve
```

The default listen address is `http://127.0.0.1:4096`. In another terminal for the same workspace, mint single-use invite codes (one invite per device; reusing the same name and role adds another device to that member):

```sh
saturn access invite --name Ada --role observer --ttl 15m
saturn access invite --name Bo --role collaborator --ttl 15m
saturn access list
```

On a teammate’s machine, redeem the invite via hidden prompt and connect:

```sh
saturn access login --remote https://saturn.example.org:4096 --as lab
saturn --remote lab
saturn --remote lab --session SESSION_ID
```

### Remote Workbench Commands

- **Browsing & Following**: `/sessions` lists sessions, `/open ID` loads history, `/agents` and `/agent ID` switch agents. Opening an active session follows progress automatically; `/follow RUN_ID` attaches to a specific run. Reconnects preserve the read cursor. `/exit` disconnects. Loopback web board URLs returned by the server are hidden automatically.
- **Collaborative Writing (`collaborator` / `lead`)**: `/new <title>` creates a session and plain input submits tasks to the main agent. Switching to a subagent sends formal messages to that thread (queued while busy; resumed when allowed). Use `/steer <text>` to redirect work, `/btw <question>` for private tool-free side questions, and `/followup <text>` after completion to start a follow-up referencing thread history. `[member]` attribution in history comes from the verified device identity.
- **Approvals & Run Control (`lead`)**: When paused for tool approval, use `/approve APPROVAL_ID` or `/deny APPROVAL_ID`. To answer durable `ask_operator` requests, use `/respond <request-id> text <answer>`, `/respond <request-id> choice <option-id>`, `/respond <request-id> done`, or `/respond <request-id> cancel`. Control runs with `/cancel [RUN_ID]` or `/resume [RUN_ID]`. All authorized roles can view approval outcomes and who decided them.

### CLI Targeted Steering & Non-Interactive Login

```sh
saturn --remote lab steer --run RUN_ID --member editor "Check section headings"
saturn --remote lab steer --run RUN_ID --token-stdin "Recheck findings" < device-token
```

For unattended automation, pass the invite via stdin to `access login --token-stdin`, or pass an exchanged device token to `saturn --remote URL --token-stdin`. Revoking a device immediately causes subsequent requests to fail with HTTP `401`:

```sh
saturn access revoke --device DEVICE_ID
```

## Member Scopes & Auditing

Members inherit workspace-wide access by default. Scope grants apply by member name across all of that member’s devices. The first `--session` or `--agent` grant enables an allowlist on that dimension; subsequent `grant` calls append; revoking the last entry leaves an empty allowlist. Restore workspace-wide access with `--all-sessions` or `--all-agents`:

```sh
saturn access grant --member Bo --session SESSION_1 --session SESSION_2
saturn access grant --member Bo --agent editor --agent AGENT_SESSION_ID
saturn access revoke-scope --member Bo --session SESSION_2 --agent editor
saturn access grant --member Bo --all-sessions --all-agents
saturn access list
saturn access audit --limit 100 --member Bo
```

Session allowlists restrict listing, queries, history, runs, subagent views, and writes. Subagent write allowlists apply to `collaborator` members. `audit` lists the most recent 100 entries in reverse chronological order, stored independently from session data. Audit logs record invite minting/redemption, device revocations, scope changes, auth/authz rejections, and remote write/approval/`/btw` outcomes — never storing message bodies, tokens, or invite secrets.

## Backup & Restore

1. Stop the gateway, Host, and any `saturn access` commands touching the same access database.
2. Copy `$SATURN_ACCESS_DIR/<workspace-path-sha256>.sqlite` (default `~/.saturn/access` under the gateway user; Windows lowercases the canonical workspace path before hashing) together with `runtime.sqlite` and `artifacts/` from the [workspace data directory](/en/guide/tui-and-workflow#sqlite-storage-backups) (or archive the Host workspace with `saturn backup WORKSPACE BACKUP_FILE`).
3. Keep both sides stopped, move old files aside, restore files from the same snapshot batch (using `saturn restore WORKSPACE BACKUP_FILE` for Host archives), verify directory permissions, then start Host and gateway in order.
4. Verify `GET /v1/info` succeeds for an active device and returns `401` for a device revoked before the snapshot, and confirm `saturn access audit`. Re-revoke any devices revoked after the backup timestamp before reopening public access.

## Production Deployment

Use two separate low-privilege OS accounts: a **Host account** for the agent and workspace tools, and a **Gateway account** for `saturn serve` and server-side `saturn access` commands. Keep gateway binaries, TLS private keys, and `$SATURN_ACCESS_DIR` inaccessible to the Host account. Only SHA-256 digests of invite codes and device tokens are stored on disk (`0700` on Unix; current-user DACL on Windows). Clients protect stored device tokens with Windows DPAPI, Linux Secret Service where available, or restricted files.

On Windows, you can point `SATURN_ACCESS_DIR` to a directory that Saturn will create at first use with private access and the running account as its owner. An existing credentials directory must belong to the account running the gateway or client.

### Unix Socket

Create a dedicated IPC group shared by Host (e.g., UID `1201`) and Gateway (group GID `1203`). Start Host under the Host account and run `saturn -C /srv/saturn/project init` once:

```sh
saturn host /srv/saturn/project --gateway-identity 1203
```

Start the gateway under the Gateway account:

```sh
export SATURN_ACCESS_DIR=/var/lib/saturn-gateway/access
saturn -C /srv/saturn/project serve --host-identity 1201 --bind 0.0.0.0:4096 \
  --tls-cert /etc/saturn-gateway/server.crt --tls-key /etc/saturn-gateway/server.key
```

### Windows Named Pipe

Run `whoami /user` in each account to obtain their SIDs. Run `saturn host C:\SaturnWork --gateway-identity GATEWAY_SID` (and once `saturn -C C:\SaturnWork init`) under the Host account, then run `saturn -C C:\SaturnWork serve --host-identity HOST_SID` with bind address and TLS flags under the Gateway account.

## HTTP v1 Protocol Reference

- **Exchange**: `POST /v1/access/exchange` with the invite code as Bearer token and `{}` body returns one-time `deviceId` and `token`.
- **Discovery**: `GET /v1/info` returns `serviceVersion`, `hostVersion`, `member`, `workspace`, and `capabilities` (`commands.read` plus permitted write commands). Built-in `default@1` enables remote writes by default; external Modes default to read-only unless `remote_write = true` is explicitly configured on the server.
- **Commands**: `POST /v1/commands` accepts the standard protocol envelope with per-request `requestId` and idempotent `commandId`:
  - Read allowlist: `workspace.query`, `host.status`, `session.list`, `session.query`, `session.history`, `session.history.message`, `session.usage`, `run.query`, `run.progress`, `run.timeline`, `team.query`, `team.inbox`, `surface.query`, `context.query`.
  - Write (`collaborator` / `lead`): `session.create`, `run.submit`, `agent.message`, `agent.followup`, `run.steer`, `session.btw`.
  - Control (`lead` only): `tool.approval.resolve`, `operator.respond` (`runId`, `requestId`, and structured response — e.g. `{ kind: "external_complete" }` for external actions), `run.cancel`, `run.resume`.
  - Board actions (`board.action`): Modes with remote write enabled can mint short-lived Run-scoped grants via `api.createBoardActionGrant(runId)` and submit `board.action` with `{ runId, grant, action }` using an authenticated user's Bearer token (`lead`: `approval` or `stop_worker`; `collaborator` / `lead`: `planner_hint`). Host verifies Run, session, and target scopes and records the acting user in the event log.
- **Limits & Transport**: 16 KiB max body, 1,200 requests/min per authenticated device, IP-bucketed rate limits on exchange/auth failures (`429` retry). Non-loopback bindings require TLS unless `--unsafe-http` is explicitly set; the official CLI only sends tokens over HTTPS or loopback HTTP.
