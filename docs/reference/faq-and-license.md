# FAQ、安全边界与开源许可

## 常见问题

### 1. Mode、Plugin、Skill、MCP 有什么区别？

- **Skill**：教 Agent 干活的 Markdown 指令手册（`SKILL.md`）；
- **MCP**：通过 stdio / HTTP 接入的外部工具服务；
- **Plugin**：挂载在 Host 进程内的 Cordis 扩展代码；
- **Mode**：把提示词、Plugin、容器沙箱策略、团队配额和看板打包在一起的完整工作流。

### 2. 什么时候需要 Docker？

内置 `default@1` 直接在宿主机上运行，不需要 Docker。只有运行配置了 `docker` / `gvisor` / `sysbox` 后端的 Mode（如 `arena@1`）时才需要启动 Docker 并拉取对应镜像。如果 Mode 使用短镜像名 `saturn-sandbox:latest`，可对安装脚本拉取的镜像打标签：

```bash
docker tag ghcr.io/saturn-universe/saturn/saturn-sandbox:latest saturn-sandbox:latest
```

### 3. 如何快速排查环境或配置问题？

运行 `saturn doctor` 检查 Node 版本、配置文件、模型凭据和已安装 Mode 包；如需测试多模态视觉输入，运行 `saturn provider test --vision`；如需校验本地 Mode 目录，运行 `saturn mode check <目录>`。

## 安全隔离与信任边界

| 安全机制 | 默认行为与保障 |
| --- | --- |
| **容器隔离** | 支持 Docker / gVisor / Sysbox，`per_run_and_worker` 为每个 worker 分配独立容器；支持主容器单 GPU 透传与插件离线确定性作业 |
| **宿主机回退** | 默认 `fail_closed` 阻止执行，仅在 Mode 允许或 CLI 传入 `--allow-unsafe-sandbox-fallback` 时放行 |
| **工作区快照** | 跳过 `.saturn`、`.env` / `.env.*` 与符号链接；模型凭据仅存宿主机 |
| **配额、网络与 MCP** | 支持团队并发上限、Worker 独立模型预算及 CPU / 内存 / PID / 磁盘软限额；网络支持 `none`、`internal`、`proxy`、`strict_proxy`（隔离网桥 + 托管白名单代理，代理退出即断网）与 `bridge`；项目级 `.mcp.json` 须经 `saturn mcp trust` 放行 |
| **远程接入与治理** | 支持双低权限 OS 账户隔离网关与 Host，设备令牌仅保存 SHA-256 摘要；外部 Mode 默认禁止远程写入，须显式开启 `remote_write = true`，看板操作须通过 Run 级短期授权（`board.action`）并记录操作人审计 |

## 负责任使用

使用 Saturn 和外部 Mode 时，请遵守适用法律并取得明确合法授权。严禁任何未经授权的网络探测、攻击或数据窃取活动。

## 开源许可与商业授权

- **核心运行时与内置插件**：[`AGPL-3.0-only`](https://github.com/Saturn-Universe/Saturn/blob/main/LICENSE)，修改后对外提供网络服务须遵循相应开源义务。
- **插件开发包（`@saturn-universe/plugin-sdk`）**：[`Apache-2.0`](https://github.com/Saturn-Universe/Saturn/blob/main/packages/plugin-sdk/LICENSE)，允许自由编写与分发独立插件及自定义 Mode。
- **署名与商业授权**：衍生分发须保留 [`NOTICE`](https://github.com/Saturn-Universe/Saturn/blob/main/NOTICE) 版权声明；闭源嵌入、OEM 分发或商业 SaaS 豁免请参阅 [`COMMERCIAL_LICENSE.md`](https://github.com/Saturn-Universe/Saturn/blob/main/COMMERCIAL_LICENSE.md)。
- **安全漏洞披露**：请参阅 [`SECURITY.md`](https://github.com/Saturn-Universe/Saturn/blob/main/SECURITY.md)。
