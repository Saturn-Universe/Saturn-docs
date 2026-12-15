# CLI 与斜杠命令速查

## CLI 主命令

```bash
saturn                 # 打开本地 TUI 工作台（默认 default@1）
saturn --mode REF      # 以指定 Mode 启动
saturn --session ID    # 打开已有会话
saturn --remote ALIAS  # 按成员角色连接远程协作网关
saturn --version, -v   # 查看版本
saturn doctor          # 检查环境、配置与已安装 Mode 包
saturn update          # 检查并安装最新版本
```

### 子命令分组

| 命令组 | 常用子命令 | 说明 |
| --- | --- | --- |
| `saturn provider` | `add` · `list` · `use` · `test [--vision] [--json]` · `rename` · `remove` | 管理 AI 服务商、视觉输入测试、多实例重命名与默认模型 |
| `saturn config` | `init` · `show` · `check` | 初始化、查看与校验 `~/.saturn/config.toml` |
| `saturn mode` | `list` · `show <name\|ref>` · `create <name>` · `check [path]` · `install <dir\|git\|github:...>` · `remove <name>` (`rm`) | 创建、校验、查看与管理本地及 Git 安装的 Mode Bundle v1（全子命令支持 `--json`） |
| `saturn skill` | `list` · `show <name>` · `check [path]` · `add <path\|git\|github:...>` · `remove <name>` | 管理、查看详情与校验用户级 / 项目级 Agent Skills |
| `saturn mcp` | `list` · `get` · `test` · `tools` · `add` · `add-json` · `auth` · `remove` · `trust` · `untrust` | 管理外部 MCP 服务、连通性测试、工具发现与 `.mcp.json` 信任 |
| `saturn sandbox` | `doctor` · `list` · `clean [--all\|--older-than <hours>]` | 检查原生隔离能力，查看与清理容器 |
| `saturn artifacts` | `list [--session ID]` · `verify <id>` · `export <id> --to DIR` · `usage` · `inventory` | 定位工作副本、校验成果并导出到新目录 |
| `saturn serve` | `[--bind HOST:PORT] [--tls-cert FILE --tls-key FILE] [--host-identity UID\|SID]` | 发布当前工作区的远程协作网关 |
| `saturn access` | `invite` · `list` · `revoke` · `grant` · `revoke-scope` · `audit` · `login` | 管理远程成员角色、设备、作用域白名单与审计 |
| `saturn --remote ALIAS steer` | `--run RUN_ID [--member MEMBER_ID] [--token-stdin] "内容"` | 从命令行向远程运行发送定向纠偏 |
| `saturn session` | `list` · `new [--title ...]` | 查看或新建对话。Host 停机时，`list` 从 SQLite 已提交快照读取最近 50 个会话 |
| `saturn exec` · `saturn submit` | `--text TEXT` · `--text-file FILE` · `--stdin` | 三选一。文件和管道输入需 0.1.4 及以上正式版 |
| `saturn run` | `list` · `show` · `attach` · `wait` · `cancel` | 自动化观察与管理任务运行 |
| `saturn compact RUN` (npm) | `[--through-turn ID]` · `[--summary TEXT]` | 整理指定 Run 的会话历史 |

运行 `saturn --advanced-help` 查看 `compact RUN` 用法、脚本参数（`--json`、`-C`、`--command-id`）和退出码。`exec` 和 `submit` 可以在已有选项后加 `--help`，例如 `saturn exec --text-file ./task.md --help`。`saturn mcp add` 中 `--` 后的参数属于 MCP 程序，包含 `--help` 时也会原样传递。

### 管理本地 Host {#local-hosts}

在 `dev` 通道，运行 `saturn --help` 查看分组命令，设置 `NO_COLOR` 可关闭配色。脚本可用 `saturn hosts --json` 获取结构化结果。

| 命令 | 用途 |
| --- | --- |
| `saturn status` | 查看当前工作区 Host 的版本、Mode 和模型配置 |
| `saturn hosts` | 列出本系统当前用户的 Host、PID、版本、工作区和状态 |
| `saturn hosts prune` | 只预览可清理的旧版 Host |
| `saturn hosts prune --yes` | 请求低于 CLI 版本、可验证空闲且无已登记 TUI 的 Host 退出 |
| `saturn hosts stop <PID>` | 请求指定 Host 在空闲时退出 |

从任意目录运行 `saturn hosts` 即可，无需 `-C`。Windows 和 WSL 分别查看。列出实例不会启动 Host，也不会扫描归档。清理只请求进程退出，保留工作区数据。

`Legacy` 表示旧 Host 无法报告连接数，批量清理会跳过它。升级后先检查版本和工作区，确认其他终端不再使用该 Host，等任务结束再按 PID 停止。回到项目目录运行 `saturn` 即可启动新版 Host。TUI 中的 `/hosts` 支持相同的子命令，并保护当前工作区。

### ZIP 独立发行包命令

