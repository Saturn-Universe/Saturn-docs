# Modes & Container Sandboxes

## Official Modes & External Bundles

Saturn ships with `default@1` for general development and distributes domain workflows as standalone **Mode Bundle v1** repositories:

- **[Arena Mode](https://github.com/Saturn-Universe/arena-mode)** (`arena@1`): universal competition & offensive orchestration bundle with a live web board, per-challenge notes and evidence, built-in CTFd / GZCTF / CTF Plus plus pluggable disposable platform adapters (declarative JSON / Contract v1 `.mjs`), and an automated redacted knowledge loop with `knowledge-wiki`. Uses Docker with a dedicated container per worker.
- **[Knowledge Wiki](https://github.com/Saturn-Universe/knowledge-wiki)** (`wiki-build@1` / `wiki-query@1` / `wiki-verify@1` / `wiki-dream@1`): builds a local wiki from source documents with two-stage verification, periodic dream consolidation, and source-traceable answers.

### Use one Wiki in two projects

Install a [Knowledge Wiki bundle with local commands](https://github.com/Saturn-Universe/knowledge-wiki). In an idle local main session, enter `/wiki status` to check the current library. If the first project uses a local Wiki, run `/wiki import research` and confirm the copy. The original stays in place. Open the second project and run `/wiki use research`. Check `/wiki status` in both projects before publishing.

To transfer a single document, use a compatible exporter and give its handoff ID to Wiki Build under the same Saturn home. The receiving plugin verifies the document and reuses an existing import with the same digest. Keep the original document. Handoff IDs expire.

### Installing, Validating, and Switching Modes

```bash
# Install from Git (use --ref for a specific branch or tag)
saturn mode install https://github.com/Saturn-Universe/knowledge-wiki

# Inspect installed Modes and validate offline
saturn mode list
saturn mode check

# Launch a specific Mode
saturn --mode wiki-build@1

# Uninstall by installed directory name
saturn mode remove knowledge-wiki
```

Switch Modes inside an open session using `/mode <name>` (for example, `/mode wiki-query@1`). Each active Mode runs in its own isolated Cordis scope; calls from previous Modes to tools no longer present are automatically projected into readable historical text while preserving the original SQLite journal.

## Offline native sandbox (preview)

For an offline task such as summarizing a CSV, start with `saturn sandbox doctor`. It runs a temporary isolation check without a model or Docker. Windows x64 uses AppContainer. Linux and WSL 2 require a non-setuid Bubblewrap with `--disable-userns` and unprivileged user namespaces. Test each environment separately. If the check fails, keep the original Mode or use a supported container.

Add the following table to your configuration once, then open a new Host for a test directory.

```toml
[modes."default@1".sandbox]
backend = "native"
scope = "per_run_and_worker"
network = "none"
```

Commands run in private working copies. Use relative paths. The original project stays unchanged. Windows PowerShell starts in `Saturn:\` and Linux uses `/workspace`. A worker cannot expand the scope of a parent assignment. A native sandbox does not isolate Host plugins or MCP servers. Keep sensitive data outside the inputs. Use trusted test projects during the preview.

Existing Modes keep their configuration. With `backend = "auto"`, an image, container mounts or container networking select Docker. Offline copies use the native backend. If the selected backend is unavailable, the task stops. Neither setting allows a fallback to Host execution.

## Get your files back

After a Run finishes, fails or is cancelled, return to the same workspace. Use a full receipt ID and an export directory that does not yet exist.

```bash
saturn artifacts list
saturn artifacts verify <id>
saturn artifacts export <id> --to recovered
```

Native copies collect new and modified regular files. Writable containers with `ttl` or `on_success` collect changes and the contents of `deliverables/` by default. Other writable containers collect `deliverables/`. To collect only selected top-level directories in a container, set `outputs = ["reports", "exports"]` in the sandbox table. In native mode, declared directories are collected in addition to changes.

Saturn checks stored bytes against SHA-256 before confirming a delivery. Use `saturn artifacts inventory` to locate working copies when a receipt is missing. Pending output blocks cleanup, including `sandbox clean --all`. Wait for writers to stop before manual recovery. A directory alone cannot prove that an earlier file still exists. File delivery excludes deletions, links and empty directories. Back up important originals separately.

## Container Sandboxes & Isolation

Use Docker, gVisor or Sysbox when your Mode needs a container image or container networking.

<SaturnDiagram
  name="saturn-sandbox-network"
  alt="Container Sandbox and strict_proxy Egress Isolation Topology"
  caption="Host trust boundary, per_run_and_worker container isolation, strict_proxy isolated bridge, and network modes"
/>

### Backends & Lifecycle Scopes

- **Backends (`backend`)**: `host`, `docker`, `gvisor`, `sysbox`
- **Scopes (`scope`)**: `none` or `per_run_and_worker` (dedicated container per run and per worker)
- **Fallback Policy (`fallback_policy`)**: defaults to **`fail_closed`** — execution stops if the container backend is unavailable rather than silently falling back to the host. Host fallback requires explicit `allow_host_fallback` in the Mode or `--allow-unsafe-sandbox-fallback` on the CLI.

### Networking, Mounts, and Resource Quotas

| Area | Controls & Guarantees |
| --- | --- |
| **Networking** | `none` (offline), `internal` (named internal network), `proxy` (ordinary proxy with optional `extra_hosts` host-gateway mapping), `strict_proxy` (allowlisted egress requiring Docker Engine 28+: workloads join an isolated internal bridge without a default route and only a Saturn-managed proxy permits exact `host:port` HTTP/HTTPS CONNECT; direct access remains blocked if the proxy exits), or `bridge` (explicit outbound access) |
| **Dynamic Proxy & CA Mounts** | Trusted Mode plugins can register `api.registerSandboxConfigProvider` (`run` or `session` scope) to inject per-run proxy ports, `/readonly/` CA certificates, and `SSL_CERT_FILE` env vars |
| **Workspace Snapshots** | Skips `.saturn`, `.env` / `.env.*` files, and symlinks; model credentials stay strictly on the host |
| **Read-Only Mounts** | Attach external read-only data via `readonly_mounts` (every `container_path` must normalize under `/readonly/`) |
| **Resource Quotas & Worker Budgets** | `cpus`, `memory_mb`, `pids_limit`, `disk_soft_limit_mb`, `tmpfs_size_mb`, and `max_concurrent_containers`; Modes can also configure `[modes."<ref>".worker]` per-worker model routing and independent `max_total_tokens` / `max_turns` budgets |
| **Heavy Security Modes** | Supports `kvm = true` (auto-attaches `/dev/kvm`), `cap_add = ["SYS_PTRACE"]`, and isolated target service containers |
| **Single-GPU Passthrough** | Set `sandbox.resources.gpu_device = 0` (Docker backend) to pass a single NVIDIA GPU to the main container after an offline `nvidia-smi` preflight check |
| **Offline Sandbox Jobs** | Plugins can register fixed executables via `api.defineSandboxJob(...)` in offline sandboxes and atomically publish SHA-256-verified durable outputs that survive sandbox TTL cleanup |

### Sandbox Working Copies

New container sandboxes normally place their working copies in `<workspace>/.saturn/sandboxes/work-<hash>/work`. The [workspace data directory](/en/guide/tui-and-workflow#sqlite-storage-backups) holds SQLite, artifacts, and sandbox metadata. Existing sandboxes reopen their working copies at the recorded location. When the project is read-only or the container engine rejects the project mount, Saturn uses the sandbox directory in the workspace data directory and runs inside the container.

### Sandbox Cleanup

```bash
saturn sandbox list
saturn sandbox clean --older-than 24
saturn sandbox clean --all --dry-run
```

Configure automatic retention per Mode via `[modes."<ref>".sandbox.retention]` (`always`, `on_success`, or `ttl`).
