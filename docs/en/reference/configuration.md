# Configuration (`config.toml`)

Running `/provider`, `saturn provider add`, or `saturn config init` creates your user configuration at `~/.saturn/config.toml` (or `$SATURN_HOME/config.toml`). Verify your file at any time with `saturn config check`.

## Starter Template

```toml
version = 1
default_profile = "example/example-model"
workspace_tools = true
# check_updates = true               # Set to false to disable quiet startup update checks

[run_defaults]
mode_ref = "default@1"               # Built-in default@1 or an installed Mode ref
permission_mode = "default"          # "strict" | "default" | "full"
planner = "off"                      # "off" | "auto"
search = "off"                       # "off" | "selective"
reasoning_effort = "high"            # Applied when the selected model supports reasoning
# worker_reasoning_effort = "medium"
# reasoning_summary = "concise"      # "auto" | "concise" | "detailed"
max_model_attempts = 0               # 0 = unlimited
max_tool_calls = 0
max_steps = 0
max_total_tokens = 0
subagent_max_model_attempts = 25
subagent_wall_time_ms = 900000       # 15 minutes default for subagents
model_timeout_ms = 120000

[providers.example]
base_url = "https://api.example.com/v1"
protocol = "openai-responses"        # "openai-responses" | "openai-chat" | "anthropic" | "gemini"
credential_ref = "env:SATURN_PROVIDER_API_KEY"
models = ["example-model"]

# Optional: override built-in model metadata or pricing
# [providers.example.model_overrides."example-model"]
# context_window = 128000
# max_output_tokens = 16384
# reasoning_model = true
# reasoning_efforts = ["low", "medium", "high"]

# Optional: global MCP servers
# [mcp_servers.docs]
# transport = "http"
# url = "https://api.example.com/mcp"
# read_only_tools = ["search_docs"]

# Optional: Host-side web search & fetch (sandboxes keep their own network policy)
# [web_search]
# provider = "tavily"                # "tavily" | "brave" | "serper" | "exa" | "custom"
# enabled = true
# api_key_env = "SATURN_TAVILY_API_KEY"
# default_max_results = 5            # 1..10
# timeout_ms = 15000                 # 1..60000
# fetch_enabled = true
# fetch_max_chars = 16000            # 1..40000
# allow_fake_ip = true               # Allow DNS-resolved 198.18.0.0/15 (TUN Fake-IP)
```

## Strict Egress Proxy & Per-Worker Budget Example

```toml
[modes."code-audit@1".worker]
provider_id = "example"
model_id = "example-model"
max_total_tokens = 120000            # Independent per-worker token budget (0 = unlimited within Run cap)
max_turns = 20                       # Independent per-worker turn budget

[modes."code-audit@1".sandbox]
backend = "docker"
scope = "per_run_and_worker"
image = "saturn-sandbox:latest"
network = "strict_proxy"             # "none" | "internal" | "proxy" | "strict_proxy" | "bridge"
fallback_policy = "fail_closed"

[modes."code-audit@1".sandbox.strict_proxy]
allowed_destinations = ["packages.example.com:443", "status.example.com:80"]
# image = "saturn-sandbox:latest"    # Must provide Python 3.11+

# When using ordinary `network = "proxy"` against a Linux host-local proxy:
# [modes."code-audit@1".sandbox.extra_hosts]
# "host.docker.internal" = "host-gateway"
```

## Heavy Security Sandbox Mode Example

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

For the canonical full template, see [`config.example.toml`](https://github.com/Saturn-Universe/Saturn/blob/main/config.example.toml) in the core repository.
