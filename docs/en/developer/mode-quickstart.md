# First Mode in 5 Minutes

This walkthrough builds a read-only Mode `notes@1`. The Mode manifest controls when the Plugin loads and which tools are granted; the JavaScript plugin entry registers a single tool `notes_status` that always returns the same string. Verification requires no Docker, API keys, or model calls.

## 1. Prepare Your Config Directory

Install or build the CLI first (see [3-Minute Quickstart](/en/guide/quickstart)). Run `saturn config init` in an empty directory to initialize your user config directory (`~/.saturn` by default, or `$SATURN_HOME`).

Create the following layout inside your **config directory** (your workspace can live elsewhere):

```text
config.toml
modes/
  notes/
    mode.toml
    plugin/
      index.mjs
    skills/    # optional
```

From the Saturn source repository root, you can scaffold this automatically (replace `<config-dir>` with the directory printed by `saturn config init`):

```bash
pnpm mode:create notes --output "<config-dir>/modes/notes"
```

If scaffolded automatically, jump straight to Step 4; otherwise create the two files below manually.

## 2. Bind the Plugin in `mode.toml`

Save the following to `modes/notes/mode.toml`. Plugin entry paths resolve relative to `mode.toml`:

```toml
[modes."notes@1"]
display_name = "Notes"
description = "Report whether the notes tool is ready"

[modes."notes@1".tools]
permission_mode = "default"

[modes."notes@1".plugins.notes]
enabled = true
entry = "./plugin/index.mjs"
allowed_tools = ["notes_status"]
read_only_tools = ["notes_status"]
```

## 3. Implement the Tool

Save the following to `modes/notes/plugin/index.mjs`. Ensure `source.sourceId` matches the plugin `id`:

```js
export default {
  id: 'notes',
  version: '0.1.0',
  kind: 'saturn-registrar',
  apiVersion: 1,
  setup(api) {
    api.registerTool(
      {
        name: 'notes_status',
        version: '1',
        source: { kind: 'plugin', sourceId: 'notes' },
        description: 'Report whether the notes tool is ready.',
        inputSchema: { type: 'object', properties: {}, additionalProperties: false },
        effects: 'read',
        supportsIdempotencyKey: true,
        supportsReconcile: false,
        concurrency: 'parallel',
        timeoutMs: 1000,
      },
      {
        async invoke() {
          return {
            effect: 'none',
            outcome: { status: 'success', content: [{ type: 'text', text: 'Notes is ready.' }] },
          };
        },
      },
    );
  },
};
```

## 4. Verify the Host Loads Your Plugin

Open a terminal in an empty workspace and run:

```sh
saturn config check
saturn host --mode notes@1
```

In a second terminal in the same workspace:

```sh
saturn status --json
saturn shutdown --json
```

Check that `result.activeMode.ref` is `notes@1` and that `result.plugins` reports `notes` as `active`. Once a model provider is configured, start `saturn --mode notes@1` and ask it to invoke `notes_status` — expected tool output: `Notes is ready.`

## Troubleshooting

- **`INVALID_PLUGIN_TOOL_SOURCE`**: verify `source.sourceId` matches `id` in `index.mjs`.
- **`PLUGIN_TRUST_REQUIRED`**: executable plugin bindings are only permitted in `$SATURN_HOME/modes/`, `~/.saturn/config.toml`, or an explicit `--config` file (never workspace `.saturn/config.toml`).

::: warning Security Notice
Plugins execute in-process inside the Host. Always review plugin code before loading third-party Mode bundles.
:::

Continue to the full [Mode Development Guide](/en/developer/mode-development).
