# TUI 工作台与常用工作流

直接运行 `saturn` 即可进入终端工作台。TUI 采用增量历史排版与分级工具摘要，适合长会话与多智能体并行任务。

按 `Ctrl+O` 在时间线摘要和详情之间切换。用 `Ctrl+B` 显示或隐藏侧栏。窗口较窄时，收起侧栏能给代码和工具输出留出更多空间。

输入 `/theme` 切换深浅色。用 `/theme list` 打开列表，按 ↑↓ 预览，Enter 应用，Esc 恢复原配色。输入 `/theme --save` 保存选择。想给不同终端指定配色，参见[终端主题与配色](./themes)。启动前设置 `SATURN_REDUCED_MOTION=1` 可关闭首屏土星旋转等动画。

## 先审查，再决定是否修改

在开发预览版的内置 Default 中，可以先输入「只读检查测试配置，列出可能的失败原因和依据」。看完结论再输入「只修复第一项，运行相关测试，不安装依赖」。如果中途改变主意，直接补充「先停下修改，只解释原因」。已经写入的文件会保留。

遇到相同错误且没有新线索时，Default 会重新评估，随后停止重复尝试。未完成的待办不会单独触发新一轮执行。要确认实际运行过哪些检查，按 `Ctrl+O` 查看工具输出。需要强制限制写入时，请同时配置工具权限或沙箱。

<SaturnDiagram
  name="saturn-execution-flow"
  alt="Saturn 任务执行与人机协同流程图"
  caption="单次 Run 在模型轮次、权限审批、`ask_operator`、并行子代理团队与完成守卫之间的完整执行流"
/>

## 离开界面与回到任务 {#回到中断的任务}

