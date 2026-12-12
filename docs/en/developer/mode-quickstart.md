# First Mode in 5 Minutes

This walkthrough builds a read-only Mode `notes@1`. The Mode manifest controls when the Plugin loads and which tools are granted; the JavaScript plugin entry registers a single tool (named `notes_status` in the manual example) that always returns the same string. Verification requires no Docker, API keys, or model calls.

## 1. Prepare Your Config Directory

Install or build the CLI first (see [3-Minute Quickstart](/en/guide/quickstart)). Run `saturn config init` in an empty directory to initialize your user config directory (`~/.saturn` by default, or `$SATURN_HOME`).

Choose one creation method. For the CLI scaffold, run the following in an empty working directory and go to step 4.

```sh
saturn mode create notes
saturn mode install ./notes
```

From the source repository, run `pnpm mode:create notes --output "<config-dir>/modes/notes"` with the directory printed by `saturn config init` and go to step 4. To write the example by hand, create `modes/notes/plugin/` under the configuration directory and follow steps 2 and 3.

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
saturn mode check
saturn host --mode notes@1
```

In a second terminal in the same workspace:

```sh
saturn status --json
saturn shutdown --json
```

In the status output, verify that `result.activeMode.ref` is `notes@1` and the matching entry in `result.plugins` is `active`. With a provider configured, open `saturn --mode notes@1` and ask it to call the tool in your row.

| Method | Plugin ID | Tool | Tool output |
| --- | --- | --- | --- |
| Manual | `notes` | `notes_status` | `Notes is ready.` |
| `pnpm mode:create notes` | `notes` | `notes_status` | `notes Mode is ready.` |
| `saturn mode create notes` | `notes_helper` | `notes_helper_status` | `notes ready.` |

If `saturn mode check` reports `PLUGIN_CORDIS_INSTANCE_MISMATCH`, compare the two paths in the diagnostic. Use a separate `SATURN_HOME` outside the other installation, initialize it, and install the Mode there. Use the same environment in both terminals.

## Troubleshooting

- **`INVALID_PLUGIN_TOOL_SOURCE`**: verify `source.sourceId` matches `id` in `index.mjs`.
- **`PLUGIN_TRUST_REQUIRED`**: executable plugin bindings are only permitted in `$SATURN_HOME/modes/`, `~/.saturn/config.toml`, or an explicit `--config` file (never workspace `.saturn/config.toml`).

::: warning Security Notice
Plugins execute in-process inside the Host. Always review plugin code before loading third-party Mode bundles.
:::

Continue to the full [Mode Development Guide](/en/developer/mode-development).