以下命令使用解压目录中的启动器。npm CLI 的 `saturn compact RUN` 整理会话上下文，ZIP 启动器的同名命令接收工作区路径并压缩存储。维护前请停止该工作区的 Host。

| ZIP 命令 | 用途 |
| --- | --- |
| `saturn backup WORKSPACE BACKUP_DB` | 备份 SQLite 状态及引用的工件 |
| `saturn restore WORKSPACE BACKUP_DB` | 将备份恢复到工作区 |
| `saturn export-sqlite WORKSPACE OUTPUT_DB` | 导出可查询的 SQLite 快照 |
| `saturn compact WORKSPACE` | 压缩工作区历史存储 |

### 从脚本提交任务

文件和管道输入需要正式版 0.1.4 或更高版本（开发版从 0.1.4-dev.4 起支持）。使用 0.1.3 时请传入 `--text`。

`exec` 启动或复用工作区 Host 并跟踪 Run 到结束。`submit` 返回 Run ID 后退出，Host 尚未启动时可加 `--start-host`。任务可以用 `--text TEXT` 内联传入，也可以用 `--text-file FILE` 读取 UTF-8 文件，或用 `--stdin` 接收 UTF-8 管道或重定向。三种方式任选一种。

如果内容超过 Host 的请求大小上限，CLI 会在创建会话和 Run 之前拒绝提交。长参考资料可以保存到工作区文件里，再用一段较短的任务说明让 Agent 读取该文件。

```bash
saturn exec --config ./automation.toml --permission-mode strict --text-file ./task.md --json
saturn submit --start-host --non-interactive --config ./automation.toml --permission-mode strict --stdin --json < ./task.md
```

`--config FILE` 可以放在 `exec` 或 `submit` 前后。配置文件和任务文件的相对路径均以命令运行目录为准。若工作区 Host 使用不同的配置路径，命令会在提交前返回 `HOST_CONFIG_MISMATCH`。可使用该 Host 的配置文件，或等工作区空闲后运行 `saturn shutdown` 再用指定配置启动。

### 在 CI 中运行任务

在 CI 任务的环境中设置 `SATURN_PROVIDER_BASE_URL`、`SATURN_PROVIDER_PROTOCOL` 和 `SATURN_PROVIDER_MODEL`，并用 CI 的密钥管理功能注入 `SATURN_PROVIDER_API_KEY`。如果密钥已有变量名（例如 `TEAM_MODEL_KEY`），可将 `SATURN_PROVIDER_CREDENTIAL_REF` 设为 `env:TEAM_MODEL_KEY`。非交互执行需显式传入 `--permission-mode`（或在配置文件中声明）：

```bash
saturn exec --permission-mode default --text "总结这次提交的改动" --json
```

`exec` 会持续输出任务进度；当完成门禁校验失败（`COMPLETION_UNVERIFIED` / `COMPLETION_BLOCKED`）时退出码为 `4`。任务结束后，工作区 Host 继续运行。工作区空闲时可运行 `saturn shutdown` 关闭它。

在开发预览版中，读取 `--json` 输出的最后一条 `type: "result"`，用 `result.status` 判断运行状态，用可选的 `result.deliveryOutcome` 判断交付情况。旧记录和已取消的任务可能没有这个字段。

| 交付情况 | 如何处理 |
| --- | --- |
| `completed` | 本次请求已完成。是否执行了测试请查看工具记录。 |
| `partial` | 文件已修改，检查未通过。保留现场并查看失败输出。 |
| `unverified` | 缺少可确认的检查结果。补跑检查后再使用改动。 |
| `needs_input` | 查看暂停原因，处理审批或待核对的操作。 |
| `blocked` | 先解决权限或重复失败等阻碍，再决定是否重试。 |
| `failed` | 检查错误码和诊断信息。 |

例如，修改成功后测试失败会返回 `status: "failed"` 和 `deliveryOutcome: "partial"`。CI 仍应检查退出码。

## 找回工作副本和管理权限（开发预览）

以下命令需要 v0.1.5-dev.7 或更高版本。

在主会话输入 `/artifacts` 查看成果。工作副本和已保存成果使用不同的 ID。如果成果缺失，先停止写入，在项目目录运行以下命令。

```bash
saturn artifacts inventory --session SESSION_ID --details
saturn artifacts recover COPY_ID --file reports/summary.md --to recovered
```

目录或索引损坏时，不要把会话摘要当作原件。用 `--run RUN_ID` 和 `--member MEMBER_ID` 区分同名文件。取回操作只写入新目录，保留原副本。关闭工作区 Host 后，以下操作可用于已停止、归属明确的副本。

| 操作 | 命令 |
| --- | --- |
| 修复失败原因后重新收集 | `saturn artifacts retry COPY_ID` |
| 单独保存指定文件，保留清理保护 | `saturn artifacts save COPY_ID --file reports/summary.md` |
| 预览永久丢弃 | `saturn artifacts discard COPY_ID`，确认原件已另存后再追加 `--confirm COPY_ID` |
| 就地升级旧成果文件名 | `saturn artifacts upgrade`。保留内容和 ID，支持中断后重试。回退前请用新版 CLI 运行 `saturn artifacts upgrade --legacy`，让旧版能识别文件 |

