# Mode Bundle v1 与 Plugin 开发指南

本指南介绍如何通过 **Mode Bundle v1**（`mode.toml`）、宿主机托管的容器沙箱执行层、Agent Skills 以及 `Apache-2.0` 许可的 `@saturn-universe/plugin-sdk` v1 设计、实现、校验并分发自定义 **Mode**。

<SaturnDiagram
  name="saturn-mode-bundle-lifecycle"
  alt="Mode Bundle v1 目录结构、加载优先级与 AI 辅助开发闭环"
  caption="Mode Bundle v1 扩展包结构、三层配置合并优先级与 AI 辅助开发验证闭环"
/>

::: tip 想直接让 AI 帮你写 Mode？
如果你希望用 Saturn 自身（`default@1`）或其他 AI 编程助手快速生成整套 Mode Bundle，请参阅实战指南：[用 AI 实现自定义 Mode](/developer/ai-mode-development)。
:::

## 1. Mode 生命周期与加载机制

一个工作区由单个 Runtime Host 统一持有 SQLite 日志与工件存储：

1. **发现与覆盖顺序**：Host 先加载内置 `default@1`，再按目录名排序扫描 `$SATURN_HOME/modes/*/mode.toml`（默认 `~/.saturn/modes/*/mode.toml`），最后应用 `config.toml` 中的 `[modes."<ref>"]` 局部覆盖。同名 ref 以扫描顺序后者为准，配置覆盖会保留未声明的字段。
2. **选择器解析**：带版本的 `name@1` 精确匹配；短名（如 `code-audit`）自动选取最高版本号（纯数字版本按数值比较）。旧别名 `m4-c` 映射到 `default@1`。
3. **会话内切换与冻结**：在空闲会话中使用 `/mode <name|name@version>` 或发送 `session.mode.select`。当 Run 处于创建、运行、暂停或取消中时返回 `SESSION_BUSY`。每次被接受的 Run 都会在生命周期内冻结其 Mode 与插件贡献。
4. **隔离 Cordis 作用域**：每个活跃 Mode 挂载在独立的 Cordis Scope 中；最后一个引用该 Scope 的会话/子代理退出时自动卸载其插件、Hook 与工具。激活失败时自动回滚至原作用域。
5. **跨 Mode 历史工具投影**：切换 Mode 后，旧 Mode 中当前已不存在的工具调用会在构造模型请求时转为可读历史文本（包含工具名、最多 512 字节参数与 1024 字节结果），日志中仍完整保留原始事件。

一个 `ModeDefinition` 控制六层能力：`prompts`、`tools`、`plugins`、`sandbox`、`team` 与 `skills`。

## 2. Mode Bundle v1 规范与 `mode.toml`

一个 **Mode Bundle v1** 是自包含的目录或 Git 仓库，根目录必须包含 `mode.toml`，可同时声明一个或多个 Mode ref，并把提示词、插件、Skills 与单元测试打包在一起：

### `[bundle]` 清单字段规范

| 字段 | 类型 | 必填 | 校验规则 | 说明 |
| --- | --- | :---: | --- | --- |
| `schema_version` | `1` | 建议显式声明 | 固定字面量 `1` | Mode Bundle 清单规范版本 |
| `name` | `string` | 建议 | `/^[a-z0-9][a-z0-9._-]{0,63}$/` | 扩展包标识名 |
| `version` | `string` | 建议 | 严格 SemVer（如 `1.0.0`） | 扩展包自身版本 |
| `min_saturn_version` | `string` | 建议 | 严格 SemVer（含 prerelease 比较） | 最低兼容 Saturn 版本；低于此版本时加载报错提示升级 |
| `license` | `string` | 否 | SPDX 标识 | 如 `Apache-2.0`、`MIT`、`AGPL-3.0-only` |
| `homepage` | `string` | 否 | URL | 项目主页或仓库地址 |
| `description` | `string` | 否 | 文本 | 扩展包简介 |

### 外置提示词文件约束

`mode.toml` 中除内联 `instructions` / `text` 外，还支持 `instructions_file` 与 `text_file` 引用包内 Markdown 文件（二者互斥），加载时执行以下安全校验：
- 路径必须相对于 `mode.toml` 所在目录，不可为绝对路径、不可包含 `..` 或 `:` / `\0`；
- 扩展名必须为 `.md`，且必须为包内真实普通文件（`nlink === 1`，拒绝符号链接逃逸）；
- 单文件上限 **`16 KiB`** 合法 UTF-8。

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

### 随 Mode 分发终端主题

在包根目录创建 `themes/harbor.toml`，在同一包的 `mode.toml` 中加入下面的表。将 `notes@1` 换成实际的 Mode ref。

```toml
[modes."notes@1".tui]
theme = "harbor"
```

