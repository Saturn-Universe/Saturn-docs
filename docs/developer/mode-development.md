# Mode 与 Plugin 开发指南

本指南介绍如何通过 `ModeDefinition` TOML、宿主机托管的容器沙箱执行层、Agent Skills 以及 `Apache-2.0` 许可的 `@saturn-universe/plugin-sdk` v1 设计、配置、扩展并测试自定义 **Mode**。

## 1. Mode 生命周期与加载机制

一个工作区由单个 Runtime Host 统一持有 SQLite 日志与工件存储：

1. **发现与覆盖顺序**：Host 先加载内置 `default@1`，再按目录名排序扫描 `$SATURN_HOME/modes/*/mode.toml`（默认 `~/.saturn/modes/*/mode.toml`），最后应用 `config.toml` 中的 `[modes."<ref>"]` 局部覆盖。同名 ref 以扫描顺序后者为准，配置覆盖会保留未声明的字段。
2. **选择器解析**：带版本的 `name@1` 精确匹配；短名（如 `code-audit`）自动选取最高版本号（纯数字版本按数值比较）。旧别名 `m4-c` 映射到 `default@1`。
3. **会话内切换与冻结**：在空闲会话中使用 `/mode <name|name@version>` 或发送 `session.mode.select`。当 Run 处于创建、运行、暂停或取消中时返回 `SESSION_BUSY`。每次被接受的 Run 都会在生命周期内冻结其 Mode 与插件贡献。
4. **隔离 Cordis 作用域**：每个活跃 Mode 挂载在独立的 Cordis Scope 中；最后一个引用该 Scope 的会话/子代理退出时自动卸载其插件、Hook 与工具。激活失败时自动回滚至原作用域。
5. **跨 Mode 历史工具投影**：切换 Mode 后，旧 Mode 中当前已不存在的工具调用会在构造模型请求时转为可读历史文本（包含工具名、最多 512 字节参数与 1024 字节结果），日志中仍完整保留原始事件。

一个 `ModeDefinition` 控制六层能力：`prompts`、`tools`、`plugins`、`sandbox`、`team` 与 `skills`。

## 2. Mode Bundle v1 规范与 `mode.toml`

一个扩展包可以在单个 `mode.toml` 中声明一个或多个 Mode ref，并把提示词、插件和 Skills 放在同级目录中：

```text
code-audit/
  mode.toml
  prompts/
    instructions.md
    core.md
    worker.md
  plugin/
    index.mjs
  skills/
    review/
      SKILL.md
```

```toml
[bundle]
schema_version = 1
name = "code-audit"
version = "1.0.0"
min_saturn_version = "0.1.2-dev.14"
license = "AGPL-3.0-only"
homepage = "https://example.com/code-audit"
description = "Static review and reporting"

[modes."code-audit@1"]
display_name = "Code Audit Mode"
description = "Read-focused static audit with isolated Docker verification"
# remote_write = false  # 外部 Mode 远程默认只读；显式 true 允许协作写入

[modes."code-audit@1".prompts]
instructions_file = "prompts/instructions.md"

[modes."code-audit@1".prompts.core]
mode = "append"
text_file = "prompts/core.md"

[[modes."code-audit@1".prompts.roles.worker]]
id = "review-worker"
priority = 30
required = true
text_file = "prompts/worker.md"

[modes."code-audit@1".tools]
workspace_tools = true
process_manager = true
builtin_agent_tools = true
permission_mode = "default"       # "strict" | "default" | "full"

[modes."code-audit@1".tools.roles.main]
denied_tools = ["write_file", "shell"]

[modes."code-audit@1".reasoning]
main_effort = "low"
worker_effort = "medium"

[modes."code-audit@1".plugins.audit_helper]
enabled = true
entry = "./plugin/index.mjs"
allowed_tools = ["audit_record_finding", "audit_list_findings"]
read_only_tools = ["audit_list_findings"]
auto_approve_tools = ["audit_record_finding"]

[modes."code-audit@1".sandbox]
backend = "docker"                # "host" | "docker" | "gvisor" | "sysbox"
scope = "per_run_and_worker"      # "none" | "per_run_and_worker"
image = "saturn-sandbox:latest"
network = "none"                  # "none" | "internal" | "proxy" | "strict_proxy" | "bridge"
fallback_policy = "fail_closed"   # "fail_closed" | "allow_host_fallback"

[[modes."code-audit@1".sandbox.readonly_mounts]]
host_path = "/opt/shared-rules"
container_path = "/readonly/rules"

[modes."code-audit@1".sandbox.resources]
# gpu_device = 0                  # 可选：Docker 主容器单 NVIDIA GPU 索引
cpus = 2
memory_mb = 2048
pids_limit = 256
disk_soft_limit_mb = 2048

[modes."code-audit@1".sandbox.retention]
mode = "ttl"                      # "always" | "on_success" | "ttl"
ttl_hours = 24
```

