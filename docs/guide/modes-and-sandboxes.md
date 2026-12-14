# Mode 生态与容器沙箱

## 官方 Mode 与外部扩展包

Saturn 核心内置 `default@1` 用于通用开发；领域工作流以独立的 **Mode Bundle v1** 仓库分发：

- **[CTF Mode](https://github.com/Saturn-Universe/ctf-mode)**（`ctf@1`）：从核心迁出的安全竞赛扩展包，提供 3D 实时看板、按题归集记录与证据、CTFd / GZCTF / CTF Plus 平台联动以及与 `knowledge-wiki` 的自动脱敏沉淀闭环；使用 Docker 并为每个 worker 分配独立容器。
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

## 容器沙箱与隔离机制

当 Mode 配置了 `[modes."<ref>".sandbox]` 时，工具执行会进入宿主机托管的容器沙箱层。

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
saturn sandbox clean --all
```

在配置中可通过 `[modes."<ref>".sandbox.retention]` 控制保留策略（`always` / `on_success` / `ttl`）。