输入 `/exit` 可以退出界面。输入框空闲且为空时，也可连续按两次 `Ctrl+C` 退出。默认情况下，工作区 Host 会继续执行已提交的任务。可在配置中调整 [Host 退出策略](../reference/configuration#host-exit)。跟踪任务时，`Ctrl+C` 只退出跟踪，`Esc` 优先关闭面板、处理选区或撤回待发输入。在本地 `dev` 版中，从子代理按 Esc 会先回到 main。在 main 中，当输入框为空且没有可撤回项时，按 Esc 后需确认才能停止整个 Run。可用 `/attach [runId]` 重新跟踪，或重新打开原来的会话。

存在暂停任务或未确认提交时，输入“继续”会恢复任务。正常结束的对话之后输入“继续”会作为普通提问发送给模型。遇到可能已生效的工具操作，界面会引导你先核对该操作。

工具结果待核对时，在暂停的会话运行 `/reconcile`，查看对应操作及可用证据，只确认能查实的结果。模型连接中断后，输入“继续”恢复任务。主动取消则会结束该任务。脚本里运行的 `saturn exec` 会一直跟踪自己的任务；中断该命令或达到 `--timeout-ms` 时，CLI 会请求取消这条任务。

用 `/resume` 打开会话选择器，也可在启动时用 `saturn --session <id>` 直接打开指定会话。在列表末尾选择“加载更早的会话”可继续翻页。等列表或下一页加载时，可以按 `Esc` 取消这次查询并关闭选择器。

某个已配置的 MCP 服务启动探测超时时，可通过 `/mcp status` 查看该服务状态，其余可用工具仍能使用。

## 补充当前任务或安排下一轮

以下操作适用于本地 TUI 的 `dev` 通道。运行 `npm install -g @saturn-universe/cli@dev` 安装。若当前工作区仍连接旧版 Host，等现有任务结束后再[检查并重启 Host](../reference/cli-and-slash#local-hosts)。

假设 Saturn 正在修复测试。输入「先检查失败的用例」，按 **Enter** 补充当前任务。输入「整理修复说明」，按 **Tab** 把它留给下一轮。命令面板打开时 Tab 仍用于补全。

- **编辑待发消息**　在空输入框按 ↑ 取回队首，或用 `/queue` 选择要编辑、移到队首或删除的消息。主会话终端观察到当前 Run 成功结束后，才会自动取下一条。分离后请用 `/queue` 检查剩余消息。
- **撤回补充**　看到撤回提示时按 Esc。已有草稿会保留，被撤回的文本可用 Ctrl+R 找回。主任务已经记录的消息无法撤回。若显示「送达未确认」，先查看会话再决定是否重发。
- **恢复大型工作区**　后台重建索引时可以打字，按 Enter 后消息暂存在当前终端，历史校验完成后才会提交。此时可按 Esc 取回。预览节选可能缺少最新消息，完整记录以恢复后的会话为准。

Host 按 Session 保存待发队列，最多 64 条、合计 256 KiB。请勿把密钥放入队列。草稿和输入历史只留在当前终端。

| 快捷键 | 操作 |
| --- | --- |
| Ctrl+P / Ctrl+R | 查找命令 / 搜索输入历史 |
| Ctrl+S / Ctrl+G | 暂存或交换草稿 / 用外部编辑器打开草稿 |
| Ctrl+F | 搜索已加载的执行记录，Enter 查看一条记录 |
| Ctrl+Z / Ctrl+O | 撤销输入编辑 / 切换时间线详情 |

### 在侧栏查看进展

点击智能体可直接查看它的时间线，Esc 返回 main。切换时，各自的输入草稿留在当前终端。用滚轮分别浏览智能体和变更文件，标题上的范围表示当前能看到哪些条目。点击 Board ↗ 打开看板。

空输入框按 → 进入侧栏。用 Tab 切换智能体和文件，↑ ↓ 选择，Home / End 跳到首尾，Enter 打开。点击分区标题或在列表内按 / 可展开筛选。Esc 先清除筛选，再退出列表。窄屏下按 Ctrl+B 临时展开侧栏。

`/search`、`/usage`、`/rewind` 和 `/diff` 在时间线区域打开，按 Esc 返回。用 `/usage` 对比各 Agent 的请求数、输入和输出。缓存命中已计入输入，缺少用量的请求另行标记。

### 从历史继续或恢复文件

`/fork` 从当前会话提取上下文，`/rewind` 允许先选一个历史位置。两者都把对话节选放入新会话的可编辑草稿，保留原会话和文件。发送前请核对节选。

用 `/diff` 查看 Git 改动，按 ← → 切换文件。未跟踪文件只列出名称。默认模式和 Coding 会在侧栏列出变更文件，其他 Mode 可在模式表中设置 `diff_sidebar = true`。启动前设置 `SATURN_DIFF_SIDEBAR=0` 或 `1` 可覆盖 Mode 的选择。关闭侧栏列表后，时间线仍显示编辑摘要，也可以手动打开 `/diff`。

需要恢复文件时，先在任务开始前运行 `/checkpoint`，任务结束后用 `/undo` 核对文件清单并确认。检查点只保存在当前终端，限已跟踪的普通文本文件，单个最多 1 MiB，合计最多 32 MiB。

**任务期间手动做的编辑也可能被覆盖。** 恢复会跳过任务结束后又有变化的文件，保留新增文件，不重建已删除文件，也不重置分支或暂存区。

## 在 TUI 中配置模型

用 `/provider` 打开配置向导。在发现模型、保存配置或重载期间，可以按 `Esc` 收起向导。已确认的保存会继续，失败时查看 TUI 的提示。若 Host 正在运行任务，按提示等待工作区空闲后再重载。新模型就绪后，当前会话才会切换。

## 使用斜杠命令面板

在空白输入框键入 `/` 打开命令面板，再输入命令名的前几个字符可缩小范围。用 `↑` 和 `↓` 移动高亮，按 `Tab` 将高亮的候选项填入输入框。需要传参时，补齐参数再按 `Enter`。按 `Esc` 可关闭面板并保留草稿。

在 Kitty 中使用相同的按键即可，方向键会移动高亮并保留输入框里的命令文字。

粘贴代码、表格或多行提示词时，草稿和提交内容会保留原始制表符及首尾空白。制表符在输入框里以空格宽度显示。终端高度很小时，界面会优先给输入框留出可编辑的一行，只显示放得下的状态信息。

## 高频斜杠命令

- **模型与推理控制**
  - `/provider`：打开 TUI 内交互式服务商配置向导，随时添加或更新模型服务；
  - `/model [profile|default] [--save]`：切换当前会话模型（加 `--save` 可写入 `~/.saturn/config.toml`）；
  - `/effort <level|off|default> [--save]`：调整当前模型的思考强度（加 `--save` 写入全局配置）；
  - `/effort worker <level|off|default> [--save]`：单独覆盖子代理的思考强度。
- **会话、模式与输入快捷键**
  - `/mode [name|name@version] [--save]`：查看可用 Mode 或在空闲会话中热切换 Mode；
  - `/permission [strict|default|full] [--save]`：调整当前会话工具审批策略（加 `--save` 写入全局配置）；
  - `/new [title]`：新建并切换到新会话；
  - `/resume [sessionId|runId]`：打开会话选择器，或通过 ID 打开会话、恢复暂停的任务；
  - `/compact` 可手动整理较早的对话并保留最近工作。可用 `--summary "需要保留的进度和约束"` 提供摘要。
  - `/export [path]`：将完整会话导出为 JSONL；
  - 输入框支持 `Shift+Enter` 与 `Ctrl+J` 换行，支持滚轮与边缘拖选复制。
- **实时干预与可观测性**
  - **运行中直接输入并按 `Enter`**（或使用 `/steer <消息>`）：向当前 Run 补充要求；
  - `/cancel`：在运行过程中可立即执行以取消当前任务；
  - `/respond <request-id> <text <回答>|choice <选项ID>|done|cancel>`：回应或取消 Agent 通过 `ask_operator` 发起的持久化人工请求；
  - `/btw <问题>`：零污染旁白提问，支持滚轮与 `Space` 分页、按 `c` 或 `Ctrl+Y` 复制回答；
  - 用 `/board` 查看 Mode 插件提供的主会话看板地址。查看子代理时也可通过侧栏或底栏访问同一个看板。
  - 用 `/usage` 查看上下文、压缩记录、Token 消耗、速率与费用估算。
  - `/update`：检查并升级 Saturn。

## 查看上下文与压缩历史

TUI 的 `CTX` 以模型的完整上下文窗口为分母。`/usage` 显示上次已完成请求的输入与输出用量，并单列有效输入上限和上次请求的输入估算。自动压缩根据下一次请求发送前的输入估算判断，触发线会受输出预留和安全余量影响。查看 `/usage` 可获知生效的触发线或禁用状态，以及最近一次成功压缩的时间、方式和替换条数。

长任务达到触发线后，Saturn 会先尝试裁剪较早的工具输出，仍需空间时再整理历史。模型摘要须覆盖待替换的连续历史。覆盖不全时，Saturn 可以保留已完成轮次的请求摘录和助手答复，只压缩能够安全缩短的部分。进行中的工作继续留在会话里。

直接输入 `/compact` 可使用当前 Run 手动整理历史。没有可安全压缩的内容时，界面会提示「暂无可压缩的历史，已保留最近对话」。上次压缩记录可通过 `/usage` 核对。查看 [自动压缩配置](/reference/configuration)。

## 多模态输入、人机协同与会话重连

- **工作区读图与 MCP 图像**：内置 `view_image` 工具可直接读取工作区内的 PNG / JPEG / WebP 图片（上限 `4 MiB`、单边 `4096px`），MCP 工具返回的图像也会直接进入多模态上下文。可通过 `saturn provider test --vision` 验证当前模型是否支持视觉输入。
- **持久化人工请求（`ask_operator`）**：当 Agent 需要澄清信息（`text`）、方案二选一（`choice`）或需人工在外部环境完成操作（`external`）时，会暂停当前 Turn 并释放 Worker 槽位。请求状态持久化在 SQLite 中，Host 重启后仍可恢复；在本地 TUI 或远程 `lead` 客户端执行 `/respond` 后，原 Agent 会从中断的 Turn 继续执行。
- **占用会话自动重连**：当另一个终端或后台 Run 正在占用同一会话时，重新附着终端会自动接管并持续跟踪当前运行状态，而无需强制中断重跑。

## 权限与审批策略

通过 `/permission [strict|default|full]` 或 `config.toml` 的 `[run_defaults].permission_mode` 调整工具审批级别：

| 级别 | 行为说明 |
| --- | --- |
| `strict` | 工作区内仅只读工具和只读插件自动放行；写入、命令执行、越界路径与插件写工具均需人工审批 |
| `default` | 工作区内常规读写/命令及白名单插件自动放行；越界路径与外部写工具需审批 |
| `full` | 全自动放行普通操作与已授权 MCP / 插件工具（仍保留安全硬防线） |

## 多智能体团队（`/team`）

Saturn 的主控可以根据任务自动或按需拆分子代理并行推进。通过 `/team` 或 CLI `saturn submit` 显式控制团队参数：

```text
/team --concurrency 4 --max-members 6 检查所有鉴权中间件和会话恢复逻辑
/team --preset audit-review 检查会话恢复逻辑
/team --file ./team.json 检查会话恢复逻辑
```

单独输入 `/team` 查看团队。启动任务时要写明任务正文。第二条例子需要先在 `config.toml` 中配置 `audit-review` 预设。

```toml
[team_presets.audit-review]
members = [{ id = "reviewer", parent = "main", task = "{{prompt}}" }]
```

第三条例子使用工作区中的 `team.json`，文件内容如下。

```json
{
  "members": [{ "id": "reviewer", "parent": "main", "task": "检查会话恢复逻辑" }]
}
```

Mode 可以在 `[modes."<ref>".team]` 中统一约束 `max_depth`、`default_concurrency`、`max_concurrency` 和 `max_active_depth1`，并与容器沙箱并发上限协同生效；同时支持在 `[modes."<ref>".worker]`、团队预设或 `spawn_team` 成员上单独指定 `provider_id` / `model_id` 以及独立的 `max_total_tokens` / `max_turns` 预算（准入时冻结并在 Host 重启后恢复）。

## Skills 与 MCP

### Agent Skills

Host 会按以下优先级自动发现 `<skill-name>/SKILL.md`（同名时先匹配者生效）：

1. 工作区 `.saturn/skills/` 与 `.agents/skills/`
2. 用户目录 `$SATURN_HOME/skills/` 与 `~/.agents/skills/`
3. 当前激活 Mode 包内的 `skills/` 目录
4. `config.toml` 中显式声明的 `[skills."name@1"]`

常用管理命令：

```bash
saturn skill list
saturn skill show <name>
saturn skill check [path]
saturn skill add github:owner/repo/path/to/skill --scope user
saturn skill remove <name>
```

在 TUI 内可以用 `/skill list`、`/skill toggle <name>` 快速开关技能。

### MCP 服务

支持全局配置（`~/.saturn/config.toml` 的 `[mcp_servers.<name>]`）和项目级 `.mcp.json`。出于安全考虑，**项目级 `.mcp.json` 默认不会自动连接**，须显式执行 `saturn mcp trust`（或 TUI 内 `/mcp trust`）放行：

```bash
saturn mcp add docs https://example.com/mcp
saturn mcp test docs                      # 测试 MCP 连通性与延迟
saturn mcp tools docs                     # 列出服务暴露的可用工具
saturn mcp auth docs --env-ref DOCS_TOKEN # 或留空参数以隐藏输入更新 HTTP MCP 凭据
saturn mcp trust                          # 信任当前工作区的 .mcp.json
saturn mcp list
```

## SQLite 存储与备份恢复

会话事件经压缩后写入工作区数据目录的 `runtime.sqlite`，工件存于同目录的 `artifacts/`。新工作区默认使用 `$SATURN_HOME/workspaces/<工作区路径的 SHA-256>/`，未设置 `SATURN_HOME` 时使用 `~/.saturn`。已有 `<workspace>/.saturn/runtime.sqlite` 的项目继续沿用该目录。

大型工作区可能在数据库旁生成查询缓存 `runtime.sqlite.query-cache`。缓存含有会话数据，应与数据库同样保护。备份时可以跳过它，关停 Host 后也可以删除它。缓存缺失、过期或损坏时，Saturn 会从归档重建，下次启动可能需要更长时间。

缓存文件最大约 192 MiB。Linux 上从缓存加载归档时，展开的查询表还可能占用最多约 768 MiB 临时磁盘空间，数据库连接关闭后释放。

Host 停机后也可以在当前项目运行 `saturn session list`，或者用 `saturn -C <workspace> session list` 指定项目。CLI 从已提交的 SQLite 快照读取最近 50 个会话。数据库锁定、损坏或快照不可用时会给出错误提示。

归档发行包提供备份与恢复命令，供迁移或归档工作区状态时使用。

```bash
saturn backup <WORKSPACE> <BACKUP_FILE>
saturn restore <WORKSPACE> <BACKUP_FILE>
```