外置提示词文件（`instructions_file` / `text_file`）路径相对于 `mode.toml`，必须是包内 `.md` 普通文件且不超过 `16 KiB` 合法 UTF-8。

### 容器代理、CA 挂载与严格出站（`strict_proxy`）

- **常规代理（`network = "proxy"`）**：沙箱保留配置的 Docker 网络（默认 `bridge`），Saturn 自动按 `proxy_url` 注入大小写 HTTP/HTTPS 代理环境变量。在 Linux Docker 宿主机上访问宿主机代理时，可通过 `extra_hosts` 显式开启网关映射：

```toml
[modes."code-audit@1".sandbox]
backend = "docker"
scope = "per_run_and_worker"
network = "proxy"
proxy_url = "http://host.docker.internal:8888"

[modes."code-audit@1".sandbox.extra_hosts]
"host.docker.internal" = "host-gateway"
```

- **插件动态配置（`registerSandboxConfigProvider`）**：可信 Mode 插件可在 `setup(api)` 中按 `scope: 'run'`（按 Run 分配端口）或 `scope: 'session'`（同会话复用）动态返回 `proxyUrl`、`/readonly/` 下的 CA 证书挂载以及 `SSL_CERT_FILE` / `NODE_EXTRA_CA_CERTS` / `REQUESTS_CA_BUNDLE` 等环境变量。优先级为 `run` > `session` > 静态 Mode 配置。
- **严格白名单出站（`network = "strict_proxy"`）**：要求 Docker Engine 28+（支持隔离网关模式的内部网桥）且代理镜像内置 Python 3.11+。工作容器启动在无默认路由的隔离内部网桥上，仅 Saturn 托管代理容器同时连接出站网桥并按精确 `host:port` 白名单放行 HTTP/HTTPS CONNECT；即使代理退出，容器仍无法直连外网。

```toml
[modes."code-audit@1".sandbox]
backend = "docker"
scope = "per_run_and_worker"
network = "strict_proxy"

[modes."code-audit@1".sandbox.strict_proxy]
allowed_destinations = ["packages.example.com:443", "status.example.com:80"]
# image = "saturn-sandbox:latest"
```

### 运行时调优、Worker 路由与团队编排

Mode 还支持声明 `[modes."<ref>".limits]`、`[modes."<ref>".retry]`、`[modes."<ref>".compaction]`、`[modes."<ref>".worker]` 与 `[modes."<ref>".team]`：

```toml
[modes."code-audit@1".limits]
model_timeout_ms = 120000
stream_idle_timeout_ms = 30000
request_total_timeout_ms = 180000
shell_timeout_ms = 60000
max_parallel_tools = 4

[modes."code-audit@1".worker]
provider_id = "local"
model_id = "small"
max_total_tokens = 12000
max_turns = 2

[modes."code-audit@1".team]
max_depth = 1
default_concurrency = 2
max_concurrency = 4
max_active_depth1 = 4
worker_soft_checkpoint_ms = 900000
default_preset = "audit-review"
```

- `spawn_team` 与团队预设成员可指定独立 `modeRef`、`providerId` / `modelId` 以及独立 `limits`（`maxTotalTokens` / `maxTurns`，设为 `0` 表示解除单 Worker 限制，但仍受 Run 总上限约束）。Saturn 在准入时冻结 Worker 路由、Provider 绑定与预算，并在 Host 重启后恢复其已记录用量；子代理退出时自动释放 Cordis Scope 引用。
- 关键不变量：
  - `instructions` / `allowed_tools` / `denied_tools` 不可同时写在 Mode 顶层与嵌套表中；
  - `read_only_tools` 与 `auto_approve_tools` 必须是 `allowed_tools` 的子集；
  - 可执行插件只能由 `$SATURN_HOME/modes/`、`~/.saturn/config.toml` 或显式 `--config` 加载；
  - `readonly_mounts[].container_path` 必须规范化到 `/readonly/` 下。

## 3. `@saturn-universe/plugin-sdk` v1 API（Apache-2.0）

`packages/plugin-sdk/src/index.ts` 定义了稳定版本化的插件契约（支持闭源或开源独立分发）：

- 常量与辅助：`SATURN_PLUGIN_API_VERSION = 1`、`defineSaturnPlugin`、`defineCordisPlugin`、`validatePluginCompatibility`
- `SaturnPluginRegistrarV1` 核心接口：

