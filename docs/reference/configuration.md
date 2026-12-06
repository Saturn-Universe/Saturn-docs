# `config.toml` 配置参考

执行 `/provider`、`saturn provider add` 或 `saturn config init` 后，用户级配置保存在 `~/.saturn/config.toml`（设置 `SATURN_HOME` 时保存在 `$SATURN_HOME/config.toml`），可用 `saturn config check` 校验。

## 完整示例模板

```toml
version = 1
default_profile = "example/example-model"
workspace_tools = true
# check_updates = true               # 设为 false 可关闭启动时的静默更新提示

[run_defaults]
mode_ref = "default@1"               # 内置 default@1 或已安装的 Mode ref
permission_mode = "default"          # "strict" | "default" | "full"
planner = "off"                      # "off" | "auto"
search = "off"                       # "off" | "selective"
reasoning_effort = "high"            # 目标模型支持推理时生效
# worker_reasoning_effort = "medium"
# reasoning_summary = "concise"      # "auto" | "concise" | "detailed"
max_model_attempts = 0               # 0 = 不限制
max_tool_calls = 0
max_steps = 0
max_total_tokens = 0
subagent_max_model_attempts = 25
subagent_wall_time_ms = 900000       # 子代理默认 15 分钟
model_timeout_ms = 120000

[providers.example]
base_url = "https://api.example.com/v1"
protocol = "openai-responses"        # "openai-responses" | "openai-chat" | "anthropic" | "gemini"
credential_ref = "env:SATURN_PROVIDER_API_KEY"
models = ["example-model"]

# 可选：覆盖内置目录中的模型能力或定价
# [providers.example.model_overrides."example-model"]
# context_window = 128000
# max_output_tokens = 16384
# reasoning_model = true
# reasoning_efforts = ["low", "medium", "high"]

# 可选：全局 MCP 服务
# [mcp_servers.docs]
# transport = "http"
# url = "https://api.example.com/mcp"
# read_only_tools = ["search_docs"]

# 可选：Host 侧联网搜索与网页抓取（容器沙箱仍保持各自独立网络策略）
# [web_search]
# provider = "tavily"                # "tavily" | "brave" | "serper" | "exa" | "custom"
# enabled = true
# api_key_env = "SATURN_TAVILY_API_KEY"
# default_max_results = 5            # 1..10
# timeout_ms = 15000                 # 1..60000
# fetch_enabled = true
# fetch_max_chars = 16000            # 1..40000
# allow_fake_ip = true               # 允许 DNS 解析到 198.18.0.0/15（TUN Fake-IP）
```

## 严格出站代理与 Worker 独立预算示例

```toml
[modes."code-audit@1".worker]
provider_id = "example"
model_id = "example-model"
max_total_tokens = 120000            # 单 Worker 独立 Token 预算（0 = 不单独限制，仍受 Run 上限约束）
max_turns = 20                       # 单 Worker 独立 Turn 上限

[modes."code-audit@1".sandbox]
backend = "docker"
scope = "per_run_and_worker"
image = "saturn-sandbox:latest"
network = "strict_proxy"             # "none" | "internal" | "proxy" | "strict_proxy" | "bridge"
fallback_policy = "fail_closed"

[modes."code-audit@1".sandbox.strict_proxy]
allowed_destinations = ["packages.example.com:443", "status.example.com:80"]
# image = "saturn-sandbox:latest"    # 须具备 Python 3.11+

# 如使用普通 `network = "proxy"` 访问 Linux 宿主机代理，可配置宿主机网关映射：
# [modes."code-audit@1".sandbox.extra_hosts]
# "host.docker.internal" = "host-gateway"
```

## 重型安全沙箱 Mode 示例

```toml
[modes."security-heavy@1"]
display_name = "Heavy Security Sandbox Mode"
description = "QEMU/kernel/multi-challenge security mode with bridge network and 2-level team"

[modes."security-heavy@1".tools]
workspace_tools = true
denied_tools = ["run_readonly_command", "run_process"]

[modes."security-heavy@1".team]
max_depth = 2

[modes."security-heavy@1".sandbox]
backend = "docker"
scope = "per_run_and_worker"
image = "saturn-sandbox:latest"
network = "bridge"
kvm = true
cap_add = ["SYS_PTRACE"]
tmpfs_size_mb = 2048
max_concurrent_containers = 6
allow_target_services = true
worker_allow_target_services = true
max_targets_per_run = 2
allowed_target_capabilities = ["SYS_CHROOT"]
fallback_policy = "fail_closed"

[[modes."security-heavy@1".sandbox.readonly_mounts]]
host_path = "/path/to/readonly/kernel-src"
container_path = "/readonly/kernel-src"

[modes."security-heavy@1".sandbox.resources]
cpus = 4
memory_mb = 8192
pids_limit = 512
disk_soft_limit_mb = 8192
```

完整最新模板始终以主仓 [`config.example.toml`](https://github.com/Saturn-Universe/Saturn/blob/main/config.example.toml) 为准。
