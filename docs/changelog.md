---
description: Saturn 的版本变更、升级方式和历史下载。
prev: false
next: false
---

# 更新日志

[安装与升级](./guide/quickstart) · [GitHub Releases](https://github.com/Saturn-Universe/Saturn/releases)

## v0.1.5-dev.12

2026-12-21 · 开发预览 · npm `dev` · [下载与发行说明](https://github.com/Saturn-Universe/Saturn/releases/tag/v0.1.5-dev.12) · [与 v0.1.5-dev.11 比较](https://github.com/Saturn-Universe/Saturn/compare/v0.1.5-dev.11...v0.1.5-dev.12)

升级前，等待当前任务完成，在原工作区运行 `saturn shutdown`。如果使用独立 Web，先运行 `saturn-web shutdown`。

```bash
npm install -g @saturn-universe/cli@0.1.5-dev.12
saturn --version
```

浏览器用户可单独安装 `npm install -g @saturn-universe/web@0.1.0-dev.2`。

### 连接模型并查看额度

- 在 `/provider` 搜索 GLM，按账号选择智谱或 Z.AI 的 Coding Plan 或按量服务。国内套餐也可以运行 `saturn provider add zhipu-coding`。[GLM 接入指南](https://github.com/Saturn-Universe/Saturn/blob/v0.1.5-dev.12/docs/glm.md)
- `/model` 显示当前订阅的剩余额度，`/model --info` 展示模型限制、来源和默认推理参数。支持智谱、Z.AI Coding Plan 和 OpenCode Go 的官方单密钥端点。额度暂时不可用时仍可切换模型。
- 自定义模型可从公开目录补全参数。使用 `--offline` 可完全离线添加。连接测试会采用实际推理能力，确认推理耗尽输出预算时最多增加一次请求。

### 多 Agent 运行与恢复

- 可以给同一服务配置多个密钥，或将兼容的服务显式组成[模型池](https://github.com/Saturn-Universe/Saturn/blob/v0.1.5-dev.12/docs/model-pools.md)。输出开始前遇到限流时，优先切换到健康成员。所有成员冷却时按最早恢复时间重试，仍受任务时限和尝试次数限制。
- 主 Agent 和 Worker 使用相同的[推理档位解析规则](https://github.com/Saturn-Universe/Saturn/blob/v0.1.5-dev.12/docs/reasoning.md)。部分输出中断时停止自动切换，避免重复执行。
- 上下文压缩优先尝试结构化摘要，必要时回退到文本。

## v0.1.5-dev.11

2026-12-17 · 开发预览 · npm `dev` · [下载与发行说明](https://github.com/Saturn-Universe/Saturn/releases/tag/v0.1.5-dev.11) · [与 v0.1.5-dev.10 比较](https://github.com/Saturn-Universe/Saturn/compare/v0.1.5-dev.10...v0.1.5-dev.11)

Saturn Web 首次以独立 npm 包发布。只用浏览器时，安装 Web 即可。只用终端时，继续安装 CLI，无需下载前端资源。

升级前，请等待运行中的任务完成，在原工作区运行 `saturn shutdown`。如果正在使用预览网关，请先运行 `saturn-web shutdown`。

### 在浏览器中使用 Saturn

```bash
npm install -g @saturn-universe/web@0.1.0-dev.1
saturn-web --open
```

在项目目录中启动后，浏览器会用一次性链接打开本地工作区。可以继续已有会话、查看执行轨迹和产物，或在设置中管理模型服务和已安装的 Mode。关闭浏览器或运行 `saturn-web shutdown` 不会中断 Host 上的任务。

### 在终端中使用 Saturn

```bash
npm install -g @saturn-universe/cli@0.1.5-dev.11
saturn --version
```

这两个包独立编号。把上面两个版本装到同一 npm 全局目录后，也可以运行 `saturn init --start-host` 和 `saturn web --open`。同一工作区的终端和浏览器共用 Host 和会话历史。

## v0.1.5-dev.10

2026-12-17 · 开发预览 · npm `dev` · [下载与发行说明](https://github.com/Saturn-Universe/Saturn/releases/tag/v0.1.5-dev.10) · [与 v0.1.5-dev.9 比较](https://github.com/Saturn-Universe/Saturn/compare/v0.1.5-dev.9...v0.1.5-dev.10)

```bash
npm install -g @saturn-universe/cli@0.1.5-dev.10
```

升级前，等旧工作区的任务完成，在该工作区运行 `saturn shutdown`。升级后再次启动 `saturn` 即可使用新版 Host。

### 切换模型时保持任务连续

在 `/provider` 保存本地配置后，新任务可以使用更新后的模型，无需重启 Host。正在运行的任务和它们随后创建的 Worker 继续使用任务开始时的模型配置、凭据和计价。若新配置无法加载，Host 会保留上一份可用配置，修正后可重试。工作区内的同名配置仍优先。

### 更容易分派任务和排查拒绝原因

新任务调用 `spawn_team` 时，Saturn 自动识别发起委派的代理，`reason` 可省略。子任务说明不再有固定字符上限，模型和任务预算仍然生效。遇到策略拒绝时，终端会显示经过脱敏的原因。

## v0.1.5-dev.9

2026-12-16 · 开发预览 · npm `dev` · [下载与发行说明](https://github.com/Saturn-Universe/Saturn/releases/tag/v0.1.5-dev.9) · [与 v0.1.5-dev.8 比较](https://github.com/Saturn-Universe/Saturn/compare/v0.1.5-dev.8...v0.1.5-dev.9) · [#255](https://github.com/Saturn-Universe/Saturn/pull/255)

```bash
npm install -g @saturn-universe/cli@0.1.5-dev.9
```

### 重新打开大型工作区

Saturn 可以分段读取大型旧版 SQLite 检查点，校验内容后再恢复会话。遇到无法直接读取的布局时，会从已提交的事件重放。无需手动转换数据库。很长的历史消息会在首次访问时加载，第一次打开这类消息可能稍慢。

### 多代理运行与重试

大型工作区只保存相对基础检查点的变化。小内存设备会分段编码这些变化，减少后台保存与多代理任务同时占用的内存。Host 重启后重试模型请求时，会保留原请求使用的背景上下文。

## v0.1.5-dev.8

2026-12-15 · 开发预览 · npm `dev` · [下载与发行说明](https://github.com/Saturn-Universe/Saturn/releases/tag/v0.1.5-dev.8) · [与 v0.1.5-dev.7 比较](https://github.com/Saturn-Universe/Saturn/compare/v0.1.5-dev.7...v0.1.5-dev.8) · [Default 2.0](https://github.com/Saturn-Universe/Saturn/issues/240)

```bash
npm install -g @saturn-universe/cli@0.1.5-dev.8
```

### 控制任务范围并核对结果

内置 Default 会按提问、审查、计划或明确修改的要求工作。普通回答结束后不再额外调用模型做完成审查，也不会因为待办未勾选就自动续跑。遇到相同失败且没有新证据时，第二次后重新评估，第三次后停止。已有 Run 保留原有策略。

`saturn exec --json` 的结果增加了可选字段 [`deliveryOutcome`](./reference/cli-and-slash)。例如，文件已修改但测试失败时，交付结果是 `partial`，Run 状态仍是 `failed`，退出码为 `4`。

### 并行工作与恢复历史

独立 Host Worker 可以在不同的会话成果子目录中并行执行命令。冲突写入仍会排队，工作目录划分不提供操作系统级隔离。恢复大型旧版 JSON 检查点时分批解压和解析，无需手动转换或保留额外缓存。

### 配置模型与团队

新增 OpenKodo、Command Code 和 OpenDesign 订阅预设。可以向本地主代理询问 Saturn 用法、可用 Mode 和当前并发配置。调整团队默认并发或上限前需要本地审批，保存后待任务结束并重启 Host 生效。

## v0.1.5-dev.7

2026-12-15 · 开发预览 · npm `dev` · [下载与发行说明](https://github.com/Saturn-Universe/Saturn/releases/tag/v0.1.5-dev.7) · [与 v0.1.5-dev.6 比较](https://github.com/Saturn-Universe/Saturn/compare/v0.1.5-dev.6...v0.1.5-dev.7) · [#239](https://github.com/Saturn-Universe/Saturn/pull/239)

```bash
npm install -g @saturn-universe/cli@0.1.5-dev.7
```

### 找回中断任务留下的文件

在主会话输入 `/artifacts` 查看已保存的成果。若文件未交付，等写入停止后，运行 `saturn artifacts inventory --session SESSION_ID --details` 查找保留的工作副本。用 `saturn artifacts recover COPY_ID --file reports/summary.md --to recovered` 将文件复制到新目录。原件已经丢失时，无法从摘要还原。

### 控制文件访问

输入 `/permissions` 检查执行位置和审批设置。可以按任务、会话或工作区授权修改单个文件，用 `saturn permissions list` 查看授权，用 `saturn permissions revoke GRANT_ID` 撤销后续访问。Windows 原生沙箱仍需手动启用，Git 和 Python 兼容性有限。Board 已提供运行时接口，外部 Mode 界面尚未接入。

### 旧工作区升级与回退

新回执采用按会话筛选的文件名，加快没有成果的会话查询。旧回执仍可读取。要让旧回执也受益，请先关闭工作区 Host，再运行 `saturn artifacts upgrade`。升级保留内容和 ID，中断后可以重试。降级前请关闭 Host，用新版 CLI 运行 `saturn artifacts upgrade --legacy`。

[查看恢复与授权命令](./reference/cli-and-slash)

## v0.1.5-dev.6

2026-12-15 · 开发预览 · npm `dev` · [下载与发行说明](https://github.com/Saturn-Universe/Saturn/releases/tag/v0.1.5-dev.6) · [与 v0.1.5-dev.5 比较](https://github.com/Saturn-Universe/Saturn/compare/v0.1.5-dev.5...v0.1.5-dev.6) · [#238](https://github.com/Saturn-Universe/Saturn/pull/238)

```bash
npm install -g @saturn-universe/cli@0.1.5-dev.6
```

### 任务结束后取回原件

- 通过 `saturn artifacts list` 查找已保存的文件，校验内容并导出到新目录。遇到取消或重启，未通过保存校验的工作副本会继续保留。
- Windows 和 Linux/WSL 可通过 `saturn sandbox doctor` 自检，按需试用[离线原生沙箱](./guide/modes-and-sandboxes)。原有 Mode 保留既有后端。原生沙箱内的修改需要导出才能取回。
- 容器内路径缺失和拒绝访问会给出不同提示。团队分配参数错误不会再被误报为权限问题。

[CTF Mode 历史会话修复](https://github.com/Saturn-Universe/ctf-mode/pull/5) 和 [Knowledge Wiki 空文档拦截](https://github.com/Saturn-Universe/knowledge-wiki/pull/6) 分别在各自仓库发布。需要单独更新这两个 Mode。

## v0.1.5-dev.5

2026-12-15 · 开发预览 · npm `dev` · [下载与发行说明](https://github.com/Saturn-Universe/Saturn/releases/tag/v0.1.5-dev.5) · [与 v0.1.5-dev.4 比较](https://github.com/Saturn-Universe/Saturn/compare/v0.1.5-dev.4...v0.1.5-dev.5) · [#213](https://github.com/Saturn-Universe/Saturn/pull/213) · [#227](https://github.com/Saturn-Universe/Saturn/pull/227) · [#228](https://github.com/Saturn-Universe/Saturn/pull/228) · [#229](https://github.com/Saturn-Universe/Saturn/pull/229)

使用 `npm install -g @saturn-universe/cli@0.1.5-dev.5` 安装此预览版。npm `latest` 保持在 `0.1.5-dev.1`。

### 在终端里管理知识库

- Mode 可以提供本地命令。安装支持这些命令的 Knowledge Wiki 后，在空闲的本地主会话里输入 `/wiki` 即可管理知识库。用 `/wiki status` 查看当前项目使用的库。
- 不同工作区可以通过交付 ID 传递文档。更新两端的 Mode 后，支持交付的导出工具可以把脱敏 Markdown 交给指定的 Wiki 插件。Wiki 按内容摘要去重，原有的本地导入方式仍可用。

### 运行稳定性

- Mode 可向同一 Run 内获准的成员共享只读数据集或已批准的私有服务。后加入的 Worker 仍需授权。资源不可用时，依赖它的任务会暂停，恢复前重新检查。
- 插件作者可以把耗时工具放在独立进程里运行。Host 限制消息大小和执行时间，在取消时回收进程。写入结果未知时，插件可凭持久化回执核对结果。
- CLI 仅在需要离线预览时加载存储模块，减少常规启动的等待和内存占用。

## v0.1.5-dev.4

2026-12-14 · 开发预览 · npm `dev` · [下载与发行说明](https://github.com/Saturn-Universe/Saturn/releases/tag/v0.1.5-dev.4) · [与 v0.1.5-dev.3 比较](https://github.com/Saturn-Universe/Saturn/compare/v0.1.5-dev.3..v0.1.5-dev.4) · [#208](https://github.com/Saturn-Universe/Saturn/pull/208) · [#211](https://github.com/Saturn-Universe/Saturn/pull/211)

使用 `npm install -g @saturn-universe/cli@0.1.5-dev.4` 安装此预览版。npm `latest` 保持在 `0.1.5-dev.1`。

### 终端交互

- 智能体和变更文件可以分别滚动、展开和筛选。点击智能体直接查看时间线，按 Esc 回到 main。各自的输入草稿保留在当前终端。空输入框请求停止整个 Run 时需要确认。
- `/search`、`/usage`、`/rewind` 和 `/diff` 在时间线区域打开。`/usage` 按 Agent 汇总请求数和 Token 用量。`/rewind` 确认后在新会话中准备对话节选，原会话和文件保持不变。
- 默认和 Coding 模式在侧栏显示 Git 变更。其他 Mode 可用 `diff_sidebar` 开启，时间线的编辑摘要和手动 `/diff` 仍然可用。移除 `/tasks`，待发消息由 `/queue` 管理。
- 修复部分终端按方向键时向斜杠命令输入框插入 `9A`、`9B` 的问题。感谢 [@sai-7i 的反馈](https://github.com/Saturn-Universe/Saturn/pull/167#issuecomment-7701333755)。

### Host 和模型输入

- 切换智能体时取消过期的导航请求，减少重复传给模型的上下文。连接恢复时显示新事件和待审批数量。

## v0.1.5-dev.3

2026-12-14 · 开发预览 · npm `dev` · [下载与发行说明](https://github.com/Saturn-Universe/Saturn/releases/tag/v0.1.5-dev.3) · [与 v0.1.5-dev.2 比较](https://github.com/Saturn-Universe/Saturn/compare/v0.1.5-dev.2..v0.1.5-dev.3) · [#205](https://github.com/Saturn-Universe/Saturn/pull/205)

使用 `npm install -g @saturn-universe/cli@0.1.5-dev.3` 安装此预览版。npm `latest` 保持在 `0.1.5-dev.1`。

### 终端交互

- 任务运行时，按 Enter 补充当前要求，按 Tab 将消息留给下一轮。用 `/queue` 取回、置顶或删除待发消息。Esc 优先撤回仍可取消的输入。已有草稿时，用 Ctrl+R 找回撤回的文本。
- Ctrl+P 查找命令，Ctrl+T 打开任务列表，Ctrl+F 搜索已加载的执行记录。用 `/fork` 或 `/rewind` 从对话节选准备新会话草稿。
- `/checkpoint` 和 `/undo` 支持在同一终端内预览并恢复已跟踪的文本文件。任务期间的手动编辑也可能被覆盖，确认前请核对清单。

### Host 管理与大型工作区

- `saturn hosts` 和 `/hosts` 跨工作区列出本地实例。`saturn hosts prune` 默认只预览，加 `--yes` 才请求空闲旧版退出。批量清理跳过无法报告终端连接的 Legacy 实例。
- CLI 帮助页根据终端宽度调整列数，状态与列表输出沿用 TUI 配色。
- 归档恢复按需解码历史记录，限制查询解码使用的缓冲区。索引重建期间可以先输入，Host 完成历史校验后才提交。

## v0.1.5-dev.2

2026-12-13 · 开发预览 · npm `dev` · [下载与发行说明](https://github.com/Saturn-Universe/Saturn/releases/tag/v0.1.5-dev.2) · [与 v0.1.5-dev.1 比较](https://github.com/Saturn-Universe/Saturn/compare/v0.1.5-dev.1..v0.1.5-dev.2)

本版只发布到 `dev` 通道。运行 `npm install -g @saturn-universe/cli@0.1.5-dev.2` 可以安装此版本。`latest` 仍为 `0.1.5-dev.1`。

### 大型工作区启动与恢复

- Host 复用已校验的归档查询缓存，按需读取历史记录。保存检查点时只处理有变化的记录，减少连续重启时的内存占用和等待时间。
- 连接期间显示等待时间。可用时先显示近期对话，允许提前输入任务。按 `Esc` 可撤回尚未提交的启动草稿。
- 已退出且完成清理的进程不再重复清理。缓存丢失或损坏时会从归档重建，首次打开仍需额外时间。导出的 SQLite 文件保留完整索引。

在包含 232,012 条归档事件的 WSL 测试副本上，六次缓存命中时，从启动 CLI 到本地模拟模型收到请求用了 2.32–2.49 秒，Host 峰值内存为 383–395 MiB。缓存损坏后首次启动约需 14.5 秒。实际耗时取决于硬件和工作区。 [#204](https://github.com/Saturn-Universe/Saturn/pull/204)

## v0.1.5-dev.1

2026-12-13 · 重大更新 · npm `latest` · [下载与发行说明](https://github.com/Saturn-Universe/Saturn/releases/tag/v0.1.5-dev.1) · [与 v0.1.4 比较](https://github.com/Saturn-Universe/Saturn/compare/v0.1.4..v0.1.5-dev.1)

本版保留 `-dev.1` 版本号，发布到 npm 的 `latest` 通道。旧版 CLI 可能不会提示这次升级。可运行 `npm install -g @saturn-universe/cli@latest`，再用 `saturn --version` 确认版本。

### 工具调用与长任务恢复

- `wiki_lint` 等工具的报告过大时，Saturn 会返回 `TOOL_RESULT_TOO_LARGE`，让代理可以缩小查询范围或改用其他方法。若首个内容块是文本，会保留最多 4,096 个字符供预览。完整超限报告不会写入历史，存储层仍保留 8 MiB 的单批上限。[#200](https://github.com/Saturn-Universe/Saturn/issues/200)
- 一轮内并行尝试多个路径，即使全部失败，也只计作一次失败决策。代理可以根据反馈调整策略。成功结果中的非零退出码不再单独触发无进展判定。跨轮持续失败仍会触发停止保护。[#201](https://github.com/Saturn-Universe/Saturn/issues/201)
- 工具返回循环引用或嵌套过深的数据时，执行器会隔离错误。超时后仍在执行的调用继续占用并发名额，只读调用异常后的重试会逐步延长等待时间。写入结果不确定时仍需核实，避免重复操作。[#202](https://github.com/Saturn-Universe/Saturn/issues/202) · [#203](https://github.com/Saturn-Universe/Saturn/issues/203)

### 终端与 Host

- Thinking 和正文有新内容时，终端会加快刷新。内容不变时逐步降低轮询频率。[#199](https://github.com/Saturn-Universe/Saturn/issues/199)
- 在 `~/.saturn/config.toml` 的 `[host]` 下设置 `exit_policy = "if_idle"`，最后一个本地 TUI 退出后，Host 会等所有任务结束再关停。等待期间重新连接会取消关停。默认值 `keep_alive` 保留后台运行，显式选择 `shutdown` 可能中断未完成的任务。[#198](https://github.com/Saturn-Universe/Saturn/issues/198)

## v0.1.4

2026-12-12 · 正式版 · [下载与发行说明](https://github.com/Saturn-Universe/Saturn/releases/tag/v0.1.4) · [与 v0.1.3 比较](https://github.com/Saturn-Universe/Saturn/compare/v0.1.3..v0.1.4)

### 终端与脚本

- 时间线、侧栏、用量显示和输入框支持明暗主题。用 `/theme list` 预览配色，`/theme --save` 保存当前终端的偏好。保存后切换 Mode 仍能读取刚才的选择。[终端主题](./guide/themes)
- 输入 `/mode` 并回车会显示当前 Mode 和可用列表，方向键仍可改选其他补全项。修复长草稿用反斜杠续行后光标不可见的问题，并减少多行编辑、历史翻页及窗口缩放时的重复工作。
- `exec` 和 `submit` 支持从 UTF-8 文件或管道读取任务。超出 Host 请求上限时，在创建会话前返回错误。Host 停机时，`saturn session list` 可从已提交的 SQLite 快照读取最近 50 个会话。[命令参考](./reference/cli-and-slash)

### 团队、会话与长任务

- 向等待子任务的父代理插话后，父代理处理完本轮输入仍会等待未到的报告。收齐后再汇总并交给上级，等待期间释放并发位置。主代理提前响应时也能继续接收后续报告。
- 动态组队后，JSONL 导出按每次运行保留主代理和独立规划代理的身份。成员详情累计所有轮次与步骤，首句预览在完整字符边界截断。
- 长任务优先缩短早期工具输出，再按完整轮次整理历史。共享上下文窗口为输入保留空间，避免自定义模型的输出上限接近窗口大小时首次请求失败。
- 改善 Host 重连、审批到期和沙箱资源排队。完成检查区分证据不足和外部阻断，分别报告 `COMPLETION_UNVERIFIED` 和 `COMPLETION_BLOCKED`。

### Mode 与分发

- `saturn mode check` 可在加载前指出插件与 Host 解析到的两份 Cordis，并提示如何隔离配置目录。[#195](https://github.com/Saturn-Universe/Saturn/issues/195)
- [Mode 教程](./developer/mode-quickstart) 分别说明手写插件、源码脚手架和 CLI 脚手架的工具与返回值。npm CLI 包含独立的安装和首次使用说明。[#196](https://github.com/Saturn-Universe/Saturn/issues/196) · [#197](https://github.com/Saturn-Universe/Saturn/issues/197)
- CLI、Runtime 和 Plugin SDK 版本为 `0.1.4`，Plugin API 仍为 `1`。升级前停止工作区 Host，备份数据库和工件，再用 Node.js 26 或更高版本执行 `npm install -g @saturn-universe/cli@0.1.4`。[备份与恢复](./guide/tui-and-workflow#sqlite-存储与备份恢复)

## v0.1.4-dev.10

2026-12-12 · npm 开发版通道 `dev`。[GitHub Release](https://github.com/Saturn-Universe/Saturn/releases/tag/v0.1.4-dev.10)

- 调整时间线、输入框、侧栏与用量显示，保留 `Ctrl+T` 和 `Ctrl+O` 切换详情的操作。首屏土星在可见时持续旋转，可用 `SATURN_REDUCED_MOTION=1` 关闭动画。
- `/theme` 支持切换明暗、键盘预览、导出与重载 TOML 主题。偏好可以全局保存，也可以按终端单独指定。
- 远程会话沿用本机偏好。用户可以分别设置真彩色与 ANSI 16 色配色，也可以开启自动跟随已安装 Mode 推荐的主题。
- CI 对仅涉及指定 TUI 文件的改动运行双平台 CLI 和 REPL 测试。全量验证时，源码测试分片与发布包检查并行执行。[PR #194](https://github.com/Saturn-Universe/Saturn/pull/194)

[终端主题与配色](./guide/themes) · [TUI 使用指南](./guide/tui-and-workflow) · [PR #193](https://github.com/Saturn-Universe/Saturn/pull/193)

## v0.1.4-dev.9

2026-12-12 · npm 开发版通道 `dev`。[GitHub Release](https://github.com/Saturn-Universe/Saturn/releases/tag/v0.1.4-dev.9)

- 粘贴和提交多行提示词时保留字面制表符和首尾空白。长草稿复用排版结果，窗口很矮时优先留出可编辑的输入行。[#183](https://github.com/Saturn-Universe/Saturn/issues/183) · [#184](https://github.com/Saturn-Universe/Saturn/issues/184) · [#189](https://github.com/Saturn-Universe/Saturn/issues/189)
- 分段读取大消息时复用已解码内容。普通会话和归档回放沿用相同的历史分页行为。[#185](https://github.com/Saturn-Universe/Saturn/issues/185)
- npm CLI 包声明 Node.js 26 或更高版本。带参数的子命令支持末尾的 `--help`，MCP 程序的参数照常传递。超过 Host 请求上限的任务会在创建会话之前被拒绝。[#186](https://github.com/Saturn-Universe/Saturn/issues/186) · [#187](https://github.com/Saturn-Universe/Saturn/issues/187) · [#188](https://github.com/Saturn-Universe/Saturn/issues/188)
- Unix socket 超出路径限制时，Host 可使用当前账户的短路径。若无法使用该目录，会提示设置更短的 `TMPDIR`。[#190](https://github.com/Saturn-Universe/Saturn/issues/190)
- Windows Host 直接加载系统 PowerShell 的常用模块，超时后等待子进程退出。新建远程凭据目录时直接设置当前账户为所有者，并限制为账户专用。

[TUI 使用指南](./guide/tui-and-workflow) · [CLI 命令参考](./reference/cli-and-slash) · [PR #191](https://github.com/Saturn-Universe/Saturn/pull/191)

## v0.1.4-dev.8

2026-12-11 · npm 开发版通道 `dev`。[GitHub Release](https://github.com/Saturn-Universe/Saturn/releases/tag/v0.1.4-dev.8)

- 修复长任务结束后退出被后台状态查询拖住的问题。单独按 `Esc` 只等待一次按键序列解析。冷启动时也可以退出，并停止本客户端发起的 Host 就绪等待。[#173](https://github.com/Saturn-Universe/Saturn/issues/173) · [#174](https://github.com/Saturn-Universe/Saturn/issues/174) · [#178](https://github.com/Saturn-Universe/Saturn/issues/178)
- `/provider` 在保存或重载期间可按 `Esc` 收起向导，已确认的配置保存继续执行。`/resume` 在选择器内加载会话和后续页面，支持取消查询。[#175](https://github.com/Saturn-Universe/Saturn/issues/175) · [#177](https://github.com/Saturn-Universe/Saturn/issues/177)
- `/run` 只读取任务 ID 和状态，避免长任务的完整详情超过 IPC 大小限制。[#176](https://github.com/Saturn-Universe/Saturn/issues/176)
- 终端宽度变化时优先重排可见的历史记录，分批更新其余内容，保留 Markdown 样式、滚动位置及框选复制。[#179](https://github.com/Saturn-Universe/Saturn/issues/179)

[TUI 使用指南](./guide/tui-and-workflow) · [PR #180](https://github.com/Saturn-Universe/Saturn/pull/180)

## v0.1.4-dev.7

2026-12-10 · npm 开发版通道 `dev`。[GitHub Release](https://github.com/Saturn-Universe/Saturn/releases/tag/v0.1.4-dev.7)

- 恢复 OpenAI Responses 的工具顺序和请求前缀，MCP 工具继续按发现顺序追加。工具名称排序只用于 `anthropic-messages` 路由的精简工具集，并在追加 MCP 工具前完成。[提示词缓存配置](./reference/configuration#prompt-caching)
- Anthropic 兼容端点可分别在非空系统提示词和最近一条用户消息或工具结果设置缓存点。此版本通过 npm 提供 dev.6 中引入的系统提示词缓存能力。
- Runtime、CLI 和 Plugin SDK 统一到 `0.1.4-dev.7`，Plugin API 版本为 `1`。

## v0.1.4-dev.6

2026-12-10 · GitHub 预发行。npm 发布验证发现工具顺序回归，此版本未发布到 npm。修复见 [v0.1.4-dev.7](#v0-1-4-dev-7)。[GitHub Release](https://github.com/Saturn-Universe/Saturn/releases/tag/v0.1.4-dev.6)

- 组装模型请求时按工具的请求名称稳定排序，避免同一批工具因插件注册顺序变化而打断可复用的请求前缀。[PR #170](https://github.com/Saturn-Universe/Saturn/pull/170)
- 使用 `anthropic-messages` 缓存模式的 Anthropic 兼容端点可单独缓存非空系统提示词。最近一条用户消息或工具结果也会继续获得缓存点。[提示词缓存配置](./reference/configuration#prompt-caching)
- Runtime、CLI 和 Plugin SDK 统一到 `0.1.4-dev.6`，Plugin API 版本为 `1`。

## v0.1.4-dev.5

2026-12-10 · npm 开发版通道 `dev`。[GitHub Release](https://github.com/Saturn-Universe/Saturn/releases/tag/v0.1.4-dev.5)

- 修复 Kitty 中用方向键浏览斜杠命令时，输入框出现 `/9A` 或 `/9B` 的问题。方向键只移动高亮，长按可继续移动，松开时不额外触发。[PR #167](https://github.com/Saturn-Universe/Saturn/pull/167)
- 保留 rxvt 等终端的旧式按键与括号粘贴行为，恢复 xterm 扩展按键的码点范围校验，并完整读取 Kitty 的纯文本和多码点文本事件。[PR #167](https://github.com/Saturn-Universe/Saturn/pull/167)

## v0.1.4-dev.4

2026-12-10 · npm 开发版通道 `dev`。[GitHub Release](https://github.com/Saturn-Universe/Saturn/releases/tag/v0.1.4-dev.4)

### 长会话、压缩与模型上下文

- 按历史轮次检查摘要是否覆盖待替换内容。覆盖不全时，可直接保留已完成轮次的请求摘录和助手答复，只替换能安全缩短的前缀。自动、后台和手动压缩都保留 Run 所属 Worker 的归属关系。[#152](https://github.com/Saturn-Universe/Saturn/issues/152) · [#163](https://github.com/Saturn-Universe/Saturn/issues/163)
- TUI 的 `CTX` 以模型完整窗口为分母。共享窗口的输出预留最多为 131,072 tokens，1,000,000 窗口、声明最大输出 384,000 的模型可用输入为 868,864 tokens（含 64 token 安全余量）。`/usage` 单列输入上限、输入估算、实际触发线和最近一次压缩。`/compact` 没有可压缩历史时给出明确提示。[#153](https://github.com/Saturn-Universe/Saturn/issues/153) · [#161](https://github.com/Saturn-Universe/Saturn/issues/161) · [#162](https://github.com/Saturn-Universe/Saturn/issues/162)
- Context Provider 可将短小的动态背景以 `placement: 'suffix'` 追加到支持的请求。相同段落文本按 ID 去重，已发送版本随历史重放，避免动态背景更新反复打断可复用的前缀。[#140](https://github.com/Saturn-Universe/Saturn/issues/140) · [PR #141](https://github.com/Saturn-Universe/Saturn/pull/141)

### CLI、Host 与项目数据

- 同一工作区并发冷启动时，后到的 CLI 等待并复用现有 Host。Host 停机后，`saturn session list` 从已提交的 SQLite 快照读取最近 50 个会话，与在线列表保持一致。锁定、损坏或不可读时给出错误信息。[#149](https://github.com/Saturn-Universe/Saturn/issues/149) · [#150](https://github.com/Saturn-Universe/Saturn/issues/150)
- `exec` 和 `submit` 支持 `--text-file`、`--stdin` 与显式的 `--config`。文件和标准输入使用 UTF-8，复用 Host 前会校验指定的配置路径。[#159](https://github.com/Saturn-Universe/Saturn/issues/159) · [#160](https://github.com/Saturn-Universe/Saturn/issues/160)
- 新容器沙箱优先将工作副本放在项目的 `.saturn/sandboxes/`。项目只读或容器引擎拒绝挂载时使用原数据目录内的工作目录。已有沙箱按记录恢复，支持 Windows CRLF 格式的 `.gitignore`。[#151](https://github.com/Saturn-Universe/Saturn/issues/151)

### TUI 与开发验证

- Provider 向导区分等待空闲和重载失败，在新模型就绪后切换会话。主会话看板可从侧栏、底栏或 `/board` 打开。改善终端链接折行、空闲重绘和慢终端下的退出行为。[#142](https://github.com/Saturn-Universe/Saturn/issues/142) · [#143](https://github.com/Saturn-Universe/Saturn/issues/143) · [#144](https://github.com/Saturn-Universe/Saturn/issues/144) · [#145](https://github.com/Saturn-Universe/Saturn/issues/145) · [PR #146](https://github.com/Saturn-Universe/Saturn/pull/146)
- 生成文件检查和实际调用 TypeScript 编译器的协议测试采用独立超时，减少 Windows 默认 `pnpm verify` 的超时误报。[#164](https://github.com/Saturn-Universe/Saturn/issues/164)

## v0.1.4-dev.3

2026-12-09 · npm 开发版通道 `dev`。[GitHub Release](https://github.com/Saturn-Universe/Saturn/releases/tag/v0.1.4-dev.3)

### 运行恢复与完成门禁

- 只读工具（含声明 `readOnlyHint` 的 MCP 工具）支持自动重试，写锁可在确认原进程退出后自动解除；普通审批到期后会向模型交回 `APPROVAL_EXPIRED` 错误并继续原轮次，完成守卫按退避重检并在耗尽时保留检查点。[#131](https://github.com/Saturn-Universe/Saturn/issues/131) · [PR #135](https://github.com/Saturn-Universe/Saturn/pull/135)
- 完成门禁基于确定性证据验收，证据缺失与明确阻断分别收口为 `COMPLETION_UNVERIFIED` / `COMPLETION_BLOCKED`（`saturn exec` 退出码 `4`）；流式干净 EOF、HTTP `408`/`499` 支持自动重试，紧急压缩裁剪尾部大工具输出后仍可按调用 ID 查询原文，SQLite 锁冲突与通道超时通过原请求身份重投恢复。[#132](https://github.com/Saturn-Universe/Saturn/issues/132) · [#133](https://github.com/Saturn-Universe/Saturn/issues/133) · [PR #130](https://github.com/Saturn-Universe/Saturn/pull/130)
- 容器沙箱支持席位排队、8 MiB 进程输出首尾保留、OOM 重建沿用 `/workspace` 与进程组退出确认；MCP 工具摘要排除 `serverInfo.version` 以减少无关缓存失效，自定义 Mode 子代理默认获得 100 次模型尝试上限与 15 分钟软收尾窗口。[#134](https://github.com/Saturn-Universe/Saturn/issues/134)

### TUI 视觉、交互与斜杠命令

- 适配浅色与深色终端配色，升级 Markdown 标题层级、代码块分割栏与纯文本框选复制、链接 URL 保留、表格分隔线及中窄屏状态摘要；输入框顶部优先保留权限与沙箱徽章并支持 `Shift+Enter` 换行。[#122](https://github.com/Saturn-Universe/Saturn/issues/122) · [PR #136](https://github.com/Saturn-Universe/Saturn/pull/136)
- `/btw` 与选择浮层支持鼠标滚轮与 `Space` 分页、按 `c`/`Ctrl+Y` 复制回答；`/cancel` 可在任务运行期间立即执行；自然语言「继续」仅在存在暂停/未确认工作时路由到 `/resume`；`/permission`、`/effort`、`/model`、`/mode` 默认仅当前会话生效，传入 `--save` 后持久化写入全局配置。[#123](https://github.com/Saturn-Universe/Saturn/issues/123)

### 安装引导、MCP / Skill CLI 与 Mode 开发闭环

- 一键安装脚本不再因缺少 Docker 而整体失败（支持 `--no-docker` / `-NoDocker` 与 `--registry` / `-Registry`）；Provider 向导自动识别标准环境变量并支持本机回环端点无密钥接入，修复短终端裁剪与凭据孤儿清理，TOML 解析失败给出行列定位。[#124](https://github.com/Saturn-Universe/Saturn/issues/124) · [#125](https://github.com/Saturn-Universe/Saturn/issues/125) · [PR #137](https://github.com/Saturn-Universe/Saturn/pull/137)
- 远程 CLI、网关与沙箱清理补齐 `-C`/`--json` 全局解析、审批理由展示、`--all --yes` 与运行中容器确认防护。[#126](https://github.com/Saturn-Universe/Saturn/issues/126) · [#128](https://github.com/Saturn-Universe/Saturn/issues/128)
- 新增 `saturn mcp test` / `saturn mcp tools`、`saturn skill show` / `saturn skill check`、`saturn mode create` / `saturn mode show`；MCP 支持 `--env-ref` / `--token-stdin` 与配置冲突告警，Skill `--force` 改为原子备份回滚替换，Mode 检查静态校验 `package.json` 预发布 SemVer 依赖并简化 `api.registerTool` 默认元数据。[#127](https://github.com/Saturn-Universe/Saturn/issues/127) · [#129](https://github.com/Saturn-Universe/Saturn/issues/129)

## v0.1.4-dev.2

2026-12-07 · npm 开发版通道 `dev`。[GitHub Release](https://github.com/Saturn-Universe/Saturn/releases/tag/v0.1.4-dev.2)

- 长任务接近模型输入上限时会先缩短较早的工具结果，必要时整理历史并继续。原工具结果仍可查询，重启后也能沿用整理后的会话。[Issue #116](https://github.com/Saturn-Universe/Saturn/issues/116)
- 推理模型生成摘要时会为推理和正文预留输出空间。摘要截断时会在同一时限内再尝试一次；如果仍未成功，`/compact` 会显示原因，保留原历史。[Issue #117](https://github.com/Saturn-Universe/Saturn/issues/117)

- `default@1` 的子代理每次任务默认可获得 100 轮模型回复。遇到限流时，重试按单次请求的策略处理。子代理撞到轮数上限时，主界面显示其名字和已用轮数。[Issue #103](https://github.com/Saturn-Universe/Saturn/issues/103)
- 跟踪本地任务时，Host 恢复过程中的短时连接超时会从原进度自动重试。Host 从长时间暂停中恢复后，会给 SQLite 工作线程时间返回已排队的结果。[Issue #96](https://github.com/Saturn-Universe/Saturn/issues/96)
- `saturn exec` 和 `saturn submit` 支持与交互界面相同的模式简写，例如 `--mode default`。

## v0.1.4-dev.1

2026-12-07 · npm 开发版通道 `dev`。[GitHub Release](https://github.com/Saturn-Universe/Saturn/releases/tag/v0.1.4-dev.1)

- 退出交互界面后，工作区任务继续执行。恢复界面区分模型断线和写入结果待核对，显示相应动作。
- 主 Agent 完成时，团队会等待仍在工作的子孙 Worker，再归档会话。之前在这一步可能将整条任务标记为失败。[Issue #111](https://github.com/Saturn-Universe/Saturn/issues/111)
- Provider 设置按当前工作区实际生效的模型配置验证。中文对话压缩采用与 Host 一致的文本估算，并检查摘要是否被截断。
- 导出会话时保留同名文件。容器文件读取支持跨页中文字符及大行号。沙箱产物交付失败会在任务完成前报告。

## v0.1.3

2026-12-07 · [GitHub Release](https://github.com/Saturn-Universe/Saturn/releases/tag/v0.1.3)

### 多代理协作

- 在 Mode 的 `team` 表设置 `async_workers = true` 和 `max_depth = 2`，父 Worker 就能派发子任务并继续当前轮次。需要结果时可用 `team_wait` 等待所选子 Worker 中的任意一个或全部，等待期间会让出执行槽。[Issue #97](https://github.com/Saturn-Universe/Saturn/issues/97)
- TUI 能区分正在工作的父 Worker 和等待子任务的父 Worker。重连时会恢复团队状态。[PR #99](https://github.com/Saturn-Universe/Saturn/pull/99)

### 模型请求与上下文

- 精简工具集固定常用工具的位置，MCP 工具按需发现。历史在上下文预算允许时继续追加，达到预算水位时再裁剪和压缩。
- 添加 Provider 时，Saturn 按实际端点、协议与模型匹配 models.dev 的缓存能力，常规配置无需填写缓存字段。目录信息不完整时，已知官方端点沿用内置默认值。网关已提供的隐式缓存由网关处理。实际命中取决于模型、端点和可复用的请求前缀。[Issue #98](https://github.com/Saturn-Universe/Saturn/issues/98) · [PR #102](https://github.com/Saturn-Universe/Saturn/pull/102)

### 历史存储与 Host 恢复

升级已有工作区前，请停止 Host 并备份运行数据库及其配套工件。降级时请从升级前的备份恢复，旧版 Host 无法打开已归档的数据库。[备份与恢复](https://github.com/Saturn-Universe/Saturn/blob/main/docs/remote-access.md#备份与恢复)

- 新工作区的运行历史和工件存放在 `$SATURN_HOME/workspaces/<workspace-path-sha256>/`。已有 `.saturn/runtime.sqlite` 的工作区沿用原目录。已结束的运行可在后台归档，归档发行包也提供 `saturn compact WORKSPACE` 和 `saturn export-sqlite WORKSPACE OUTPUT_DB`。[Issue #100](https://github.com/Saturn-Universe/Saturn/issues/100) · [PR #101](https://github.com/Saturn-Universe/Saturn/pull/101)
- Host 诊断日志补充了脱敏的 IPC 异常详情。本地 CLI 在 Host 恢复后可从保存的事件位置继续跟踪同一个 Run。[Issue #95](https://github.com/Saturn-Universe/Saturn/issues/95) · [Issue #96](https://github.com/Saturn-Universe/Saturn/issues/96)

### 工具与工作流

- `saturn exec` 支持托管的非交互式运行，Provider 可通过环境配置指定。Host Worker 按分配的工作目录执行，子 Worker 可继承父 Worker 的目录范围。[PR #94](https://github.com/Saturn-Universe/Saturn/pull/94)
- 已通过 npm 安装的用户可运行 `saturn update`，或在 TUI 中使用 `/update`。[PR #51](https://github.com/Saturn-Universe/Saturn/pull/51)

## v0.1.2

远程协作者可以在允许远程写入的 Mode 中提交任务、向子代理发言和纠偏。Lead 可以处理工具审批、取消或恢复 Run。管理员可管理成员访问范围、查看审计记录并备份工作区数据。[0.1.2 发布说明](https://github.com/Saturn-Universe/Saturn/releases/tag/v0.1.2)