| 成员 | 用途 |
| --- | --- |
| `pluginId` / `pluginVersion` / `workspaceRoot` / `logger` | 插件身份、绑定工作区根目录与结构化 Pino 日志器 |
| `registerTool(definition, handler, options?)` | 注册工具，支持 `scope`（`global` / `role` / `agentSession`），返回注销函数 |
| `registerModelProfile(profile)` | 贡献自定义 `ProviderProfile` |
| `registerContextProvider(provider, options?)` | 在上下文拼装阶段注入提示词或背景段落 |
| `registerHook(hook, options?)` | 注册 `RuntimeHooks`（如 `evaluateToolPermission` 单调收紧权限） |
| `defineSandboxJob(spec)` | 绑定镜像内固定可执行程序作为离线确定性沙箱作业 |
| `registerSandboxConfigProvider(provider)` | 按 `run` / `session` 作用域动态提供沙箱代理、`/readonly/` CA 挂载与环境变量 |
| `queryToolExecutions(query?)` | 在当前 Run 回调中分页查询已结算并脱敏的工具执行记录与产物引用（默认 20 条，最大 50 条） |
| `registerCompletionGuard(id, guard)` | 在 Run 正常结束前校验是否允许收尾（`allow` / `wait` / `continue`） |
| `bindCoordinatorWake(runId?)` | 捕获当前 Run 的主控唤醒句柄，外部状态变化时主动唤醒 Coordinator |
| `createBoardActionGrant(runId)` | 为支持远端写入的 Mode 签发 Run 级短期看板操作授权（`board.action`） |
| `onDispose(cleanup)` | 注册插件停用或 Host 关闭时的异步清理函数 |

### 工具权限、人工请求与完成守卫

- **工具权限与执行记录**：`evaluateToolPermission(request, permission)` 接收深度冻结的已校验工具参数以及 `agentSessionId`、`memberId`、`role` 上下文，可返回 `ask` 或 `deny` 单调收紧权限；通过 `await api.queryToolExecutions?.({ agentSessionId, limit })` 可按结算顺序分页审计当前 Run 脱敏后的工具调用记录。
- **持久化人工请求（`ask_operator`）**：支持 `text`、`choice`（带 `{ id, label }` 选项）与 `external`（人工在外部执行）三种类型，暂停调用方 Turn 并释放 Worker 槽位，重启后自动恢复。本地 TUI 与远程 `lead` 可通过 `/respond <request-id> text|choice|done|cancel` 或 `operator.respond` 回应并续跑原 Turn。
- **完成守卫（Completion Guards）**：`api.registerCompletionGuard(id, check)` 在 Run 即将正常结束时返回 `{ kind: 'allow' }`、`{ kind: 'wait', reason }` 或 `{ kind: 'continue', reason, input }`；配合在 Run 回调中捕获的 `api.bindCoordinatorWake()`，可在外部异步条件满足时唤醒主控继续推进。

## 4. 离线沙箱作业与持久化产物

受信任的插件可在 `setup(api)` 中绑定容器镜像内预置的可执行程序（需开启 `tools.process_manager`、主沙箱可写、`network = "none"` 且禁用 target services）：

```js
const report = api.defineSandboxJob({
  id: 'dataset-report',
  program: '/opt/report/bin/summarize',
  args: ['/readonly/dataset'],
  timeoutMs: 30 * 60 * 1000,
  outputs: [{ path: 'summary.json', maxBytes: 1_048_576 }],
});
```

- `report.start(context)` 启动作业并返回句柄（按相同幂等键重放可找回预留句柄）；
- `report.read(context, handle, offsets)` 增量读取 stdout/stderr，`report.stop(context, handle)` 取消运行；
- 进程成功退出后，`await report.publish(context, handle)` 原子发布声明产物至会话的 `plugins/<plugin>/jobs/<handle>/files/` 并返回带 SHA-256 与字节数的清单工件引用（不受沙箱 TTL 清理影响）。

## 5. 校验、安装与测试

```bash
saturn mode check ./modes/code-audit
saturn mode install ./modes/code-audit
saturn mode list --json
saturn mode check
```

从 Git 安装时仓库根目录必须包含 `mode.toml`，支持 `--ref <branch-or-tag>`、`--name <dir-name>` 与 `--force`。在 Saturn 主仓内可运行以下命令验证 Mode / Plugin 集成测试：

```bash
pnpm exec vitest run tests/single-host-mode.test.ts tests/external-plugins.test.ts packages/context/src/removed-tool-history.test.ts
```
