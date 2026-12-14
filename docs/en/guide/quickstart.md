# 3-Minute Quickstart

## Prerequisites

- **Node.js `>= 26.0.0`**
- **Git** (required when installing external Mode bundles or Skills from Git repositories)
- **Docker** (only needed for Modes with a container sandbox backend; the built-in `default@1` runs directly on the host)

## 1. Install and Launch

```bash
npm install -g @saturn-universe/cli
saturn
```

Once inside the TUI, type `/provider` to open the interactive setup wizard:

1. Pick a built-in provider preset (OpenAI, Anthropic, Google Gemini, DeepSeek, OpenRouter, OpenCode Go / Zen) or a custom endpoint;
2. Enter your API key or bind an environment variable (standard variables such as `OPENAI_API_KEY`, `ANTHROPIC_API_KEY`, `GEMINI_API_KEY`, `DEEPSEEK_API_KEY`, and `OPENROUTER_API_KEY` are detected automatically; local loopback endpoints such as Ollama/vLLM can skip credentials);
3. Probe available models, choose your default model, and run a connectivity test.

You can also configure providers from your shell before launching:

```bash
saturn provider add
saturn --mode default@1
```

At the Saturn prompt, try:

> List the top-level directories in this project and explain what each one contains.

## 2. Other Installation Options

To try the preview channel, run `npm install -g @saturn-universe/cli@dev`. Run `npm install -g @saturn-universe/cli@latest` to switch back.

### CLI and Container Image

Run the installer for your platform (pulls `ghcr.io/saturn-universe/saturn/saturn-sandbox:latest` by default). Docker is optional for host-only execution; if Docker is unavailable, the installer warns and skips pulling the image. Pass `--no-docker` / `-NoDocker` to skip the image explicitly, or `--registry` / `-Registry` to use a custom npm registry:

::: code-group

```bash [macOS / Linux]
curl -fsSL https://raw.githubusercontent.com/Saturn-Universe/Saturn/main/install.sh | bash
```

```powershell [Windows PowerShell]
irm https://raw.githubusercontent.com/Saturn-Universe/Saturn/main/install.ps1 | iex
```

:::

::: tip Short Image Tag Compatibility
If a Mode references the runtime’s short default image name `saturn-sandbox:latest`, tag the pulled image:

```bash
docker tag ghcr.io/saturn-universe/saturn/saturn-sandbox:latest saturn-sandbox:latest
```
:::

### Build from Source

Requires Git and `pnpm 12.18.0`:

```bash
git clone https://github.com/Saturn-Universe/Saturn.git
cd Saturn
pnpm install --frozen-lockfile
pnpm build
pnpm link:cli
```

## 3. Diagnostics & Self-Update

```bash
saturn --version              # Check installed version
saturn doctor                 # Verify Node, config, credentials, and installed Mode bundles
saturn provider test --vision # Send a synthetic image to verify multimodal vision input
saturn update                 # Check for and install CLI updates (or /update in TUI)
```

To keep multiple named provider instances, use `saturn provider add --name <alias>` and `saturn provider rename <old> <new>` (preserving credential references).

### Temporary Directories on Linux and WSL

If the Host reports that the `TMPDIR` socket path is too long, set `TMPDIR` to a shorter local directory and start Saturn from the same shell. On a standard Linux or WSL installation, try `TMPDIR=/tmp saturn`. Saturn tries a socket in the temporary directory when the workspace path is too long or its filesystem cannot host a Unix socket. When the temporary path is also too long, Saturn tries a short private directory owned by the current account.
