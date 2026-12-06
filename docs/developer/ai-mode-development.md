# 用 AI 实现自定义 Mode（实战指南）

Saturn 的 **Mode Bundle v1** 采用声明式 `mode.toml` + 标准 ESM 插件 + Markdown 提示词，天然非常适合直接交给 **Saturn 自身（`default@1`）** 或其他 AI 编码助手从零生成、校验并迭代。

<SaturnDiagram
  name="saturn-mode-bundle-lifecycle"
  alt="AI 辅助开发 Mode Bundle v1 闭环流程图"
  caption="AI 辅助开发 Mode 的五步闭环：脚手架 → 喂料规范 → AI 生成 → saturn mode check & 单测门禁 → 安装实测"
/>

---

## 第一步：准备最小脚手架与上下文

先创建一个空工作目录（或从 Saturn 源码仓库运行 `pnpm mode:create pr-sec-review` 生成骨架）：

```bash
mkdir pr-sec-review && cd pr-sec-review
git init
saturn --mode default@1
```

::: tip 给 AI 喂哪些上下文效果最好？
在提示词中明确告知 AI 以下 4 个硬边界，基本可以一次性生成通过 `saturn mode check` 的高质量扩展包：
1. **目标工作流边界**：要解决什么安全/工程问题、是否只读、需不需要 Docker / `strict_proxy` 沙箱、需不需要多智能体团队；
2. **Mode Bundle v1 约束**：`[bundle].schema_version = 1`、`min_saturn_version`、外置提示词 `.md` ≤ 16 KiB 且不可与内联 `instructions` 重复；
3. **插件契约**：ESM 导出 `{ id, version, kind: 'saturn-registrar', apiVersion: 1, sdkVersion, setup(api) }`，且 `read_only_tools` / `auto_approve_tools` 必须是 `allowed_tools` 的子集；
4. **验证门禁**：要求 AI 生成完成后自己执行 `saturn mode check .` 和 `node --test`，直到零报错。
:::

---

## 第二步：可直接复用的 Prompt 模板

把下面这段模板贴进 Saturn `default@1`（或你的 AI 编程工具），只需替换尖括号中的领域需求：

```markdown
请在当前目录创建一个符合 Saturn Mode Bundle v1 规范的自定义 Mode 扩展包：

## 需求规格
- Bundle 名称：`pr-sec-review`（Mode ref：`pr-sec-review@1`）
- 目标场景：对当前 Git 仓库的未提交改动或指定分支 diff 执行只读安全审查（重点检查注入、鉴权绕过、密钥硬编码、越权与危险反序列化）
- 角色分工：
  - `main`（Coordinator）：负责划分模块、派发只读 Worker 并汇总最终风险报告
  - `worker`：负责审查单个目录 diff，只能使用只读工具
- 沙箱策略：宿主机只读运行（`backend = "host"`, `scope = "none"`, `permission_mode = "strict"`），禁用 `write_file`、`edit_file`、`apply_patch`、`shell`
- 自定义插件工具（`./plugin/index.mjs`）：
  1. `sec_add_issue`：记录一条带 `file`、`line`、`severity`、`category`、`evidence` 的审查发现（自动审批）
  2. `sec_report`：按严重级别汇总输出 Markdown 审查报告（只读）
  3. 注册 `registerCompletionGuard`：在未产出任何结论前阻止 Run 结束

## 强约束（必须满足）
1. 根目录放 `mode.toml`，声明 `[bundle]`（`schema_version = 1`、`min_saturn_version = "0.1.3-dev.13"`）与 `[modes."pr-sec-review@1"]`；
2. 提示词拆分为 `prompts/instructions.md` 和 `prompts/worker.md`，用 `instructions_file` / `text_file` 引用，不得同时写内联 `instructions`；
3. 插件导出 `kind: 'saturn-registrar'`, `apiVersion: 1`，无第三方 npm 依赖（仅使用 Node.js 26 内置模块）；
4. `read_only_tools` 与 `auto_approve_tools` 必须是 `allowed_tools` 的子集；
5. 编写 `test/plugin.test.mjs`（使用 `node:test` + `node:assert/strict`）覆盖工具调用与 Completion Guard；
6. 全部写完后，依次运行 `saturn mode check .` 和 `node --test`，修复任何报错直到全部通过。
```

