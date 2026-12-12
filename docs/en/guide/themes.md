# Terminal themes

Use the npm `dev` channel ([installation guide](./quickstart)). Run `/theme list` in the full-screen TUI and use the arrow keys to preview the entire workspace. Press Enter to apply the preview or Esc to restore the previous colors. Run `/theme --save` to keep your choice. Remote sessions also use the files on your client.

## Make your own theme

1. Run `/theme export harbor`. This writes both palettes to `themes/harbor.toml` under `~/.saturn` (`$HOME/.saturn` in PowerShell), or under `SATURN_HOME` if set. Export leaves existing files untouched.
2. Edit the file. Replace its contents with the short example below or use the [full Harbor example](https://github.com/Saturn-Universe/Saturn/blob/main/theme.example.toml).
3. Run `/theme reload` and then `/theme harbor --save`. After editing an active theme, just run `/theme reload`.

```toml
version = 1
name = "Harbor"

[dark]
background = "#112129"
accent = "#efc287"
secondary = "#7cd9ce"

[dark.footer]
background = "transparent"

[light]
background = "#f0eee5"
accent = "#854410"
secondary = "#006561"
```

The filename without `.toml` is the ID used in commands. The picker displays `name`. Start an ID with a lowercase ASCII letter or digit. You can include dots, hyphens and underscores, but the last character cannot be a dot. Reserved IDs are `saturn`, `light`, `dark`, `list`, `reload`, `reset` and `export`.

## Commands

| Command | Action |
| --- | --- |
| `/theme` | Toggle light and dark within the current theme. |
| `/theme light` or `/theme dark` | Choose an appearance and keep the theme. |
| `/theme list` | Preview installed themes. |
| `/theme harbor` | Apply Harbor for this TUI session. |
| `/theme --save` | Save the active theme and appearance. You can also append `--save` to a theme ID, appearance or `reset`. |
| `/theme reset` | Use the built-in Saturn palette with the current appearance. Files are kept. |
| `/theme export my-theme` | Export the complete palettes for editing. |
| `/theme reload` | Rescan files and reread preferences. Explicit choices in this session take precedence. |

A failed reload leaves the active palette intact. If the saved theme is missing at startup, Saturn uses its built-in colors. Export and reload work even when terminal colors are disabled. Saturn reads edits on reload without a background file watcher.

## Color fields

Set `version = 1`. Optional metadata fields `name`, `author` and `description` take single-line strings. Supply at least one of `[dark]` and `[light]`. Only specify the colors you want to change. Removing a field from an exported palette restores inheritance.

| Section | Fields |
| --- | --- |
| Base | `background`、`foreground`、`muted`、`accent`、`secondary`、`highlight` |
| `status` | `success`、`error`、`warning`、`thinking` |
| `timeline` | `user_background`、`user_accent`、`assistant`、`code` |
| `composer` | `border`、`prompt`、`placeholder` |
| `sidebar` | `divider`、`active_background`、`active_foreground` |
| `footer` | `background`、`foreground` |
| `logo` | `planet_highlight`、`planet`、`planet_shadow`、`ring`、`ring_highlight`、`glint`、`wordmark` |

Use `"#RRGGBB"` for true color. For example, `[dark.composer]` inherits its border color from `[dark]`'s `accent`. Set the user message, selected sidebar row or footer background to `"transparent"` to use the main background. To turn off animation, set `SATURN_REDUCED_MOTION=1` before starting Saturn.

## Per-terminal preferences {#preferences}

Create `tui.toml` in your configuration directory. This example assumes you have installed Harbor. Omit sections for terminals you do not use.

```toml
theme = "harbor"
appearance = "auto"
color_depth = "auto"
follow_mode_theme = false

[terminals.WindowsTerminal]
appearance = "dark"
color_depth = "truecolor"

[terminals.Termius]
theme = "saturn"
color_depth = "ansi16"
```

Saturn uses `WindowsTerminal` when `WT_SESSION` is set and otherwise matches `TERM_PROGRAM`. Fields in a matching section override global fields. If that section already exists, `--save` writes there. Otherwise it updates global preferences. Saving rewrites `tui.toml` and discards its comments. Keep palette notes in the theme file.

Set `appearance` to `light`, `dark` or `auto`. Automatic appearance uses the background index in `COLORFGBG` and defaults to dark. Set `color_depth` to `truecolor`, `ansi16` or `auto`. Automatic depth uses true color with a 16-color fallback for Termius WinPTY on Windows.

The terminal supplies the actual RGB values for ANSI colors. Append a separate palette to the same file to set the 16-color roles.

```toml
[dark.ansi16]
background = "black"
foreground = "white"
accent = "brightYellow"
secondary = "cyan"

[dark.ansi16.footer]
background = "transparent"
```

Use `black`, `red`, `green`, `yellow`, `blue`, `magenta`, `cyan`, `white` and their bright variants, such as `brightBlue` and `brightWhite`. Missing roles use the built-in ANSI palette. To tune colors for one terminal, copy the theme, edit the ANSI palette and select that copy in the terminal's section in `tui.toml`.

## Bundle themes with a Mode {#mode-themes}

Place files in `themes/` next to `mode.toml`. Each Mode ref declared in the bundle can access these files.

```text
notes/
  mode.toml
  themes/
    harbor.toml
```

Recommend a theme by its filename without the extension in `mode.toml`.

```toml
[modes."notes@1"]
display_name = "Notes"

[modes."notes@1".tui]
theme = "harbor"
```

Run `saturn mode check ./notes` and `saturn mode install ./notes`. In an open TUI, run `/theme reload` and then `/theme notes@1/harbor`. Removing the Mode also removes its themes. To keep one, apply it and export a copy first.

Automatic switching is off by default. With `follow_mode_theme = true` in `tui.toml`, a Mode recommendation takes precedence over terminal and global preferences. Switching to a Mode without a recommendation restores your preference. Selecting or resetting a theme pins that choice for the rest of this TUI session. Switching only light or dark keeps automatic switching active.

## Share a theme

Share the `.toml` file with light and dark screenshots and the terminal names and color depths you tested. Check code blocks, CJK text, errors, selections and narrow windows. To install a shared theme, copy the file into `themes/` and run `/theme reload`. Standalone themes need no plugin.
