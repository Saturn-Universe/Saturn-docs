# Configuration Reference (`config.toml`)

Running `/provider`, `saturn provider add`, or `saturn config init` creates your user configuration at `~/.saturn/config.toml` (or `$SATURN_HOME/config.toml`). Pass a standalone file with `--config <path>` when launching the local workbench, `exec`, `submit`, or the Host. Validate syntax, schemas, and invariants at any time with `saturn config check`.

A workspace configuration takes precedence for a matching Provider ID or profile name and for the default profile. Other Providers in the user configuration remain available. `--config` selects an independent catalog. If reloading is deferred while another task is active, the saved settings can be loaded after that task ends.

Check a profile against a separately selected catalog with `saturn provider test <profile> --config <file>`.

Put terminal preferences in `$SATURN_HOME/tui.toml` (default `~/.saturn/tui.toml`) and color files in the adjacent `themes/` directory. Keep these settings separate from `config.toml`. Use `/theme reload` in the client to apply edits. See [Per-terminal preferences](../guide/themes#preferences).

::: tip Precedence & Trust Rules
- **Mode merge precedence**: Built-in `default@1` → `$SATURN_HOME/modes/*/mode.toml` (sorted by directory name) → `[modes."<ref>"]` overrides in `~/.saturn/config.toml` or `--config` (omitted fields are preserved).
- **Executable plugin trust boundary**: Only `$SATURN_HOME/modes/`, `~/.saturn/config.toml`, and explicit `--config` files may enable executable plugins.
- **Unlimited budgets**: Any budget field supporting unlimited caps accepts `0`, `"unlimited"`, or `null`, normalized to `0` at runtime.
:::

---

## 1. Top-Level Fields (Root)

| Field | Type | Required | Default / Constraints | Description |
| --- | --- | :---: | --- | --- |
| `version` | `1` | Yes | Must be `1` | Configuration schema version |
| `default_profile` | `string` | Required when profiles exist | `<provider>/<model>` | Default model profile; must match an expanded provider/profile entry |
| `check_updates` | `boolean` | No | `true` | Set `false` to disable quiet startup update checks |
| `host` | `table` | No | `exit_policy = "keep_alive"` | [Host behavior when the last local TUI exits](#host-exit) |
| `workspace_tools` | `boolean` | No | `true` | Enable built-in workspace file and search tools by default |
| `task_profiles` | `Record<string, string>` | No | `{}` | Map task types to existing profile names |
| `trusted_mcp_workspaces` | `string[]` | No | `[]` (max 256) | Canonical workspace paths whose `.mcp.json` files were approved via `saturn mcp trust` |
| `providers` | `table` | No* | — | Provider declarations (`providers`, `profiles`, or `modes` must be present) |
| `profiles` | `table` | No* | — | Explicit low-level profile entries (advanced; normally expanded from `providers`) |
| `run_defaults` | `table` | No | — | Default run policies, reasoning effort, budgets, and timeouts |
| `web_search` | `table` | No | — | Host-side web search and page fetch configuration |
| `mcp_servers` | `table` | No | Max 16 servers | Global stdio / Streamable HTTP MCP servers |
| `skills` | `table` | No | — | Explicitly declared Agent Skills (`[skills."name@1"]`) |
| `team_presets` | `table` | No | — | Reusable multi-agent team presets (`/team --preset <name>` or Mode `default_preset`) |
| `modes` | `table` | No* | — | Custom Mode definitions or overrides for installed Mode bundles |

### Local Host exit policy {#host-exit}

By default, `/exit` leaves the Host running. To let it stop once the workspace is idle, set the following in `config.toml`.

```toml
[host]
exit_policy = "if_idle"
```

- `keep_alive` keeps the Host running in the background. This is the default.
- `if_idle` waits for active and paused runs to finish after the last local TUI exits. Reconnecting cancels the pending shutdown.
- `shutdown` requests immediate shutdown when the last local TUI exits. This can interrupt unfinished tasks.

---

## 2. `[run_defaults]` Defaults & Global Budgets

### Policies & Reasoning

| Field | Type | Allowed Values / Bounds | Default | Description |
| --- | --- | --- | --- | --- |
| `mode_ref` | `string` | `<name>` or `<name>@<ver>` | `"default@1"` | Default startup Mode |
| `permission_mode` | `enum` | `"strict"` \| `"default"` \| `"full"` | `"default"` | Tool approval policy level |
| `policy_version` | `string` | 1..200 chars | — | Optional policy version tag |
| `tool_set_version` | `string` | 1..200 chars | — | Optional toolset version tag |
| `planner` | `enum` | `"off"` \| `"auto"` | `"off"` | Enable or disable planner role |
| `search` | `enum` | `"off"` \| `"selective"` | `"off"` | Enable or disable built-in search sub-loop |
| `reasoning_effort` | `string` | `off`/`none`/`minimal`/`low`/`medium`/`high`/`xhigh`/`max` | Model default | Main agent reasoning effort (applied when supported) |
| `worker_reasoning_effort` | `string` | Same as above | Inherits main | Override reasoning effort for subagent workers |
| `reasoning_summary` | `enum` | `"auto"` \| `"concise"` \| `"detailed"` | `"auto"` | Responses API reasoning summary style |

### Budgets & Timing Limits

| Field | Type | Hard Limit (`hardLimits`) | Default | Description |
| --- | --- | --- | --- | --- |
| `max_model_attempts` | `int \| "unlimited"` | `10000` | `0` (unlimited) | Max model requests per Run |
| `max_tool_calls` | `int \| "unlimited"` | `10000` | `0` (unlimited) | Max total tool calls per Run |
| `max_steps` | `int \| "unlimited"` | `20000` | `0` (unlimited) | Max execution steps per Run |
| `max_total_tokens` | `int \| "unlimited"` | `10000000` | `0` (unlimited) | Total token budget across a Run |
| `max_turns` | `int \| "unlimited"` | `10000` | Unlimited | Max turns per Run |
| `subagent_max_model_attempts` | `int \| "unlimited"` | `10000` | `100` for `default@1`, `25` for other modes without a configured limit | Model responses per worker turn. Attempts without a response, including HTTP 429 retries, follow the per-request retry policy. |
| `wall_time_ms` | `int \| "unlimited"` | `86400000` (24h) | Unlimited | Run wall-clock deadline (ms) |
| `subagent_wall_time_ms` | `int \| "unlimited"` | `86400000` (24h) | `900000` (15m) | Subagent wall-clock deadline (ms) |
| `model_timeout_ms` | `int > 0` | `600000` (10m) | `300000` | Single model request timeout (ms) |
| `stream_idle_timeout_ms` | `int > 0` | `600000` (10m) | — | Stream idle timeout (ms); `run_defaults` also accepts `model_idle_timeout_ms` |
| `request_total_timeout_ms` | `int > 0` | `600000` (10m) | — | End-to-end request timeout (ms); `run_defaults` also accepts `model_total_timeout_ms` |
| `tool_timeout_ms` | `int > 0` | Plugin max | `30000` | Default tool invocation timeout (ms) |
| `shell_timeout_ms` | `int > 0` | Shell max | `maxShellTimeoutMs` | Default shell execution timeout (ms) |
| `max_parallel_tools` | `int > 0` | `64` | `4` | Max concurrent tool calls per turn |

---

## 3. `[providers.<id>]` Providers & Model Overrides

Each `[providers.<id>]` expands every model entry into a `<id>/<model>` profile (e.g. `openai/gpt-5`).

| Field | Type | Required | Description |
| --- | --- | :---: | --- |
| `base_url` | `URL` | Yes | Provider API base URL (e.g. `https://api.openai.com/v1`) |
| `protocol` | `enum` | No | `"openai-responses"` (default) \| `"openai-chat"` \| `"anthropic"` \| `"gemini"` |
| `credential_ref` | `string` | Yes | `env:SATURN_...` (host env var) or key reference created by `saturn provider add` |
| `models` | `string[]` or `table` | Yes | Non-empty list of model IDs, or inline model tables (`[providers.<id>.models."<model>"]`) |
| `connect_timeout_ms` | `int > 0` | No | HTTP connect timeout (ms) |
| `prompt_cache` | `boolean` | No | Explicitly enable or disable cache markers added by Saturn for `anthropic` and `openai-chat` |
| `default_reasoning_effort` | `string` | No | Default reasoning effort for models under this provider |
| `revision` | `string` | No | Provider revision tag (default `"1"`; cannot be `"1"` when `codec_version = 2`) |
| `codec_version` | `1 \| 2` | No | Wire codec version (default `1`) |
| `model_overrides` | `table` | No | Per-model capability/route/pricing overrides (keys must appear in `models`) |

### Per-Model Override Fields (`model_overrides."<model>"` or inline `models."<model>"`)

| Field | Type | Description |
| --- | --- | --- |
| `protocol` / `base_url` | `enum` / `URL` | Override protocol or endpoint URL for a single model |
| `connect_timeout_ms` | `int > 0` | Per-model connect timeout (ms) |
| `prompt_cache` | `boolean` | Per-model cache marker setting, which takes precedence over the provider setting |
| `context_window` | `int > 0` | Context window size in tokens |
| `max_output_tokens` | `int > 0` | Maximum output tokens per turn |
| `reasoning_model` | `boolean` | Whether this model supports reasoning controls |
| `reasoning_efforts` | `string[]` | Supported effort tiers (e.g. `["low", "medium", "high"]`) |
| `default_reasoning_effort` | `string` | Model-specific default effort |
| `tools` / `parallel_tool_calls` | `boolean` | Tool calling and parallel tool call support |
| `streaming` / `structured_output` | `boolean` | Streaming and structured JSON output support |
| `images` | `boolean` | Multimodal image input support (for `view_image` and MCP image outputs) |
| `pricing.input_per_million` | `number >= 0` | Input cost per 1M tokens (USD) |
| `pricing.cached_input_per_million` | `number >= 0` | Cached input cost per 1M tokens (optional) |
| `pricing.output_per_million` | `number >= 0` | Output cost per 1M tokens (USD; both input and output required when `pricing` is set) |

### Prompt caching {#prompt-caching}

On Anthropic-compatible routes detected as `anthropic-messages`, Saturn puts `ephemeral` cache breakpoints on the non-empty system prompt and on the most recent user message or tool result. The endpoint can reuse a matching prefix on later requests. With the compact tool set, Saturn sorts initial tool definitions by request name and appends newly discovered MCP tools in discovery order.

Cache modes discovered by `saturn provider add` apply only to matching endpoints and protocols. An explicit `prompt_cache` setting on the model takes precedence, followed by the provider setting. `false` disables Saturn's cache markers. `true` uses the protocol's explicit marker (`cache_control` at the top level for Anthropic or `prompt_cache_key` for OpenAI Chat Completions).

In the TUI, `/usage` shows the provider-reported cache read tokens and their share of input tokens under `Cache`. Actual hits depend on the model service and whether the request prefix matches.

---

## 4. `[mcp_servers.<name>]` Global MCP Servers

Up to **16** global MCP servers may be declared, discriminated by `transport`:

| Field | Transport | Type | Required | Description |
| --- | --- | --- | :---: | --- |
| `transport` | Both | `"stdio"` \| `"http"` | Yes | Local stdio process or Streamable HTTP server |
| `command` | `stdio` | `string` | Yes | Executable name or path |
| `args` | `stdio` | `string[]` (max 64) | No | CLI arguments |
| `env` | `stdio` | `Record<string, string>` | No | Environment variables passed to the MCP process |
| `url` | `http` | `http(s)://...` | Yes | Endpoint URL (supports `${VAR}` and `${VAR:-default}` interpolation) |
| `headers` | `http` | `Record<string, string>` | No | Custom HTTP headers (e.g. `Authorization = "Bearer ${MY_TOKEN}"`) |
| `tools` | Both | `string[]` (max 128) | No | Explicit tool allowlist (omitting exposes all discovered tools) |
| `read_only_tools` | Both | `string[]` (max 128) | No | Read-only tool subset (must be a subset of `tools` when `tools` is set) |
| `timeout_ms` | Both | `int` (`1..600000`) | No | Per-call timeout (ms) |

---

## 5. `[web_search]` Host Web Search & Fetch

Web tools execute on the **Host** (container sandboxes retain their own isolated network policy). If the configured API key env var is absent, both tools are hidden automatically.

| Field | Type | Required | Default / Bounds | Description |
| --- | --- | :---: | --- | --- |
| `provider` | `enum` | Yes | `"tavily"` \| `"brave"` \| `"serper"` \| `"exa"` \| `"custom"` | Search backend |
| `enabled` | `boolean` | No | `true` | Master toggle |
| `api_key_env` | `string` | No | `SATURN_<PROVIDER>_API_KEY` | Host environment variable holding the API key |
| `base_url` | `http(s)://` | Required for `custom` | No credentials/hash | Proxy base URL or full POST endpoint for `custom` |
| `default_max_results` | `int` | No | `5` (`1..10`) | Default result count |
| `timeout_ms` | `int` | No | `15000` (`1..60000`) | Search request timeout (ms) |
| `fetch_enabled` | `boolean` | No | `true` | Enable page content fetching |
| `fetch_max_chars` | `int` | No | `16000` (`1..40000`) | Max characters returned per fetched page |
| `allow_fake_ip` | `boolean` | No | `true` | Allow DNS resolving to `198.18.0.0/15` (TUN Fake-IP); literal private IPs stay blocked |

---

## 6. `[skills."<name@version>"]` & `[team_presets.<name>]`

### `[skills."<name@version>"]`

| Field | Type | Required | Description |
| --- | --- | :---: | --- |
| `path` | `string` | Yes | Workspace-relative path whose basename must be `SKILL.md` (max `64 KiB` per file) |
| `resources` | `string[]` | No | Up to 16 sibling relative files included in the skill snapshot (max `256 KiB` total) |

### `[team_presets.<name>]`

| Field | Type | Required | Description |
| --- | --- | :---: | --- |
| `concurrency` | `int` (`1..16`) | No | Default parallel worker concurrency |
| `members` | `array` (`1..15`) | Yes | Member entries supporting `id`, `parent`, `task` (`{{prompt}}` expansion), `sandbox_profile` (`default`\|`readonly`\|`build`), `work_subpath`, `mode_ref`, `provider_id`, `model_id`, `max_total_tokens`, `max_turns` |

---

## 7. `[modes."<ref>"]` Complete Reference

`<ref>` must match `<name>@<version>` (e.g. `"code-audit@1"`). The same structure applies to `config.toml` overrides and Mode Bundle v1 `mode.toml` manifests (where `mode.toml` also supports `instructions_file` and `text_file`).

### 7.1 Metadata & Remote Gate

| Field | Type | Default | Description |
| --- | --- | --- | --- |
| `display_name` | `string` | — | Human-readable label shown in TUI and status |
| `description` | `string` | — | Short Mode description |
| `remote_write` | `boolean` | Built-in `true` / External `false` | Opt-in gate allowing remote writes and `board.action` on sessions using this Mode |

### 7.2 `[modes."<ref>".prompts]`

| Field | Type | Description |
| --- | --- | --- |
| `instructions` | `string` (≤16 KiB) | Mode instructions text (mutually exclusive with `instructions_file` in `mode.toml`) |
| `core` | `{ mode: "append"\|"replace", text }` | Append to or replace core system prompt |
| `execution_policy` | `{ mode: "append"\|"replace", text }` | Append to or replace execution policy prompt |
| `roles.{main,planner,worker}[]` | `array` (max 32 each) | Role prompt sections with `id`, `priority` (`-1000..1000`), `required`, `mode`, `text` (or `text_file`) |

### 7.3 `[modes."<ref>".tools]` & `[modes."<ref>".reasoning]`

| Field | Type | Description |
| --- | --- | --- |
| `tools.workspace_tools` | `boolean` | Enable/disable built-in workspace tools (including `view_image`) |
| `tools.process_manager` | `boolean` | Enable/disable managed process tools |
| `tools.builtin_agent_tools` | `boolean` | Enable/disable built-in agent/team/operator tools |
| `tools.allowed_tools` / `denied_tools` | `string[]` (≤256) | Mode-wide allowlist / denylist (do not duplicate at Mode top level) |
| `tools.roles.{main,worker}.{allowed_tools,denied_tools}` | `string[]` | Role-scoped filters (allowlists intersect; denylists union) |
| `tools.permission_mode` | `"strict"` \| `"default"` \| `"full"` | Override default approval policy for this Mode |
| `reasoning.main_effort` / `worker_effort` | `enum` | `off` \| `none` \| `minimal` \| `low` \| `medium` \| `high` \| `xhigh` \| `max` |

### 7.4 `[modes."<ref>".plugins.<id>]`

| Field | Type | Description |
| --- | --- | --- |
| `enabled` | `boolean` | Enable or disable this plugin |
| `entry` | `string` | Plugin ESM entrypoint relative to `mode.toml` or trusted config |
| `config` | `table` | Non-sensitive JSON config passed into `setup(api)` |
| `allowed_tools` | `string[]` | Explicit tool allowlist granted to agents |
| `read_only_tools` | `string[]` | Read-only subset (must be a subset of `allowed_tools`) |
| `auto_approve_tools` | `string[]` | Auto-approved subset (must be a subset of `allowed_tools`) |

### 7.5 `[modes."<ref>".sandbox]`

| Field | Type | Allowed Values / Bounds | Description |
| --- | --- | --- | --- |
| `backend` | `enum` | `"host"` \| `"docker"` \| `"gvisor"` \| `"sysbox"` | Execution backend |
| `scope` | `enum` | `"none"` \| `"per_run_and_worker"` | Dedicated container per Run and per Worker |
| `image` | `string` | e.g. `"saturn-sandbox:latest"` | Sandbox container image |
| `network` | `enum` | `"none"` \| `"internal"` \| `"proxy"` \| `"strict_proxy"` \| `"bridge"` | Container network mode |
| `network_name` | `string` | ≤128 chars | Named Docker internal network when `network = "internal"` |
| `proxy_url` | `string` | URL | Proxy URL injected into container when `network = "proxy"` |
| `env` | `Record<string, string>` | — | Static environment variables passed into container |
| `extra_hosts` | `Record<string, string>` | e.g. `"host.docker.internal" = "host-gateway"` | Docker `--add-host` host-gateway mappings |
| `strict_proxy.allowed_destinations` | `string[]` (1..128) | `host:port` | Exact allowlisted HTTP/HTTPS CONNECT destinations |
| `strict_proxy.image` | `string` | Python 3.11+ required | Managed proxy image (defaults to `sandbox.image`) |
| `cap_add` | `string[]` (≤32) | Uppercase capability | e.g. `["SYS_PTRACE"]` |
| `readonly_mounts` | `array` (≤32) | `{ host_path, container_path }` | Read-only mounts; `container_path` must normalize under `/readonly/` |
| `kvm` | `boolean` | Default `false` | Attaches `/dev/kvm` when present on host |
| `tmpfs_size_mb` | `int` (`1..65536`) | MB | Container `/tmp` tmpfs size |
| `resources.gpu_device` | `int >= 0` | NVIDIA GPU index | Single-GPU passthrough on Docker main container (preflight `nvidia-smi`) |
| `resources.cpus` | `number` (`0..128`) | Cores | CPU quota |
| `resources.memory_mb` | `int` (`1..1048576`) | MB | Memory limit |
| `resources.pids_limit` | `int` (`1..100000`) | Processes | PID limit |
| `resources.disk_soft_limit_mb` | `int` (`1..1048576`) | MB | Soft disk limit |
| `retention.mode` / `ttl_hours` | `enum` / `number` | `"always"` \| `"on_success"` \| `"ttl"` (`0..8760`h) | Container cleanup policy |
| `fallback_policy` | `enum` | `"fail_closed"` (default) \| `"allow_host_fallback"` | Stops execution by default if container is unavailable |
| `allow_target_services` | `boolean` | Default `false` | Allow main agent to launch isolated target containers |
| `worker_allow_target_services` | `boolean` | Default `false` | Allow workers to launch target containers |
| `max_targets_per_run` | `int > 0` | — | Max concurrent target containers per Run |
| `max_concurrent_containers` | `int > 0` | — | Max concurrent containers per Run |
| `allowed_target_capabilities` | `string[]` (≤16) | Uppercase capability | Capabilities allowed for target containers (e.g. `["SYS_CHROOT"]`) |

### 7.6 `[modes."<ref>".worker]`, `team`, `limits`, `retry` & `compaction`

- **`[modes."<ref>".worker]`**: `provider_id`, `model_id`, `max_total_tokens` (`0` = unlimited), `max_turns` (`0` = unlimited) — frozen at admission and restored across Host restarts.
- **`[modes."<ref>".team]`**: `max_depth` (`1` or `2`), `default_concurrency`, `default_preset`, `max_concurrency`, `max_active_depth1`, `worker_soft_checkpoint_ms` (`0` disables reminder), `async_coordinator`, `coordinator_poll_interval_ms` (`>= 0`).
- **`[modes."<ref>".limits]`**: Same budget and timing keys as Section 2, overriding `[run_defaults]`.
- **`[modes."<ref>".retry]`**: `model_max_attempts_per_call` (default `3`), `tool_max_attempts_per_call` (default `1`), `base_delay_ms` (default `2000`), `max_delay_ms` (default `5000`), `transport_base_delay_ms` (default `2000`), `transport_max_delay_ms` (default `30000`).
- **`[modes."<ref>".compaction]`**: `enabled`, `threshold_ratio` (`(0, 1]`), `max_headroom_tokens`, `headroom_ratio` (`[0, 1]`), `min_recent_steps`, `tail_window_ratio` (`[0, 1]`), `preflight_window_ratio` (`(0, 1]`), `max_halvings`, `min_prefix_chars`, `summary_timeout_ms`.

Long tasks account for both the total model window `W` and the input budget `I` after reserving output tokens and a safety margin. The trigger is `min(floor(W × threshold_ratio), I − min(max_headroom_tokens, floor(I × headroom_ratio)))`. The three settings default to `0.78`, `65536`, and `0.22`, respectively. The shared-window output reservation is capped at 131,072 tokens. A model with a 1,000,000-token window and an advertised maximum output of 384,000 therefore reserves 131,072 for output. With a 64-token safety margin, it has an input limit of 868,864 tokens and a default trigger of 780,000. At the trigger, Saturn first tries to prune older tool results and then compacts history if it still needs room. Use `/usage` to see the effective trigger for the latest Run.

---

## 8. Complete Production Example

```toml
version = 1
default_profile = "openai/gpt-5"
workspace_tools = true
check_updates = true

[run_defaults]
mode_ref = "default@1"
permission_mode = "default"
planner = "off"
search = "off"
reasoning_effort = "high"
worker_reasoning_effort = "medium"
reasoning_summary = "concise"
max_model_attempts = 0
max_tool_calls = 0
max_steps = 0
max_total_tokens = 0
# subagent_max_model_attempts = 100  # Override the selected mode's default
subagent_wall_time_ms = 900000
model_timeout_ms = 120000
max_parallel_tools = 4

[providers.openai]
base_url = "https://api.openai.com/v1"
protocol = "openai-responses"
credential_ref = "env:SATURN_OPENAI_API_KEY"
models = ["gpt-5", "gpt-5-mini"]

[providers.openai.model_overrides."gpt-5"]
context_window = 272000
max_output_tokens = 32768
reasoning_model = true
reasoning_efforts = ["low", "medium", "high"]
images = true

[mcp_servers.docs]
transport = "http"
url = "https://api.example.com/mcp"
headers = { Authorization = "Bearer ${DOCS_MCP_TOKEN}" }
read_only_tools = ["search_docs"]
timeout_ms = 15000

[web_search]
provider = "tavily"
enabled = true
api_key_env = "SATURN_TAVILY_API_KEY"
default_max_results = 5
timeout_ms = 15000
fetch_enabled = true
fetch_max_chars = 16000
allow_fake_ip = true

# Strict allowlisted egress + per-worker model routing & budget example
[modes."code-audit@1"]
display_name = "Code Audit Mode"
remote_write = false

[modes."code-audit@1".worker]
provider_id = "openai"
model_id = "gpt-5-mini"
max_total_tokens = 120000
max_turns = 20

[modes."code-audit@1".sandbox]
backend = "docker"
scope = "per_run_and_worker"
image = "saturn-sandbox:latest"
network = "strict_proxy"
fallback_policy = "fail_closed"

[modes."code-audit@1".sandbox.strict_proxy]
allowed_destinations = ["registry.npmjs.org:443", "api.github.com:443"]

[modes."code-audit@1".sandbox.resources]
cpus = 2
memory_mb = 4096
pids_limit = 256
disk_soft_limit_mb = 4096

[modes."code-audit@1".sandbox.retention]
mode = "ttl"
ttl_hours = 24
```

For the canonical starter file, see [`config.example.toml`](https://github.com/Saturn-Universe/Saturn/blob/main/config.example.toml) in the core repository.
