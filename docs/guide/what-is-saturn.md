# 什么是 Saturn

**一切安全框架皆 Mode。**

Saturn 是一个面向安全与工程工作流的本地多智能体运行时。你可以直接用内置的 `default@1` 处理日常开发和团队远程协作，也可以基于 [Cordis](https://github.com/cordiverse/cordis) 插件系统，把安全分析、CTF、知识库等领域工作流所需的提示词、工具、容器沙箱策略和 Web 看板打包成可安装的 **Mode Bundle v1**。

## 分层架构

<SaturnDiagram
  name="saturn-architecture"
  alt="Saturn Runtime 分层架构图"
  caption="Saturn 五层架构：packages/core 为零外部 I/O 的纯领域内核，外层适配器对接模型、沙箱与 SQLite"
/>

- **单 Host 架构（`apps/runtime-host`）**：每个工作区由一个 Runtime Host 统一持有 SQLite EventLog、工件存储和 Cordis 根容器，所有会话和远程请求都经由协议层（IPC / HTTP v1 网关）与 Host 交互。
- **隔离 Mode 作用域**：每个被使用的 Mode 挂载在独立的 Cordis Scope 中；切换 Mode 时按引用计数安全卸载旧插件与工具，不影响其他并发会话。
- **确定性核心边界**：`@saturn-universe/core` 与 `@saturn-universe/projections` 保持无外部 I/O 的确定性逻辑，模型适配集中在 `@saturn-universe/model`，插件扩展契约由 Apache-2.0 许可的 `@saturn-universe/plugin-sdk` 提供。

## 四个核心概念：Mode、Plugin、Skill、MCP

| 概念 | 定位 | 适用场景 |
| --- | --- | --- |
| **Skill** | 教 Agent 干活的指令手册（`SKILL.md`） | 沉淀可复用的分析步骤、代码规范或检查清单，按需自动发现与加载 |
| **MCP** | 外部工具服务（stdio / Streamable HTTP） | 快速接入已有数据库、文档检索、漏洞库或外部 API 工具 |
| **Plugin** | 运行在 Host 进程内的 Cordis 扩展代码 | 注册自定义工具、权限 Hook、完成守卫、动态沙箱代理、上下文提供者、Web 看板或离线沙箱作业 |
| **Mode** | 提示词 + Plugin + 沙箱策略 + 团队配额 + 看板的完整工作流封装 | 交付一套开箱即用的领域工作流（如 `default@1`、`arena@1`、`wiki-build@1`） |

一句话总结：日常使用选 `--mode`，加零散能力用 **Skill / MCP**，封装一整套可复用工作流就写 **Mode**。

## 下一步

- [架构与运行原理](/guide/architecture)：查看完整 Runtime / CLI 架构图、事件溯源运行原理与任务执行流程图。
- [3 分钟快速开始](/guide/quickstart)：安装 CLI、用 `/provider` 配置模型并跑通首次任务。
- [Mode 生态与容器沙箱](/guide/modes-and-sandboxes)：了解官方 Mode Bundle 与 Docker / gVisor / Sysbox 隔离策略。
- [远程团队协作与部署](/guide/remote-collaboration)：把工作区安全地开放给团队成员协同。
