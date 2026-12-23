# What is Saturn

**Every security framework can be a Mode.**

Saturn is a local multi-agent runtime for security and engineering workflows. Use the built-in `default@1` Mode for everyday development and remote team collaboration, or use the [Cordis](https://github.com/cordiverse/cordis) plugin system to package the prompts, tools, sandbox policies, and web boards for security analysis, CTF, or knowledge workflows into installable **Mode Bundle v1** packages.

## Layered Architecture

<SaturnDiagram
  name="saturn-architecture"
  alt="Saturn Runtime Layered Architecture"
  caption="Five-layer Saturn architecture: zero-I/O packages/core kernel with outer adapters for models, sandboxes, and SQLite"
/>

- **Single Host per Workspace (`apps/runtime-host`)**: One Runtime Host owns the workspace SQLite EventLog, artifact store, and Cordis root container. Both local CLI sessions and remote HTTP v1 gateway traffic flow through the shared protocol layer.
- **Isolated Mode Scopes**: Each active Mode mounts in its own Cordis scope. When the last session or worker releases a scope, Saturn cleanly disposes its plugins, hooks, and tools without disrupting other sessions.
- **Strict Package Boundaries**: `@saturn-universe/core` and `@saturn-universe/projections` remain deterministic and free of external runtime I/O, vendor SDKs live in `@saturn-universe/model`, and external plugins build against the `Apache-2.0`-licensed `@saturn-universe/plugin-sdk`.

## Core Concepts: Mode, Plugin, Skill, MCP

| Concept | Role | Best Used For |
| --- | --- | --- |
| **Skill** | Markdown instruction playbook (`SKILL.md`) | Reusable analysis steps, coding conventions, or checklists loaded on demand |
| **MCP** | External tool server (stdio / Streamable HTTP) | Connecting existing databases, documentation indexes, or APIs |
| **Plugin** | In-process Cordis extension running inside Host | Registering custom tools, permission hooks, completion guards, dynamic sandbox proxies, context providers, web boards, or offline sandbox jobs |
| **Mode** | Self-contained workflow packaging prompts, plugins, sandbox policies, team quotas, and boards | Delivering complete domain workflows such as `default@1`, `arena@1`, or `wiki-build@1` |

In short: pick a `--mode` for daily work, add **Skills / MCP** for quick capabilities, and build a **Mode** to package an end-to-end workflow.

## Next Steps

- [Architecture & Runtime Principles](/en/guide/architecture): inspect the Runtime, CLI, event-sourcing, and execution flowcharts.
- [3-Minute Quickstart](/en/guide/quickstart): install the CLI, run `/provider`, and complete your first task.
- [Modes & Container Sandboxes](/en/guide/modes-and-sandboxes): explore official Mode bundles and Docker / gVisor / Sysbox isolation.
- [Remote Team Collaboration](/en/guide/remote-collaboration): share a workspace safely with role-based access and auditing.