运行 `saturn mode check ./notes` 检查推荐主题。安装后用户可以用 `/theme notes@1/harbor` 选择它。只有用户在客户端 `tui.toml` 中设置 `follow_mode_theme = true` 才会自动跟随。参见[随 Mode 分发主题](../guide/themes#mode-themes)。

## 3. `@saturn-universe/plugin-sdk` v1 API（Apache-2.0）

`packages/plugin-sdk/src/index.ts` 定义了稳定版本化的插件契约（支持闭源或开源独立分发）：

- `SATURN_PLUGIN_API_VERSION` 为 `1`。`SATURN_PLUGIN_SDK_VERSION` 是当前安装的 SDK 包版本。`defineSaturnPlugin` 和 `defineCordisPlugin<Config, Context>` 用于声明插件。`validatePluginCompatibility` 对 `dependencies` 和 `peerDependencies` 启用 SemVer 预发布兼容匹配，并跳过 `devDependencies`。
- `SaturnPluginRegistrarV1` 核心接口：

| 成员 | 用途 |
| --- | --- |
| `pluginId` / `pluginVersion` / `workspaceRoot` / `logger` | 插件身份、绑定工作区根目录与结构化 Pino 日志器 |
| `registerTool(definition, handler, options?)` | 注册工具（`source`/`version`/`supportsIdempotencyKey`/`supportsReconcile` 可省略并由宿主填充），支持 `scope`（`global` / `role` / `agentSession`），返回注销函数 |
| `registerModelProfile(profile)` | 贡献自定义 `ProviderProfile` |
| `registerContextProvider(provider, options?)` | 在上下文拼装阶段注入提示词或背景段落 |
| `registerHook(hook, options?)` | 注册 `RuntimeHooks`（如 `evaluateToolPermission` 单调收紧权限） |
| `defineSandboxJob(spec)` | 绑定镜像内固定可执行程序作为离线确定性沙箱作业 |
| `registerSandboxConfigProvider(provider)` | 按 `run` / `session` 作用域动态提供沙箱代理、`/readonly/` CA 挂载与环境变量 |
| `resolveSessionPaths(sessionId)` | 解析归属于当前插件的工作区隔离会话目录（`sessionDir` / `assetsDir` / `pluginDataDir`） |
| `resolveWorkspaceAssignment(context)` | 获取调用方在团队调度中的角色（`main` / `worker`）与分配的 `workSubpath` |
| `syncWorkspaceSubpaths(context, subpaths)` | 将宿主机工作区新写入的子路径镜像同步到活跃主沙箱中 |
| `onWorkerLifecycle(listener)` | 订阅宿主团队调度器发出的 Worker 沙箱生命周期事件（`started` / `completed`） |
| `registerSecret(value)` / `redactValue(value)` | 注册待脱敏凭据并对结构化日志/导出值进行脱敏 |
| `reportStatus(status)` | 向宿主上报非敏感插件状态（例如 `boardUrl`），供 `/board` 与侧栏展示 |
| `queryToolExecutions(query?)` | 在当前 Run 回调中分页查询已结算并脱敏的工具执行记录与产物引用（默认 20 条，最大 50 条） |
| `registerCompletionGuard(id, guard)` | 在 Run 正常结束前校验是否允许收尾（`allow` / `wait` / `continue`） |
| `bindCoordinatorWake(runId?)` | 捕获当前 Run 的主控唤醒句柄，外部状态变化时主动唤醒 Coordinator |
| `createBoardActionGrant(runId)` | 为支持远端写入的 Mode 签发 Run 级短期看板操作授权（`board.action`） |
| `onDispose(cleanup)` | 注册插件停用或 Host 关闭时的异步清理函数 |

### 在上下文中追加动态背景

从 `@saturn-universe/plugin-sdk` 导入 `BackgroundSection` 来构建 Context Provider 返回的 `background` 段落。稳定资料可省略 `placement`，默认放在前缀。短小、频繁变化的背景可设置 `placement: 'suffix'`。在常规模型请求中，工具集 `11` 或 `mcp-compact-v2-*` 支持把后缀段落追加到当前对话输入之后，包括续接已冻结的前缀时。

同一个 Run 内保持段落 `id` 稳定。段落文本和该 ID 在当前历史批次上次发送的内容一致时，Saturn 会跳过重复投递。已送达的旧版本会随历史重放，因此适合传入简短的增量。其他工具集和侧请求按原有前缀或冻结上下文规则处理。

### 工具权限、人工请求与完成守卫

- **工具权限与执行记录**：`evaluateToolPermission(request, permission)` 接收深度冻结的已校验工具参数以及 `agentSessionId`、`memberId`、`role` 上下文，可返回 `ask` 或 `deny` 单调收紧权限；通过 `await api.queryToolExecutions?.({ agentSessionId, limit })` 可按结算顺序分页审计当前 Run 脱敏后的工具调用记录。
- **持久化人工请求（`ask_operator`）**：支持 `text`、`choice`（带 `{ id, label }` 选项）与 `external`（人工在外部执行）三种类型，暂停调用方 Turn 并释放 Worker 槽位，重启后自动恢复。本地 TUI 与远程 `lead` 可通过 `/respond <request-id> text|choice|done|cancel` 或 `operator.respond` 回应并续跑原 Turn。
- **完成守卫（Completion Guards）**：`api.registerCompletionGuard(id, check)` 在 Run 即将正常结束时返回 `{ kind: 'allow' }`、`{ kind: 'wait', reason }` 或 `{ kind: 'continue', reason, input }`；配合在 Run 回调中捕获的 `api.bindCoordinatorWake()`，可在外部异步条件满足时唤醒主控继续推进。

### 根据需求选择插件接口

| 需求 | 接口 | 使用边界 |
| --- | --- | --- |
| 添加本地命令 | `[[commands]]` 和 `setupCommands` | 本地 main 空闲时可用。模型和远程客户端无法调用。 |
| 共享已批准的资源 | `registerRunResource` | 对每个成员单独授权，包括后加入的 Worker。重启后重新检查可用性。 |
| 运行耗时工具 | `defineIsolatedTool` 和 `registerTool` | 子进程拥有当前用户的系统权限。限制文件或网络访问仍需沙箱。 |
| 交付文档 | `defineArtifactExchange` | 指定一个接收插件和带版本的内容类型。模型只需传递 ID，正文保存在交付目录。 |

使用前检查 SDK 是否提供相应接口。必需资源不可用时应停止相关操作。涉及写入时，用 `executionKey` 保存持久化回执，恢复时据此核对结果。Host 无法凭中断状态判断写入是否成功。

资源生命周期、取消处理和消息大小限制见 [Mode SDK 示例](https://github.com/Saturn-Universe/Saturn/blob/main/docs/mode-development.md)。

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
- 带声明产物的作业在启动前会记录待交付项；Host 在任务完成前核验产物，重启后也会尝试从原离线作业目录继续交付。无法确认交付时会报告 `JOB_EXPORT_FAILED`，采用 `on_success` 保留策略时可从原目录找回文件。

## 5. 完整可运行 Mode Bundle v1 示例（`dep-audit@1`）

下面是一个开箱可用的 **依赖安全审计 Mode** 示例，展示如何组合 `mode.toml`、外置提示词、Cordis 插件（带自定义工具 + 完成守卫）、Skill 与单元测试。

### 目录结构

```text
dep-audit/
├── mode.toml
├── prompts/
│   ├── instructions.md
│   └── worker.md
├── plugin/
│   └── index.mjs
├── skills/
│   └── cve-triage/
│       └── SKILL.md
└── test/
    └── dep-audit.test.mjs
```

### `mode.toml`

```toml
[bundle]
schema_version = 1
name = "dep-audit"
version = "0.1.0"
min_saturn_version = "0.1.3-dev.13"
license = "Apache-2.0"
description = "Read-only dependency security audit with structured finding ledger"

[modes."dep-audit@1"]
display_name = "Dependency Security Audit"
description = "Inspect lockfiles and package manifests, record verified risks before completing"
remote_write = false

[modes."dep-audit@1".prompts]
instructions_file = "prompts/instructions.md"

[[modes."dep-audit@1".prompts.roles.worker]]
id = "dep-audit-worker"
priority = 20
required = true
text_file = "prompts/worker.md"

[modes."dep-audit@1".tools]
workspace_tools = true
process_manager = false
builtin_agent_tools = true
permission_mode = "strict"
denied_tools = ["write_file", "edit_file", "apply_patch", "shell"]

[modes."dep-audit@1".reasoning]
main_effort = "medium"
worker_effort = "high"

[modes."dep-audit@1".plugins.dep_audit]
enabled = true
entry = "./plugin/index.mjs"
allowed_tools = ["dep_record_finding", "dep_list_findings"]
read_only_tools = ["dep_list_findings"]
auto_approve_tools = ["dep_record_finding"]

[modes."dep-audit@1".sandbox]
backend = "host"
scope = "none"
fallback_policy = "fail_closed"
```

### `prompts/instructions.md` 与 `prompts/worker.md`

```markdown
<!-- prompts/instructions.md -->
你是依赖安全审计主控。按以下纪律推进：
1. 识别工作区中的所有依赖清单（package.json、pnpm-lock.yaml、requirements.txt、Cargo.toml 等）；
2. 对发现的风险逐条调用 `dep_record_finding` 落盘，必须给出精确文件路径、依赖包名与版本证据；
3. 若确认无高危风险，仍须记录一条 `severity: "info"` 的审计结论后方可结束。
```

```markdown
<!-- prompts/worker.md -->
你负责审计主控分配的单个子目录或锁文件。只报告可复核的真实依赖风险，禁止修改任何代码。
```

### `plugin/index.mjs`（带工具 + `registerCompletionGuard`）

```js
export default {
  id: 'dep_audit',
  version: '0.1.0',
  kind: 'saturn-registrar',
  apiVersion: 1,
  sdkVersion: '0.1.3-dev.13',
  async setup(api) {
    const findings = [];

    api.registerTool(
      {
        name: 'dep_record_finding',
        version: '1',
        source: { kind: 'plugin', sourceId: 'dep_audit' },
        description: 'Record a verified dependency audit finding or summary conclusion.',
        effects: 'write',
        inputSchema: {
          type: 'object',
          properties: {
            pkg: { type: 'string', minLength: 1 },
            severity: { type: 'string', enum: ['critical', 'high', 'medium', 'low', 'info'] },
            evidence: { type: 'string', minLength: 1 },
          },
          required: ['pkg', 'severity', 'evidence'],
          additionalProperties: false,
        },
        supportsIdempotencyKey: true,
        supportsReconcile: false,
        concurrency: 'serial',
        timeoutMs: 2000,
      },
      {
        async invoke(input) {
          findings.push({ ...input, recordedAt: new Date().toISOString() });
          return {
            effect: 'applied',
            outcome: {
              status: 'success',
              content: [{ type: 'text', text: `Recorded #${findings.length}: ${input.pkg} (${input.severity})` }],
            },
          };
        },
      },
      { scope: { kind: 'global' } },
    );

    api.registerTool(
      {
        name: 'dep_list_findings',
        version: '1',
        source: { kind: 'plugin', sourceId: 'dep_audit' },
        description: 'List all dependency audit findings recorded in this run.',
        effects: 'read',
        inputSchema: { type: 'object', additionalProperties: false },
        supportsIdempotencyKey: true,
        supportsReconcile: false,
        concurrency: 'parallel',
        timeoutMs: 2000,
      },
      {
        async invoke() {
          return {
            effect: 'none',
            outcome: {
              status: 'success',
              content: [{ type: 'text', text: JSON.stringify(findings, null, 2) }],
            },
          };
        },
      },
      { scope: { kind: 'global' } },
    );

    // 完成守卫：未记录任何结论前不允许 Run 直接收尾
    api.registerCompletionGuard?.('require-audit-conclusion', async () => {
      if (findings.length > 0) return { kind: 'allow' };
      return {
        kind: 'continue',
        reason: 'No audit finding or conclusion recorded yet.',
        input: '请至少调用一次 dep_record_finding 记录审计结论（若无漏洞请记录 severity="info"）后再结束。',
      };
    });
  },
};
```

### `skills/cve-triage/SKILL.md`

```markdown
---
name: cve-triage
description: Checklist for triaging dependency advisories and lockfile pins
---
检查传递依赖是否实际在运行路径中被调用，优先标注可直接触发的远程代码执行、原型污染与凭据泄露风险。
```

### `test/dep-audit.test.mjs`

```js
import assert from 'node:assert/strict';
import test from 'node:test';
import plugin from '../plugin/index.mjs';

