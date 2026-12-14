# 3 分钟快速开始

## 前置要求

- **Node.js `>= 26.0.0`**
- **Git**（从 Git 安装外部 Mode Bundle 或 Skills 时需要）
- **Docker**（仅运行带容器沙箱的 Mode 时需要；内置 `default@1` 直接运行在宿主机，无需 Docker）

## 1. 安装 CLI 并启动

```bash
npm install -g @saturn-universe/cli
saturn
```

首次进入 TUI 后，直接输入 `/provider` 打开交互式配置向导：

1. 选择内置服务商（OpenAI、Anthropic、Google Gemini、DeepSeek、OpenRouter、OpenCode Go / Zen）或自定义端点；
2. 输入 API Key 或绑定环境变量（向导会自动识别标准环境变量 `OPENAI_API_KEY`、`ANTHROPIC_API_KEY`、`GEMINI_API_KEY`、`DEEPSEEK_API_KEY`、`OPENROUTER_API_KEY`；本机回环端点如 Ollama/vLLM 可跳过密钥）；
3. 自动探测模型列表、选择默认模型并执行连通性测试。

也可以在终端提前完成配置：

```bash
saturn provider add
saturn --mode default@1
```

进入工作台后，试着输入：

> 列出这个项目的顶层目录，说明每个目录放了什么

Saturn 会读取当前工作区并给出结构化说明。

## 2. 其他安装方式

要试用开发预览版，运行 `npm install -g @saturn-universe/cli@dev`。要切回默认通道，运行 `npm install -g @saturn-universe/cli@latest`。

### 一键安装 CLI 与沙箱镜像

按操作系统运行安装脚本（默认拉取 `ghcr.io/saturn-universe/saturn/saturn-sandbox:latest`）。仅宿主机直跑时无需 Docker；若未启动 Docker，脚本会给出提示并跳过镜像拉取。也可传入 `--no-docker` / `-NoDocker` 跳过容器镜像，或通过 `--registry` / `-Registry` 指定 npm 镜像源：

::: code-group

```bash [macOS / Linux]
curl -fsSL https://raw.githubusercontent.com/Saturn-Universe/Saturn/main/install.sh | bash
```

```powershell [Windows PowerShell]
irm https://raw.githubusercontent.com/Saturn-Universe/Saturn/main/install.ps1 | iex
```

:::

::: tip 短镜像名兼容
如果某个 Mode 使用默认短镜像名 `saturn-sandbox:latest`，执行以下命令即可复用安装脚本拉取的镜像：

```bash
docker tag ghcr.io/saturn-universe/saturn/saturn-sandbox:latest saturn-sandbox:latest
```
:::

### 从源码构建

需要 Git 和 `pnpm 12.18.0`：

```bash
git clone https://github.com/Saturn-Universe/Saturn.git
cd Saturn
pnpm install --frozen-lockfile
pnpm build
pnpm link:cli
```

## 3. 验证与升级

```bash
saturn --version              # 查看当前版本
saturn doctor                 # 检查 Node、配置、凭证与已安装 Mode 包
saturn provider test --vision # 发送合成图片验证当前模型的视觉输入能力
saturn update                 # 检查并安装最新版本（TUI 内可用 /update）
```

如需管理多个同类型服务商实例，可用 `saturn provider add --name <实例名>` 创建，用 `saturn provider rename <旧名> <新名>` 重命名并自动保留密钥引用。

### Linux 与 WSL 的临时目录

如果 Host 启动报错提示 `TMPDIR` 的 socket 路径过长，先将 `TMPDIR` 指向路径较短的本机目录，再从同一终端启动 Saturn。在标准 Linux 或 WSL 环境中，可以试用 `TMPDIR=/tmp saturn`。当工作区路径过长或文件系统无法承载 Unix socket 时，Saturn 会尝试在临时目录下建立连接。临时目录路径也过长时，会尝试使用归当前账户所有的短路径。
