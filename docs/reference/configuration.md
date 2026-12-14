# `config.toml` 全量配置参考

执行 `/provider`、`saturn provider add` 或 `saturn config init` 后，用户级配置保存在 `~/.saturn/config.toml`（若设置了环境变量 `SATURN_HOME`，则位于 `$SATURN_HOME/config.toml`）。启动本地工作台、`exec`、`submit` 或 Host 时也可通过 `--config <path>` 指定独立配置文件。随时运行 `saturn config check` 校验语法、Schema 与不变量。

工作区配置优先决定同名 Provider、同名 profile 和工作区默认模型，其余 Provider 由用户配置补充。指定 `--config <文件>` 时，以该文件中的 Provider 列表为准。若有任务正在运行而暂缓重载，配置已保存，任务结束后可再次加载。

若要验证某个独立配置实际使用的模型，可执行 `saturn provider test <profile> --config <file>`。

把界面偏好单独写入 `$SATURN_HOME/tui.toml`（默认 `~/.saturn/tui.toml`），配色文件放在同级 `themes/` 目录。请勿将这些字段写进 `config.toml`。在客户端输入 `/theme reload` 应用修改。参见[按终端设置偏好](../guide/themes#preferences)。

::: tip 配置合并与信任规则
- **Mode 配置合并优先级**：内置 `default@1` → `$SATURN_HOME/modes/*/mode.toml`（按目录名排序）→ `~/.saturn/config.toml` 或 `--config` 中的 `[modes."<ref>"]` 局部覆写（未声明字段自动保留）。
- **可执行插件信任边界**：只有 `$SATURN_HOME/modes/`、`~/.saturn/config.toml` 与显式 `--config` 可启用可执行插件；工作区文件无法伪造插件信任。
- **预算无限值写法**：所有支持无限值的预算字段均可填 `0`、`"unlimited"` 或 `null`，运行时统一归一化为 `0`（不限）。
:::

---

## 1. 顶层字段（Root）

| 字段 | 类型 | 必填 | 默认值 / 约束 | 说明 |
| --- | --- | :---: | --- | --- |
| `version` | `1` | 是 | 固定 `1` | 配置文件 Schema 版本号 |
| `default_profile` | `string` | 有 Provider/Profile 时必填 | 格式 `<provider>/<model>` | 默认使用的模型 Profile，必须存在于已展开的 Provider/Profile 集合中 |
| `check_updates` | `boolean` | 否 | `true` | 设为 `false` 可关闭 CLI 启动时的静默更新提示 |
| `host` | `table` | 否 | `exit_policy = "keep_alive"` | [最后一个本地 TUI 退出时的行为](#host-exit) |
| `workspace_tools` | `boolean` | 否 | `true` | 是否默认启用内置工作区文件与搜索工具 |
| `task_profiles` | `Record<string, string>` | 否 | `{}` | 按任务类型映射到已存在的 Profile 名称（值必须匹配有效 Profile） |
| `trusted_mcp_workspaces` | `string[]` | 否 | `[]`（最多 256 项） | 已通过 `saturn mcp trust` 放行 `.mcp.json` 的工作区规范路径列表 |
| `providers` | `table` | 否* | — | 模型服务商声明（`providers` / `profiles` / `modes` 三者至少配置其一） |
| `profiles` | `table` | 否* | — | 显式底层 Profile 声明（高级用法，通常由 `providers` 自动展开） |
| `run_defaults` | `table` | 否 | — | 全局默认运行策略、推理档位、预算与超时参数 |
| `web_search` | `table` | 否 | — | Host 侧在线检索与网页抓取配置 |
| `mcp_servers` | `table` | 否 | 最多 16 个 | 全局 MCP（stdio / Streamable HTTP）服务定义 |
| `skills` | `table` | 否 | — | 显式注册的 Agent Skills（`[skills."name@1"]`） |
| `team_presets` | `table` | 否 | — | 可复用多智能体团队预设（`/team --preset <name>` 或 Mode `default_preset` 调用） |
| `modes` | `table` | 否* | — | 自定义 Mode 或对已安装 Mode Bundle 的局部覆写 |

### 本地 Host 退出策略 {#host-exit}

默认情况下，输入 `/exit` 后 Host 继续在后台运行。若希望工作区空闲后自动关闭 Host，可在 `config.toml` 中设置以下选项。

```toml
[host]
exit_policy = "if_idle"
```

- `keep_alive` 为默认值，Host 持续在后台运行。
- `if_idle` 在最后一个本地 TUI 退出后，等待运行中和已暂停的任务全部结束。等待期间重新连接会取消关停。
- `shutdown` 在最后一个本地 TUI 退出后立即请求关停，可能中断未完成的任务。

---

## 2. `[run_defaults]` 运行默认项与全局预算

### 策略与推理控制

| 字段 | 类型 | 可选值 / 约束 | 默认值 | 说明 |
| --- | --- | --- | --- | --- |
| `mode_ref` | `string` | `<name>` 或 `<name>@<ver>` | `"default@1"` | 默认启动的 Mode |
| `permission_mode` | `enum` | `"strict"` \| `"default"` \| `"full"` | `"default"` | 工具审批策略级别 |
| `policy_version` | `string` | 1..200 字符 | — | 自定义策略版本标识（可选） |
| `tool_set_version` | `string` | 1..200 字符 | — | 自定义工具集版本标识（可选） |
| `planner` | `enum` | `"off"` \| `"auto"` | `"off"` | 是否启用规划器角色 |
| `search` | `enum` | `"off"` \| `"selective"` | `"off"` | 是否启用内置检索子循环 |
| `reasoning_effort` | `string` | `off`/`none`/`minimal`/`low`/`medium`/`high`/`xhigh`/`max` | 按模型能力 | 主代理思考强度（目标模型支持推理时生效） |
| `worker_reasoning_effort` | `string` | 同上 | 继承主代理 | 单独设置子代理（Worker）思考强度 |
| `reasoning_summary` | `enum` | `"auto"` \| `"concise"` \| `"detailed"` | `"auto"` | Responses 协议推理摘要风格 |

### 预算与超时上限

| 字段 | 类型 | 硬上限（`hardLimits`） | 默认值 | 说明 |
| --- | --- | --- | --- | --- |
| `max_model_attempts` | `int \| "unlimited"` | `10000` | `0`（不限） | 单次 Run 最大模型请求次数 |
| `max_tool_calls` | `int \| "unlimited"` | `10000` | `0`（不限） | 单次 Run 最大工具调用总数 |
| `max_steps` | `int \| "unlimited"` | `20000` | `0`（不限） | 单次 Run 最大执行步数 |
| `max_total_tokens` | `int \| "unlimited"` | `10000000` | `0`（不限） | 单次 Run 总 Token 上限 |
| `max_turns` | `int \| "unlimited"` | `10000` | 不限 | 单次 Run 最大 Turn 数 |
| `subagent_max_model_attempts` | `int \| "unlimited"` | `10000` | `default@1` 为 `100`，其他模式未配置时为 `25` | 每个子代理单次 Turn 的模型回复轮数。429 等未得到回复的重试单独受重试策略限制。 |
| `wall_time_ms` | `int \| "unlimited"` | `86400000`（24h） | 不限 | 单次 Run 墙钟超时（毫秒） |
| `subagent_wall_time_ms` | `int \| "unlimited"` | `86400000`（24h） | `900000`（15m） | 单个子代理墙钟超时（毫秒） |
| `model_timeout_ms` | `int > 0` | `600000`（10m） | `300000` | 单次模型请求超时（毫秒） |
| `stream_idle_timeout_ms` | `int > 0` | `600000`（10m） | — | 流式输出空闲超时（毫秒）；`run_defaults` 亦接受别名 `model_idle_timeout_ms` |
| `request_total_timeout_ms` | `int > 0` | `600000`（10m） | — | 单次请求端到端总超时（毫秒）；`run_defaults` 亦接受别名 `model_total_timeout_ms` |
| `tool_timeout_ms` | `int > 0` | 插件上限 | `30000` | 默认工具调用超时（毫秒） |
| `shell_timeout_ms` | `int > 0` | Shell 上限 | `maxShellTimeoutMs` | Shell 命令默认超时（毫秒） |
| `max_parallel_tools` | `int > 0` | `64` | `4` | 单轮允许并行执行的最大工具数 |

---

## 3. `[providers.<id>]` 模型服务商与模型覆写

每个 `[providers.<id>]` 会为其中的每个模型自动展开为 `<id>/<model>` 格式的 Profile（例如 `openai/gpt-5`）。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | :---: | --- |
| `base_url` | `string (URL)` | 是 | API 基础地址（如 `https://api.openai.com/v1`） |
| `protocol` | `enum` | 否 | `"openai-responses"`（默认）\| `"openai-chat"` \| `"anthropic"` \| `"gemini"` |
| `credential_ref` | `string` | 是 | 凭据引用：`env:SATURN_...`（读取宿主机环境变量）或 `saturn provider add` 托管的密钥引用 |
| `models` | `string[]` 或 `table` | 是 | 模型 ID 非空数组，或内联模型配置表（`[providers.<id>.models."<model>"]`） |
| `connect_timeout_ms` | `int > 0` | 否 | HTTP 连接超时（毫秒） |
| `prompt_cache` | `boolean` | 否 | 显式启用或停用 Saturn 为 `anthropic` 和 `openai-chat` 添加的请求缓存标记 |
| `default_reasoning_effort` | `string` | 否 | 该服务商下所有模型的默认思考强度 |
| `revision` | `string` | 否 | 配置修订号（默认 `"1"`；使用 `codec_version = 2` 时不可为 `"1"`） |
| `codec_version` | `1 \| 2` | 否 | 请求编解码器版本（默认 `1`） |
| `model_overrides` | `table` | 否 | 按模型 ID 覆写能力/路由/定价；key 必须包含在 `models` 中 |

### 模型能力与定价覆写项（`model_overrides."<model>"` 或内联 `models."<model>"`）

| 字段 | 类型 | 说明 |
| --- | --- | --- |
| `protocol` / `base_url` | `enum` / `URL` | 为单个模型覆写传输协议或端点地址 |
| `connect_timeout_ms` | `int > 0` | 单模型连接超时（毫秒） |
| `prompt_cache` | `boolean` | 单模型缓存标记开关，优先于 Provider 的同名设置 |
| `context_window` | `int > 0` | 上下文窗口大小（tokens） |
| `max_output_tokens` | `int > 0` | 单次最大输出 Token 数 |
| `reasoning_model` | `boolean` | 声明是否为推理模型 |
| `reasoning_efforts` | `string[]` | 支持的思考强度档位列表（如 `["low", "medium", "high"]`） |
| `default_reasoning_effort` | `string` | 该模型默认思考强度 |
| `tools` / `parallel_tool_calls` | `boolean` | 是否支持工具调用 / 并行工具调用 |
| `streaming` / `structured_output` | `boolean` | 是否支持流式输出 / 结构化输出 |
| `images` | `boolean` | 是否支持多模态图像输入（供 `view_image` 与 MCP 图像使用） |
| `pricing.input_per_million` | `number >= 0` | 输入每百万 Token 价格（USD） |
| `pricing.cached_input_per_million` | `number >= 0` | 命中缓存输入每百万 Token 价格（可选） |
| `pricing.output_per_million` | `number >= 0` | 输出每百万 Token 价格（USD；提供 `pricing` 时须同时提供 input/output） |

### 模型请求的提示词缓存 {#prompt-caching}

对于发现为 `anthropic-messages` 的 Anthropic 兼容路由，Saturn 在非空系统提示词和最近一条用户消息或工具结果上分别添加 `ephemeral` 缓存点。端点可在后续请求中复用相同的前缀。使用精简工具集时，Saturn 按工具在请求中的名称排列初始工具定义，再按发现顺序将新发现的 MCP 工具追加到末尾。

通过 `saturn provider add` 发现的缓存模式只应用于匹配的端点和协议。配置了 `prompt_cache` 时，单模型设置优先，其次是 Provider 设置。`false` 会停用 Saturn 发送的缓存标记，`true` 会使用相应协议的显式标记（Anthropic 请求顶层的 `cache_control`，或 OpenAI Chat Completions 的 `prompt_cache_key`）。

在 TUI 执行 `/usage`，可通过 `Cache` 查看服务商回报的缓存读取 token 数及其占输入 token 的比例。实际命中取决于模型服务和请求前缀是否相同。

---

## 4. `[mcp_servers.<name>]` 全局 MCP 服务

最多声明 **16** 个全局服务，按 `transport` 区分字段：

| 字段 | 适用传输 | 类型 | 必填 | 说明 |
| --- | --- | --- | :---: | --- |
| `transport` | 全部 | `"stdio"` \| `"http"` | 是 | 传输方式（本地进程 stdio 或 Streamable HTTP） |
| `command` | `stdio` | `string` | 是 | 可执行命令路径或名称 |
| `args` | `stdio` | `string[]`（最多 64 项） | 否 | 启动参数数组 |
| `env` | `stdio` | `Record<string, string>` | 否 | 子进程环境变量映射 |
| `url` | `http` | `http(s)://...` | 是 | 服务端点 URL（支持 `${VAR}` / `${VAR:-default}` 环境变量插值） |
| `headers` | `http` | `Record<string, string>` | 否 | 自定义请求头（如 `Authorization = "Bearer ${MY_TOKEN}"`） |
| `tools` | 全部 | `string[]`（最多 128 项） | 否 | 允许暴露给 Agent 的工具白名单（省略则放行全部发现工具） |
| `read_only_tools` | 全部 | `string[]`（最多 128 项） | 否 | 标记为只读的工具子集（若同时声明 `tools`，必须是其子集） |
| `timeout_ms` | 全部 | `int`（`1..600000`） | 否 | 单次 MCP 工具调用超时（毫秒） |

---

## 5. `[web_search]` Host 侧在线检索与网页抓取

`web_search` 工具运行在 **Host 侧**（容器沙箱仍维持各自的隔离网络策略）；若对应 API Key 环境变量不存在，两个工具会自动隐藏。

| 字段 | 类型 | 必填 | 默认值 / 约束 | 说明 |
| --- | --- | :---: | --- | --- |
| `provider` | `enum` | 是 | `"tavily"` \| `"brave"` \| `"serper"` \| `"exa"` \| `"custom"` | 检索服务提供商 |
| `enabled` | `boolean` | 否 | `true` | 总开关 |
| `api_key_env` | `string` | 否 | `SATURN_<PROVIDER>_API_KEY` | 读取 API Key 的环境变量名（须合法标识符） |
| `base_url` | `http(s)://` | `custom` 必填 | 不允许含 user/pass/hash | 代理地址或 `custom` 完整 POST 端点 |
| `default_max_results` | `int` | 否 | `5`（范围 `1..10`） | 默认返回检索条数 |
| `timeout_ms` | `int` | 否 | `15000`（范围 `1..60000`） | 单次检索超时（毫秒） |
| `fetch_enabled` | `boolean` | 否 | `true` | 是否开启网页正文抓取工具 |
| `fetch_max_chars` | `int` | 否 | `16000`（范围 `1..40000`） | 单次抓取返回最大字符数 |
| `allow_fake_ip` | `boolean` | 否 | `true` | 允许 DNS 解析到 `198.18.0.0/15`（TUN Fake-IP 代理场景；字面私网 IP 仍禁止） |

---

## 6. `[skills."<name@version>"]` 与 `[team_presets.<name>]`

### `[skills."<name@version>"]`

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | :---: | --- |
| `path` | `string` | 是 | 相对工作区根目录的路径，文件名必须为 `SKILL.md`（单文件最大 `64 KiB`） |
| `resources` | `string[]` | 否 | 最多 16 个同目录下的相对附加资源文件（总快照上限 `256 KiB`） |

### `[team_presets.<name>]`

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | :---: | --- |
| `concurrency` | `int`（`1..16`） | 否 | 该预设默认并发度 |
| `members` | `array`（`1..15` 项） | 是 | 成员列表，每项支持：`id`、`parent`、`task`（支持 `{{prompt}}` 模板插值）、`sandbox_profile`（`default`\|`readonly`\|`build`）、`work_subpath`、`mode_ref`、`provider_id`、`model_id`、`max_total_tokens`、`max_turns` |

---

## 7. `[modes."<ref>"]` 全部子节说明

`<ref>` 须符合 `<name>@<version>` 格式（如 `"code-audit@1"`）。以下结构同时适用于 `config.toml` 覆写与 Mode Bundle v1 的 `mode.toml`（其中 `mode.toml` 的 `prompts` 额外支持 `instructions_file` / `text_file` 外置 Markdown 文件）。

### 7.1 基本元信息与远程门禁

| 字段 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `display_name` | `string` | — | TUI / 状态显示的友好名称 |
| `description` | `string` | — | Mode 功能描述 |
| `remote_write` | `boolean` | 内置 `true` / 外部 `false` | 是否允许远程网关成员及 `board.action` 对该 Mode 会话执行写操作 |

### 7.2 `[modes."<ref>".prompts]` 提示词层

| 字段 | 类型 | 说明 |
| --- | --- | --- |
| `instructions` | `string`（≤16 KiB） | Mode 核心指令文本（`mode.toml` 中可改用互斥的 `instructions_file`） |
| `core` | `{ mode: "append"\|"replace", text }` | 追加或替换系统核心提示词 |
| `execution_policy` | `{ mode: "append"\|"replace", text }` | 追加或替换执行策略提示词 |
| `roles.{main,planner,worker}[]` | `array`（各最多 32 项） | 角色专属提示词段，每项含 `id`、`priority`（`-1000..1000`）、`required`、`mode`（`append`\|`replace`）、`text`（或 `text_file`） |

### 7.3 `[modes."<ref>".tools]` 与 `[modes."<ref>".reasoning]`

| 字段 | 类型 | 说明 |
| --- | --- | --- |
| `tools.workspace_tools` | `boolean` | 启用/禁用内置工作区文件与搜索工具（含 `view_image`） |
| `tools.process_manager` | `boolean` | 启用/禁用托管进程与交互终端工具 |
| `tools.builtin_agent_tools` | `boolean` | 启用/禁用内置团队/规划/人工请求等 Agent 工具 |
| `tools.allowed_tools` / `denied_tools` | `string[]`（≤256） | Mode 全局工具白名单 / 黑名单（不可与顶层旧字段重复声明） |
| `tools.roles.{main,worker}.{allowed_tools,denied_tools}` | `string[]` | 角色级工具硬隔离（与全局白名单求交集，黑名单求并集） |
| `tools.permission_mode` | `"strict"` \| `"default"` \| `"full"` | 覆盖该 Mode 下的默认审批级别 |
| `reasoning.main_effort` / `worker_effort` | `enum` | `off` \| `none` \| `minimal` \| `low` \| `medium` \| `high` \| `xhigh` \| `max` |

### 7.4 `[modes."<ref>".plugins.<id>]` 插件绑定与授权

| 字段 | 类型 | 说明 |
| --- | --- | --- |
| `enabled` | `boolean` | 是否启用该插件 |
| `entry` | `string` | 插件入口 ESM 文件路径（相对 `mode.toml` 或可信配置目录） |
| `config` | `table` | 透传给插件 `setup(api)` 的非敏感 JSON 配置表 |
| `allowed_tools` | `string[]` | 允许该插件暴露的工具白名单（须显式声明才对 Agent 可见） |
| `read_only_tools` | `string[]` | 只读工具声明（必须是 `allowed_tools` 的子集） |
| `auto_approve_tools` | `string[]` | 免审批自动放行工具（必须是 `allowed_tools` 的子集） |

### 7.5 `[modes."<ref>".sandbox]` 容器沙箱与严格出站

| 字段 | 类型 | 可选值 / 约束 | 说明 |
| --- | --- | --- | --- |
| `backend` | `enum` | `"host"` \| `"docker"` \| `"gvisor"` \| `"sysbox"` | 沙箱后端类型 |
| `scope` | `enum` | `"none"` \| `"per_run_and_worker"` | 容器生命周期作用域（每 Run + 每 Worker 独享容器） |
| `image` | `string` | 如 `"saturn-sandbox:latest"` | 容器镜像名称 |
| `network` | `enum` | `"none"` \| `"internal"` \| `"proxy"` \| `"strict_proxy"` \| `"bridge"` | 容器网络模式 |
| `network_name` | `string` | ≤128 字符 | `network = "internal"` 时指定的 Docker 内部网络名 |
| `proxy_url` | `string` | URL | `network = "proxy"` 时注入容器的代理地址 |
| `env` | `Record<string, string>` | — | 注入容器的静态环境变量 |
| `extra_hosts` | `Record<string, string>` | 如 `"host.docker.internal" = "host-gateway"` | Docker `--add-host` 宿主机网关映射 |
| `strict_proxy.allowed_destinations` | `string[]`（1..128 项） | `host:port` | `network = "strict_proxy"` 允许放行的精确出站目标白名单 |
| `strict_proxy.image` | `string` | 须含 Python 3.11+ | 托管代理容器镜像（省略时复用 `sandbox.image`） |
| `cap_add` | `string[]`（≤32） | 大写 Linux Capability | 如 `["SYS_PTRACE"]` |
| `readonly_mounts` | `array`（≤32） | `{ host_path, container_path }` | 只读挂载；`container_path` 必须规范化在 `/readonly/` 下 |
| `kvm` | `boolean` | 默认 `false` | 自动探测并挂载 `/dev/kvm`（宿主机无 KVM 时平滑降级） |
| `tmpfs_size_mb` | `int`（`1..65536`） | MB | 容器 `/tmp` tmpfs 大小上限 |
| `resources.gpu_device` | `int >= 0` | NVIDIA 索引 | Docker 主容器单 GPU 透传（启动前离线验证 `nvidia-smi`） |
| `resources.cpus` | `number`（`0..128`） | 核数 | CPU 限额 |
| `resources.memory_mb` | `int`（`1..1048576`） | MB | 内存限额 |
| `resources.pids_limit` | `int`（`1..100000`） | 进程数 | PID 数量上限 |
| `resources.disk_soft_limit_mb` | `int`（`1..1048576`） | MB | 磁盘软限额 |
| `retention.mode` / `ttl_hours` | `enum` / `number` | `"always"` \| `"on_success"` \| `"ttl"`（`0..8760`h） | 容器保留与回收策略 |
| `fallback_policy` | `enum` | `"fail_closed"`（默认）\| `"allow_host_fallback"` | 容器不可用时默认阻止执行 |
| `allow_target_services` | `boolean` | 默认 `false` | 是否允许主代理启动独立靶机/服务容器 |
| `worker_allow_target_services` | `boolean` | 默认 `false` | 是否允许 Worker 启动目标服务容器 |
| `max_targets_per_run` | `int > 0` | — | 单次 Run 最大并发靶机容器数 |
| `max_concurrent_containers` | `int > 0` | — | 单次 Run 最大并发容器总数 |
| `allowed_target_capabilities` | `string[]`（≤16） | 大写 Capability | 允许授予靶机容器的 Linux Capabilities（如 `["SYS_CHROOT"]`） |

### 7.6 `[modes."<ref>".worker]`、`team`、`limits`、`retry` 与 `compaction`

- **`[modes."<ref>".worker]`**：`provider_id`、`model_id`、`max_total_tokens`（`0` = 不限）、`max_turns`（`0` = 不限），在准入时冻结并在 Host 重启后恢复。
- **`[modes."<ref>".team]`**：`max_depth`（`1` 或 `2`）、`default_concurrency`、`default_preset`、`max_concurrency`、`max_active_depth1`、`worker_soft_checkpoint_ms`（`0` 关闭提醒）、`async_coordinator`（布尔）、`coordinator_poll_interval_ms`（`>= 0`）。
- **`[modes."<ref>".limits]`**：与第 2 节预算/超时字段完全一致，优先级高于 `[run_defaults]`。
- **`[modes."<ref>".retry]`**：
  - `model_max_attempts_per_call`（默认 `3`）、`tool_max_attempts_per_call`（默认 `1`）
  - `base_delay_ms`（默认 `2000`）、`max_delay_ms`（默认 `5000`，须 `base_delay_ms <= max_delay_ms`）
  - `transport_base_delay_ms`（默认 `2000`）、`transport_max_delay_ms`（默认 `30000`）
- **`[modes."<ref>".compaction]`**：
  - `enabled`（布尔）、`threshold_ratio`（`(0, 1]`）、`max_headroom_tokens`（`>= 0`）、`headroom_ratio`（`[0, 1]`）、`min_recent_steps`（`>= 0`）、`tail_window_ratio`（`[0, 1]`）、`preflight_window_ratio`（`(0, 1]`）、`max_halvings`（`>= 0`）、`min_prefix_chars`（`>= 0`）、`summary_timeout_ms`（`> 0`）。

长任务同时受模型总窗口和单次请求可用输入额度约束。假设总窗口为 `W`、扣除输出预留和安全余量后的输入额度为 `I`，自动整理的阈值为 `min(floor(W × threshold_ratio), I − min(max_headroom_tokens, floor(I × headroom_ratio)))`。这三个配置项默认分别为 `0.78`、`65536`、`0.22`。共享窗口的输出预留最多为 131,072 tokens。例如模型总窗口为 1,000,000、声明最大输出为 384,000、安全余量为 64 时，实际预留输出为 131,072，可用输入为 868,864，按默认设置计算的自动压缩触发线为 780,000。达到触发线时会先尝试裁剪较早的工具结果，仍需空间时再整理历史。通过 `/usage` 可查看最近 Run 生效的触发线。

---

## 8. 生产级完整配置示例

```toml
version = 1
default_profile = "openai/gpt-5"
workspace_tools = true
check_updates = true

[run_defaults]
mode_ref = "default@1"
permission_mode = "default"
planner = "off"
search = "off"
reasoning_effort = "high"
worker_reasoning_effort = "medium"
reasoning_summary = "concise"
max_model_attempts = 0
max_tool_calls = 0
max_steps = 0
max_total_tokens = 0
# subagent_max_model_attempts = 100  # 可覆盖所选模式的默认值
subagent_wall_time_ms = 900000
model_timeout_ms = 120000
max_parallel_tools = 4

[providers.openai]
base_url = "https://api.openai.com/v1"
protocol = "openai-responses"
credential_ref = "env:SATURN_OPENAI_API_KEY"
models = ["gpt-5", "gpt-5-mini"]

[providers.openai.model_overrides."gpt-5"]
context_window = 272000
max_output_tokens = 32768
reasoning_model = true
reasoning_efforts = ["low", "medium", "high"]
images = true

[mcp_servers.docs]
transport = "http"
url = "https://api.example.com/mcp"
headers = { Authorization = "Bearer ${DOCS_MCP_TOKEN}" }
read_only_tools = ["search_docs"]
timeout_ms = 15000

[web_search]
provider = "tavily"
enabled = true
api_key_env = "SATURN_TAVILY_API_KEY"
default_max_results = 5
timeout_ms = 15000
fetch_enabled = true
fetch_max_chars = 16000
allow_fake_ip = true

# 严格白名单出站 + Worker 独立模型路由与预算示例
[modes."code-audit@1"]
display_name = "Code Audit Mode"
remote_write = false

[modes."code-audit@1".worker]
provider_id = "openai"
model_id = "gpt-5-mini"
max_total_tokens = 120000
max_turns = 20

[modes."code-audit@1".sandbox]
backend = "docker"
scope = "per_run_and_worker"
image = "saturn-sandbox:latest"
network = "strict_proxy"
fallback_policy = "fail_closed"

[modes."code-audit@1".sandbox.strict_proxy]
allowed_destinations = ["registry.npmjs.org:443", "api.github.com:443"]

[modes."code-audit@1".sandbox.resources]
cpus = 2
memory_mb = 4096
pids_limit = 256
disk_soft_limit_mb = 4096

[modes."code-audit@1".sandbox.retention]
mode = "ttl"
ttl_hours = 24
```

完整最新模板亦可查阅主仓 [`config.example.toml`](https://github.com/Saturn-Universe/Saturn/blob/main/config.example.toml)。
