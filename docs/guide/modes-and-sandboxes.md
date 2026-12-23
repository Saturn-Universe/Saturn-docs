# Mode 生态与容器沙箱

## 官方 Mode 与外部扩展包

Saturn 核心内置 `default@1` 用于通用开发；领域工作流以独立的 **Mode Bundle v1** 仓库分发：

- **[Arena Mode](https://github.com/Saturn-Universe/arena-mode)**（`arena@1`）：通用比赛与综合攻防扩展包，提供实时看板、按题归集记录与证据、内置 CTFd / GZCTF / CTF Plus 与可插拔一次性平台适配器（声明式 JSON / Contract v1 `.mjs`），以及与 `knowledge-wiki` 的自动脱敏沉淀闭环；使用 Docker 并为每个 worker 分配独立容器。
- **[Knowledge Wiki](https://github.com/Saturn-Universe/knowledge-wiki)**（`wiki-build@1` / `wiki-query@1` / `wiki-verify@1` / `wiki-dream@1`）：用原始资料构建本地知识库，支持双阶段审核与定期自整理，并能从查询结果追溯到原始来源。

### 让两个项目共用一个 Wiki

安装[支持本地命令的 Knowledge Wiki](https://github.com/Saturn-Universe/knowledge-wiki)。在本地 main 空闲时输入 `/wiki status` 查看当前库。如果第一个项目使用本地 Wiki，输入 `/wiki import research` 并确认复制，原库会保留。打开第二个项目，输入 `/wiki use research`。发布前，在两个项目里分别用 `/wiki status` 确认它们指向同一目录。

只想传一份文档时，可以把兼容导出工具返回的交付 ID 交给同一 Saturn 用户目录下的 Wiki Build。接收插件会校验内容，重复导入同一份文档会复用已有文件。交付 ID 有效期有限，请保留原件。

### 安装、校验与切换

```bash
# 从 Git 仓库安装（支持 --ref 指定分支或标签）
saturn mode install https://github.com/Saturn-Universe/knowledge-wiki

# 查看已安装 Mode 与本地离线校验
saturn mode list
saturn mode check

# 启动指定 Mode
saturn --mode wiki-build@1

# 按安装目录名卸载
saturn mode remove knowledge-wiki
```

在会话中可用 `/mode <名称>` 热切换（例如建库完成后切到 `/mode wiki-query@1`）。每个活跃 Mode 运行在独立的 Cordis Scope 中；切换到新 Mode 后，旧 Mode 独占工具的历史调用会在模型请求中自动投影为可读历史文本，同时完整保留在 SQLite 日志中。

## 离线原生沙箱（预览）

想让 Saturn 离线整理一份 CSV，可以先运行 `saturn sandbox doctor`。它会在临时目录里验证隔离是否可用，无需模型或 Docker。Windows x64 使用 AppContainer。Linux 和 WSL 2 需要支持 `--disable-userns` 的非 setuid Bubblewrap，并允许非特权用户命名空间。请分别在实际使用的环境里自检。如果自检失败，保留原有 Mode 或改用可用的容器后端。

在配置文件中添加以下设置，已有同名配置段时直接修改。选择一个测试目录，用新的 Host 打开。

```toml
[modes."default@1".sandbox]
backend = "native"
scope = "per_run_and_worker"
network = "none"
```

每个 Agent 在独立副本里工作，修改不会自动写回原项目。文件路径优先使用相对路径。Windows PowerShell 从 `Saturn:\` 启动，Linux 使用 `/workspace`。子代理不能扩大父级授权的目录范围。原生沙箱不隔离 Host 插件和 MCP 服务。请将敏感数据移出输入目录，预览期间使用可信测试项目。

已有 Mode 保留原配置。选择 `backend = "auto"` 时，镜像、容器挂载或容器网络等需求会选择 Docker，离线副本使用原生后端。选定的后端不可用时任务会停止，两种配置均禁止回退到 Host 执行。

## 取回任务成果

任务完成、失败或取消后，在原工作区查看保存清单。使用完整的成果 ID，导出到一个尚不存在的目录。

```bash
saturn artifacts list
saturn artifacts verify <id>
saturn artifacts export <id> --to recovered
```

原生副本收集新增和修改过的普通文件。默认情况下，使用 `ttl` 或 `on_success` 的可写容器收集文件变更及 `deliverables/` 的内容，其他可写容器收集 `deliverables/`。如果在沙箱配置段设置 `outputs = ["reports", "exports"]`，容器只收集这些顶层目录。原生模式会在文件变更之外额外收集声明目录。

Saturn 会回读保存的字节并校验 SHA-256。没有收到收据时，用 `saturn artifacts inventory` 定位工作副本。待确认的成果会阻止清理，包括 `sandbox clean --all`。手动取回文件前请等待相关进程停止。目录存在不代表历史文件仍在，删除记录、链接和空目录也不在交付范围内。重要原件请单独备份。

## 容器沙箱与隔离机制

Mode 需要容器镜像或容器网络时，可选用 Docker、gVisor 或 Sysbox。

<SaturnDiagram
  name="saturn-sandbox-network"
  alt="容器沙箱与 strict_proxy 严格出站隔离拓扑图"
  caption="Host 信任边界、per_run_and_worker 容器隔离、`strict_proxy` 隔离网桥与五种网络模式对比"
/>

### 支持的后端与作用域

- **后端（`backend`）**：`host`、`docker`、`gvisor`、`sysbox`
- **生命周期作用域（`scope`）**：`none` 或 `per_run_and_worker`（每个 Run 与每个 worker 独享独立容器）
- **回退策略（`fallback_policy`）**：默认 **`fail_closed`**——容器不可用时直接阻止执行，绝不静默回退到宿主机。仅当 Mode 显式设置 `allow_host_fallback` 或 CLI 传入 `--allow-unsafe-sandbox-fallback` 时才允许回退。

### 网络、挂载与资源配额

| 维度 | 可配置项与默认保障 |
| --- | --- |
| **网络策略** | `none`（完全断网）、`internal`（指定内部网络）、`proxy`（常规代理，支持 `extra_hosts` 映射宿主机网关）、`strict_proxy`（严格白名单出站：要求 Docker Engine 28+，工作容器仅接入无默认路由的隔离网桥，由 Saturn 托管代理容器按精确 `host:port` 白名单放行 HTTP/HTTPS CONNECT，代理退出则直连仍被阻断）、`bridge`（显式放行出网） |
| **动态代理与 CA 挂载** | 可信 Mode 插件可通过 `api.registerSandboxConfigProvider` 按 `run` 或 `session` 作用域动态注入代理端口、`/readonly/` CA 证书挂载与 `SSL_CERT_FILE` 等环境变量 |
| **工作区快照** | 自动跳过 `.saturn`、`.env` / `.env.*` 文件及符号链接；模型凭据始终保存在宿主机，不进入容器 |
| **只读挂载** | 通过 `readonly_mounts` 挂载外部只读资料，容器内路径必须规范化在 `/readonly/` 下 |
| **资源限额与 Worker 预算** | 沙箱支持 `cpus`、`memory_mb`、`pids_limit`、`disk_soft_limit_mb`、`tmpfs_size_mb` 与 `max_concurrent_containers`；Mode 还可通过 `[modes."<ref>".worker]` 为子代理单独指定模型路由与独立 `max_total_tokens` / `max_turns` 预算 |
| **重型安全场景** | 支持 `kvm = true`（`/dev/kvm` 自动探测挂载）、`cap_add = ["SYS_PTRACE"]` 与目标靶机容器 |
| **单 GPU 透传** | 设置 `sandbox.resources.gpu_device = 0`（Docker 后端），仅主容器获得该 NVIDIA GPU，启动前自动通过离线一次性容器校验 `nvidia-smi` |
| **离线确定性作业** | 插件可通过 `api.defineSandboxJob(...)` 在无网沙箱内运行固定二进制，并在退出后原子发布带 SHA-256 清单的持久化产物（不受沙箱 TTL 清理影响） |

### 沙箱工作副本

新容器沙箱通常把工作副本放在 `<workspace>/.saturn/sandboxes/work-<hash>/work`。SQLite、工件和沙箱元数据由 [工作区数据目录](/guide/tui-and-workflow#sqlite-存储与备份恢复) 管理。已有沙箱按原记录恢复工作副本。项目只读或容器引擎拒绝挂载项目路径时，Saturn 会改用原数据目录下的沙箱工作目录，并继续使用容器执行。

### 沙箱生命周期清理

```bash
saturn sandbox list
saturn sandbox clean --older-than 24
saturn sandbox clean --all --dry-run
```

在配置中可通过 `[modes."<ref>".sandbox.retention]` 控制保留策略（`always` / `on_success` / `ttl`）。
