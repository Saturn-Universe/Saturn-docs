---
description: Saturn 正式版本的变更、升级方式和历史下载。
prev: false
next: false
---

# 更新日志

[安装与升级](./guide/quickstart) · [GitHub Releases](https://github.com/Saturn-Universe/Saturn/releases)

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