输入 `/permissions` 检查当前执行位置和审批设置。`saturn permissions set read-only` 限为只读，`auto` 支持按文件授权，`full` 保留底层权限限制。启用后 Host 命令仍需单独审批。切换配置会撤销旧授权。

```bash
saturn permissions set auto
saturn permissions grant session SESSION_ID default@1 edit_file reports/summary.md sandbox "校对报告"
saturn permissions list
saturn permissions revoke GRANT_ID
saturn permissions audit
```

单次授权使用已有审批提示。可重复使用的授权限定 main、Mode、执行位置和单个文件，仅支持 `edit_file` 或 `write_file`。还可用 `run RUN_ID` 或 `workspace .`。选择 `host` 时可能直接修改项目原件。撤销对后续调用生效。

## TUI 斜杠命令

| 命令 | 作用 |
| --- | --- |
| `/provider` | 打开交互式服务商配置向导 |
| `/model [profile\|default] [--save]` | 切换当前会话模型（加 `--save` 写入 `~/.saturn/config.toml`） |
| `/effort [worker] <level\|off\|default> [--save]` | 切换主代理或子代理思考强度（加 `--save` 写入全局配置） |
| `/mode [name\|name@version] [--save]` | 查看或热切换当前会话或 Host Mode（加 `--save` 写入全局配置） |
| `/theme` · `/theme light` · `/theme dark` | 在全屏 TUI 中切换或指定明暗（[主题指南](../guide/themes)） |
| `/theme list` · `/theme <id> [--save]` | 预览或按标识应用主题，支持 `notes@1/harbor` 等 Mode 主题 |
| `/theme --save` · `/theme reset [--save]` | 保存当前偏好，或保留明暗并恢复 Saturn 内置配色 |
| `/theme export <id>` · `/theme reload` | 导出可编辑的副本，或在客户端重载主题和偏好 |
| `/permission [strict\|default\|full] [--save]` | 调整工具审批模式（默认仅当前会话，加 `--save` 写入全局配置） |
| `/sandbox` | 查看当前沙箱后端与容器隔离状态 |
| `/new [title]` | 新建并切换到新会话 |
| `/resume [sessionId\|runId]` | 快速选择最近会话或恢复暂停任务 |
| `/attach [runId]` | 重新附着到运行中的任务 |
| `/run [runId]` | 查看任务的 ID 和状态。省略 ID 时查看当前会话最近的任务 |
| `/approve <id>` · `/deny <id>` | 批准或拒绝当前运行中的待审批工具调用 |
| `/reconcile` | 查看当前任务中结果未知的操作并交互核对 |
| `/team` · `/team [options] <prompt>` | 启动多智能体团队或查看团队状态 |
| `/skill [list\|show\|toggle\|enable\|disable\|add\|remove\|clear]` | 查看或开关当前会话的 Skills |
| `/mcp [list\|status\|trust\|untrust\|show\|auth]` | 查看与管理 MCP 服务及工作区信任 |
| `/hosts` | 查看和管理其他工作区的 Host (`dev`) |
| `/queue` | 取回、置顶或删除待发消息 (`dev`) |
| `/search` | 搜索已加载的执行记录 (`dev`) |
| `/fork` · `/rewind` | 从对话节选准备新会话草稿 (`dev`) |
| `/diff` · `/checkpoint` · `/undo` | 查看 Git 改动、保存检查点或确认恢复文件 (`dev`) |
| `/steer <消息>`（或运行中直接输入并按 `Enter`） | 运行中实时纠偏 |
| `/respond <request-id> <text\|choice\|done\|cancel>` | 回应或取消当前运行的人工请求（`ask_operator`） |
| `/btw <问题>` | 零污染旁白提问（支持滚轮/空格翻页，按 `c` 复制回答） |
| `/board` | 显示当前 Mode 插件提供的 Web 看板地址 |
| `/usage` | 查看各 Agent 的请求和 Token 用量、上次完成请求的 CTX、有效输入上限、上次输入估算、自动压缩触发线、最近一次压缩及费用 |
| `/compact [RUN] [--through-turn ID] [--summary TEXT]` | 手动整理较早的对话。省略摘要时由模型生成。没有可压缩历史时显示提示 |
| `/export [path]` | 导出完整会话为 JSONL。目标已存在时保留原文件并提示换名 |
| `/config [show\|check\|init]` | 查看、校验或初始化用户配置 |
| `/cancel [runId] [reason]` | 取消当前运行（运行中可立即执行） |
| `/update` | 检查并安装 Saturn 更新 |
| `/clear` · `/help` | 清屏或查看帮助 |
| `/exit` | 退出 TUI，已提交的任务继续由工作区 Host 执行 |
