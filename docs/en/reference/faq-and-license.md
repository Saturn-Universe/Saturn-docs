# FAQ, Security & License

## FAQ

### 1. What is the difference between a Mode, Plugin, Skill, and MCP?

- **Skill**: a Markdown instruction playbook (`SKILL.md`);
- **MCP**: an external tool server connected over stdio or Streamable HTTP;
- **Plugin**: Cordis extension code running in-process inside the Host;
- **Mode**: a complete domain workflow bundling prompts, plugins, sandbox policies, team quotas, and web boards.

### 2. When do I need Docker?

The built-in `default@1` Mode runs directly on the host without Docker. You only need Docker when running Modes configured with a container backend (`docker`, `gvisor`, or `sysbox`), such as `arena@1`. If a Mode expects the short tag `saturn-sandbox:latest`, tag the pulled image:

```bash
docker tag ghcr.io/saturn-universe/saturn/saturn-sandbox:latest saturn-sandbox:latest
```

### 3. How do I diagnose setup or Mode issues?

Run `saturn doctor` to inspect Node.js, config files, credentials, and installed Mode bundles. Run `saturn provider test --vision` to verify multimodal image input, or `saturn mode check <directory>` to validate an unpacked local Mode bundle offline.

## Security Isolation & Trust Boundaries

| Mechanism | Default Behavior & Guarantees |
| --- | --- |
| **Container isolation** | Supports Docker, gVisor, and Sysbox; `per_run_and_worker` isolates each worker in its own container. Supports single-GPU passthrough on the main container and offline deterministic plugin jobs. |
| **Host fallback** | Defaults to `fail_closed`. Host fallback is permitted only when configured in the Mode or explicitly passed via `--allow-unsafe-sandbox-fallback`. |
| **Workspace snapshots** | Skips `.saturn`, `.env` / `.env.*`, and symlinks; model credentials remain on the host. |
| **Quotas, networking & MCP** | Caps team concurrency, per-worker budgets, and container CPU/memory/PID/disk limits; networking supports `none`, `internal`, `proxy`, `strict_proxy` (isolated bridge + managed allowlist proxy; direct egress remains blocked if proxy exits), and `bridge`; project `.mcp.json` requires explicit `saturn mcp trust`. |
| **Remote access & governance** | Supports two low-privilege OS accounts isolating Gateway and Host, storing only SHA-256 digests of device tokens. External Modes default to read-only remotely unless `remote_write = true` is explicitly configured; board actions require short-lived Run-scoped grants (`board.action`) with per-user event attribution. |

## Responsible Use

Use Saturn and external Modes in accordance with applicable laws and explicit authorization. Unauthorized scanning, exploitation, or data access against systems without permission is strictly prohibited.

## License & Commercial Use

- **Core Runtime & Built-in Plugins**: [`AGPL-3.0-only`](https://github.com/Saturn-Universe/Saturn/blob/main/LICENSE) — network deployments of modified versions must comply with AGPL-3.0 source disclosure obligations.
- **Plugin SDK (`@saturn-universe/plugin-sdk`)**: [`Apache-2.0`](https://github.com/Saturn-Universe/Saturn/blob/main/packages/plugin-sdk/LICENSE) — permissive license for independent plugins and custom Modes.
- **Attribution & Commercial Licensing**: Preserve copyright notices and [`NOTICE`](https://github.com/Saturn-Universe/Saturn/blob/main/NOTICE); closed-source embedding, OEM redistribution, or commercial SaaS exemptions require a commercial license (see [`COMMERCIAL_LICENSE.md`](https://github.com/Saturn-Universe/Saturn/blob/main/COMMERCIAL_LICENSE.md)).
- **Security Disclosures**: See [`SECURITY.md`](https://github.com/Saturn-Universe/Saturn/blob/main/SECURITY.md).