test('dep_audit records findings and unlocks completion guard', async () => {
  const tools = new Map();
  let guard;
  await plugin.setup({
    registerTool(def, handler) { tools.set(def.name, handler); },
    registerCompletionGuard(_id, fn) { guard = fn; },
  });

  assert.equal((await guard()).kind, 'continue');
  const res = await tools.get('dep_record_finding').invoke({
    pkg: 'lodash@4.17.15',
    severity: 'high',
    evidence: 'package-lock.json line 412',
  });
  assert.equal(res.outcome.status, 'success');
  assert.equal((await guard()).kind, 'allow');
});
```

---

## 6. 校验、安装与测试

```bash
saturn mode create code-audit
saturn mode check ./code-audit
saturn mode install ./code-audit
saturn mode list --json
saturn mode show code-audit --json
saturn mode check
```

可通过 `saturn mode create <name>` 快速生成包含 `mode.toml`、提示词、插件入口、Skill 与 `package.json` 的骨架目录；安装支持本地目录、`github:owner/repo[/subpath]` 简写及 Git URL（根目录须包含 `mode.toml`，支持 `--ref`、`--name`、`--force` 与 `--json`）；`saturn mode check` 会同时校验 `package.json` 的 SDK/Cordis 版本范围及 `strict_proxy` 等沙箱约束。在 Saturn 主仓内可运行以下命令验证 Mode / Plugin 集成测试：

```bash
pnpm exec vitest run tests/single-host-mode.test.ts tests/external-plugins.test.ts packages/context/src/removed-tool-history.test.ts
```
