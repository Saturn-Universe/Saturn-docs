# TUI 工作台与常用工作流

直接运行 `saturn` 即可进入终端工作台。TUI 采用增量历史排版与分级工具摘要，适合长会话与多智能体并行任务。

## 高频斜杠命令

- **模型与推理控制**
  - `/provider`：打开 TUI 内交互式服务商配置向导，随时添加或更新模型服务；
  - `/model [profile|default]`：切换当前会话模型；
  - `/effort <level|off|default>`：调整当前模型的思考强度；
  - `/effort worker <level|off|default>`：单独覆盖子代理的思考强度。
- **会话与模式控制**
  - `/mode [name|name@version]`：查看可用 Mode 或在空闲会话中热切换 Mode；
  - `/new [title]`：新建并切换到新会话；
  - `/resume [sessionId|runId]`：从只读 SQLite 快照快速打开最近会话列表，或恢复暂停的任务；
  - `/compact`：压缩历史上下文；
  - `/export [path]`：将完整会话导出为 JSONL。
- **实时干预与可观测性**
  - **运行中直接输入并按 `Enter`**（或使用 `/steer <消息>`）：在任务进行中排队或立即注入纠偏指令，无需中止重来；
  - `/btw <问题>`：零污染旁白提问，不调用工具、不写入共享会话历史；
  - `/board`：查看当前 Mode 插件提供的 Web 看板地址；
  - `/usage`：查看上下文占用、Token 消耗、速率与费用估算；
  - `/update`：检查并升级 Saturn。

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
/team --preset audit-review
/team --file ./team.json
```

Mode 可以在 `[modes."<ref>".team]` 中统一约束 `max_depth`、`default_concurrency`、`max_concurrency` 和 `max_active_depth1`，并与容器沙箱并发上限协同生效。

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
saturn skill add github:owner/repo/path/to/skill --scope user
saturn skill remove <name>
```

在 TUI 内可以用 `/skill list`、`/skill toggle <name>` 快速开关技能。

### MCP 服务

支持全局配置（`~/.saturn/config.toml` 的 `[mcp_servers.<name>]`）和项目级 `.mcp.json`。出于安全考虑，**项目级 `.mcp.json` 默认不会自动连接**，须显式执行 `saturn mcp trust`（或 TUI 内 `/mcp trust`）放行：

```bash
saturn mcp add docs https://example.com/mcp
saturn mcp auth docs              # 隐藏输入更新 HTTP MCP 凭据
saturn mcp trust                  # 信任当前工作区的 .mcp.json
saturn mcp list
```

## SQLite 存储与备份恢复

会话事件经压缩、内容寻址去重（CAS）后写入工作区 `.saturn/runtime.sqlite`，并支持崩溃后自动恢复。需要迁移或归档工作区状态时，可使用备份与恢复命令：

```bash
saturn backup <WORKSPACE> <BACKUP_FILE>
saturn restore <WORKSPACE> <BACKUP_FILE>
```
