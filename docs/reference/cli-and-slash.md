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
| `saturn mode` | `list` · `check [path]` · `install <dir\|git-url>` · `remove <name>` | 管理本地与 Git 安装的 Mode Bundle v1 |
| `saturn skill` | `list` · `add <path\|git\|github:...>` · `remove <name>` | 管理用户级 / 项目级 Agent Skills |
| `saturn mcp` | `list` · `get` · `add` · `add-json` · `auth` · `remove` · `trust` · `untrust` | 管理外部 MCP 服务与 `.mcp.json` 工作区信任 |
| `saturn sandbox` | `list` · `clean [--all\|--older-than <hours>]` | 查看与清理容器沙箱及磁盘占用 |
| `saturn serve` | `[--bind HOST:PORT] [--tls-cert FILE --tls-key FILE] [--host-identity UID\|SID]` | 发布当前工作区的远程协作网关 |
| `saturn access` | `invite` · `list` · `revoke` · `grant` · `revoke-scope` · `audit` · `login` | 管理远程成员角色、设备、作用域白名单与审计 |
| `saturn --remote ALIAS steer` | `--run RUN_ID [--member MEMBER_ID] [--token-stdin] "内容"` | 从命令行向远程运行发送定向纠偏 |
| `saturn session` | `list` · `new [--title ...]` | 查看或新建对话 |
| `saturn run` | `list` · `show` · `attach` · `wait` · `cancel` | 自动化观察与管理任务运行 |
| `saturn backup / restore` | `<WORKSPACE> <BACKUP_FILE>` | 打包或恢复工作区 SQLite 与工件 |

更多脚本参数（`--json`、`-C`、`--command-id`、退出码等）见 `saturn --advanced-help`。

### 在 CI 中运行任务

在 CI 任务的环境中设置 `SATURN_PROVIDER_BASE_URL`、`SATURN_PROVIDER_PROTOCOL` 和 `SATURN_PROVIDER_MODEL`，并用 CI 的密钥管理功能注入 `SATURN_PROVIDER_API_KEY`。如果密钥已有变量名（例如 `TEAM_MODEL_KEY`），可将 `SATURN_PROVIDER_CREDENTIAL_REF` 设为 `env:TEAM_MODEL_KEY`。

```bash
saturn exec --text "总结这次提交的改动" --json
```

`exec` 会持续输出任务进度。任务结束后，工作区 Host 继续运行。工作区空闲时可运行 `saturn shutdown` 关闭它。

## TUI 斜杠命令

| 命令 | 作用 |
| --- | --- |
| `/provider` | 打开交互式服务商配置向导 |
| `/model [profile\|default]` | 切换模型 |
| `/effort [worker] <level\|off\|default>` | 切换主代理或子代理思考强度 |
| `/mode [name\|name@version]` | 查看或热切换当前 Mode |
| `/permission [strict\|default\|full]` | 调整工具审批模式 |
| `/new [title]` | 新建并切换到新会话 |
| `/resume [sessionId\|runId]` | 快速选择最近会话或恢复暂停任务 |
| `/reconcile` | 查看当前任务中结果未知的操作并交互核对 |
| `/team [--preset\|--concurrency\|--max-members\|--file]` | 启动多智能体团队或查看团队状态 |
| `/skill [list\|show\|toggle\|enable\|disable\|add\|remove\|clear]` | 查看或开关当前会话的 Skills |
| `/mcp [list\|status\|trust\|untrust\|show\|auth]` | 查看与管理 MCP 服务及工作区信任 |
| `/steer <消息>`（或运行中直接输入并按 `Enter`） | 运行中实时纠偏 |
| `/respond <request-id> <text\|choice\|done\|cancel>` | 回应或取消当前运行的人工请求（`ask_operator`） |
| `/btw <问题>` | 零污染旁白提问（不写入历史） |
| `/board` | 显示当前 Mode 插件提供的 Web 看板地址 |
| `/usage` | 查看上下文占用、Token、速率与花费 |
| `/compact` | 手动压缩上下文 |
| `/export [path]` | 导出完整会话为 JSONL。目标已存在时保留原文件并提示换名 |
| `/config [show\|check\|init]` | 查看、校验或初始化用户配置 |
| `/cancel` | 取消当前运行 |
| `/update` | 检查并安装 Saturn 更新 |
| `/clear` · `/help` · `/exit` | 清屏、查看帮助与退出 |