---

## 第三步：AI 生成与自校验实录

在 Saturn `default@1` 中发送上述 Prompt 后，典型的执行轨迹如下：

### 1. AI 生成完整目录结构

```text
pr-sec-review/
├── mode.toml
├── prompts/
│   ├── instructions.md
│   └── worker.md
├── plugin/
│   └── index.mjs
├── skills/
│   └── owasp-diff-checklist/
│       └── SKILL.md
└── test/
    └── plugin.test.mjs
```

### 2. AI 自动执行静态校验与单测

```bash
# 离线校验 Mode Bundle v1 schema、提示词文件安全边界、工具授权子集与插件入口
saturn mode check .

# 运行插件单元测试
node --test test/plugin.test.mjs
```

如果 `saturn mode check .` 报出诸如：
- `Invalid mode.toml: read_only_tools must be a subset of allowed_tools`
- `instructions and instructions_file are mutually exclusive`
- `sandbox.readonly_mounts.0.container_path must normalize under /readonly/`

AI 会直接根据精确报错定位并修正 `mode.toml`，再次验证通过。

### 3. 本地安装与真实项目试跑

```bash
# 安装到 $SATURN_HOME/modes/pr-sec-review
saturn mode install . --force

# 确认已被 Host 发现
saturn mode list

# 切到任意待审项目目录，启动刚生成的 Mode
cd /path/to/your-app
saturn --mode pr-sec-review@1
```

进入 TUI 后输入：

> 审查当前仓库 `src/auth/` 目录的鉴权与会话处理代码，用 `sec_add_issue` 记录风险并输出最终报告。

---

## 第四步：进阶迭代——让 AI 为 Mode 加上沙箱与看板

基础版跑通后，可以直接在原会话继续追问 AI 迭代高阶能力：

- **加上严格出站 Docker 沙箱**：
  > 把 `pr-sec-review@1` 升级为 `per_run_and_worker` Docker 沙箱，`network = "strict_proxy"`，只允许访问 `api.osv.dev:443`，并同步更新 `mode.toml` 与单测。
- **加上 Worker 独立低成本模型路由**：
  > 为 `[modes."pr-sec-review@1".worker]` 绑定较轻量的模型路由，并设置单 Worker `max_total_tokens = 80000`、`max_turns = 12`。
- **加上结构化人工确认（`ask_operator`）**：
  > 在 `prompts/instructions.md` 中约定：遇到疑似误报或需要业务方确认信任边界时，调用 `ask_operator`（`kind: "choice"`）请操作者确认后再定级。

---

## 第五步：AI 生成 Mode 常见避坑清单

| 常见坑点 | 原因 | 正确做法 |
| --- | --- | --- |
| `mode check` 报字段重复 | 同时写了 `[modes."x@1"]` 顶层 `allowed_tools` 和 `[modes."x@1".tools].allowed_tools` | 统一写在 `[modes."x@1".tools]` 嵌套表内 |
| 插件工具对 Agent 不可见 | 代码里 `registerTool` 了，但 `mode.toml` 没写入 `allowed_tools` | 在 `[modes."x@1".plugins.<id>].allowed_tools` 显式列出工具名 |
| 外部插件加载失败 | 忘记声明 `kind: 'saturn-registrar'` 或 `apiVersion: 1` | 按 `@saturn-universe/plugin-sdk` v1 导出完整元字段 |
| `readonly_mounts` 校验拒绝 | `container_path` 写成了 `/data/rules` | 必须位于 `/readonly/` 下（如 `/readonly/rules`） |
| Worker 卡死无法读代码 | `denied_tools` 误封了 `read_file` / `list_dir` / `search_files` | 只读场景仅禁用写工具（`write_file`/`edit_file`/`apply_patch`/`shell`） |
| 远程协作成员无法写入 | 外部 Mode 默认 `remote_write = false` | 需远程协作时在服务端 `config.toml` 显式覆写 `remote_write = true` |
