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

To try **v0.1.4-dev.1**, run `npm install -g @saturn-universe/cli@0.1.4-dev.1`. Run `npm install -g @saturn-universe/cli@dev` to follow later development releases. The unqualified install tracks stable releases.

Once inside the TUI, type `/provider` to open the interactive setup wizard:

1. Pick a built-in provider preset (OpenAI, Anthropic, Google Gemini, DeepSeek, OpenRouter, OpenCode Go / Zen) or a custom endpoint;
2. Enter your API key or bind an environment variable;
3. Probe available models, choose your default model, and run a connectivity test.

You can also configure providers from your shell before launching:

```bash
saturn provider add
saturn --mode default@1
```

At the Saturn prompt, try:

> List the top-level directories in this project and explain what each one contains.

## 2. Other Installation Options

### CLI and Container Image

Start Docker first, then run the installer for your platform (pulls `ghcr.io/saturn-universe/saturn/saturn-sandbox:latest` by default):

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
