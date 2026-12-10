# 架构与运行原理

本页从 **Runtime 分层架构**、**CLI 与远程网关架构**、**事件溯源与 Cordis Scope 原理** 以及 **任务执行流程图** 四个视角，系统拆解 Saturn 的工程设计。

---

## 1. Saturn Runtime 分层与依赖架构

Saturn 遵循严格的 **Clean Architecture / 依赖倒置边界**：
- **`packages/core`** 是零外部 I/O 的纯确定性领域内核（只包含契约、事件 Schema、Mode/Team/Budget 类型），**绝不依赖** SQLite、Docker 或任何 LLM SDK；
- 只有外层适配器（`packages/model`、`packages/tools`、`packages/storage`）分别与外部模型 API、容器/MCP、SQLite 存储交互；
- 每个工作区由单个 **`apps/runtime-host`** 持有 Cordis 根容器，并将每个活跃 Mode 隔离在独立的 Cordis Scope 中。

<SaturnDiagram
  name="saturn-architecture"
  alt="Saturn Runtime 分层与依赖架构图"
  caption="Saturn Runtime 五层架构：客户端接入层、传输与信任边界、Cordis Runtime Host、领域包与纯内核、外部基础设施适配器"
/>

---

## 2. Saturn CLI 与远程网关交互架构

`apps/cli` 同时承担本地 TUI 工作台与远程协作客户端职责，并在冷启动与多账户安全上做了关键拆分：
- **会话快照**。TUI 的 `/resume` 可以用只读快照快速呈现最近会话。Host 停机时，`saturn session list` 可在读取工作区数据目录中已提交的 SQLite 快照后直接返回。
- **占用会话自动重连**：若目标会话已有正在执行的 Run，新接入的终端会自动附着并续接实时流，而非报错退出；
- **双低权限 OS 账户隔离**：生产部署下，`saturn serve`（Gateway 账户）与 `saturn host`（Host 账户）完全分离，仅通过校验 UID/GID 或 Windows SID 的专用管道通信，模型凭据永远留在 Host 侧。

<SaturnDiagram
  name="saturn-cli-architecture"
  alt="Saturn CLI 与远程网关交互架构图"
  caption="本地 TUI、只读冷恢复路径、Unix Socket / Named Pipe IPC 与双账户隔离 HTTP v1 远程网关架构"
/>

---

## 3. 事件溯源与 Cordis Scope 运行原理

Saturn 将所有智能体状态演进建模为**可重放的追加式事件流**：

1. **准入与冻结（Admission & Freeze）**：校验幂等 `commandId`，在 Run 启动瞬间冻结当前 Mode 定义、提示词、工具白名单、Skills 快照以及 Worker 独立模型路由与预算，确保长任务不受中途配置变动污染；
2. **引用计数 Cordis Scope**：每个会话或跨 Mode 派发的 Worker 持有目标 Mode 的 Scope 引用，最后一个引用退出时自动安全卸载插件、Hook 与工具；切换 Mode 后，旧 Mode 独占工具的历史记录会被投影为可读文本以保持模型上下文连贯；
3. **Append-Only SQLite EventLog + CAS**：运行事件经压缩后写入 WAL 日志，大图/大工具输出与离线作业产物按 SHA-256 存入内容寻址存储（CAS），并定期生成原生 BLOB Checkpoint 加速重启恢复；
4. **纯确定性投影（Projections）**：`@saturn-universe/projections` 将事件流纯函数式折叠为会话状态、游标进度流（`run.progress`）与脱敏工具结算记录（`queryToolExecutions`）。

<SaturnDiagram
  name="saturn-runtime-principles"
  alt="Saturn 事件溯源与 Cordis Scope 运行原理图"
  caption="从准入冻结、确定性执行引擎、SQLite EventLog + CAS 到纯投影与崩溃恢复的完整闭环"
/>

---

## 4. 任务执行与人机 / 团队协作流程图

下面的标准流程图展示了单次 Run 如何在模型轮次、工具权限门禁、`ask_operator` 持久化人工请求、`spawn_team` 并行子代理团队与 `Completion Guard` 完成守卫之间流转：

<SaturnDiagram
  name="saturn-execution-flow"
  alt="Saturn 任务执行与人机/团队协作标准流程图"
  caption="标准流程图：包含模型 Turn、工具分流、Permission/Approval 审批门禁、ask_operator 暂停恢复、多智能体团队与 Completion Guard"
/>

### 延伸阅读

- [容器沙箱与 `strict_proxy` 隔离拓扑](/guide/modes-and-sandboxes)
- [Mode Bundle v1 与 Plugin 开发指南](/developer/mode-development)
- [`config.toml` 全量配置参考](/reference/configuration)
