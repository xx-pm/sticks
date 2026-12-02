# Sticks

Sticks is a simple macOS sticky notes app with Notion-style slash commands. Open a note on your desktop, type `/`, and pick what to insert.

![A Sticks note on macOS with the slash command menu open](docs/sticks-slash-menu.png)

## Features

- Keep multiple notes open in movable, resizable desktop windows.
- Format selected text with a floating toolbar, add links, and paste, drop, or resize images.
- Work offline with automatic local saves. Sticks remembers your window layout and lets you reopen closed notes from the note menu.
- Switch between light and dark mode and choose whether Sticks opens at login.
- Press **⌘N** in Sticks to create a note or **⌥⌘Q** from any app to bring your notes to the front.

## Slash commands

Type `/` in a note to open the menu. Keep typing to filter it, then use **↑** and **↓** to select a command and **Enter** to run it. You can also click a command.

| Type | Action |
| --- | --- |
| `/text` | Plain paragraph |
| `/h1`, `/h2`, `/h3` | Heading levels 1–3 |
| `/ul`, `/ol` | Bulleted or numbered list |
| `/todo` | Checklist with clickable checkboxes |
| `/quote` | Block quote |
| `/code` | Code block |
| `/divider` | Horizontal divider |
| `/new` | Open another sticky note |

## Run from source

Install [Bun](https://bun.sh/), [Rust](https://www.rust-lang.org/tools/install), and the [Xcode Command Line Tools](https://v2.tauri.app/start/prerequisites/#macos) on macOS. Then run these commands from the repository root.

```sh
bun install --frozen-lockfile
bun run tauri dev
```

To build a macOS app bundle locally, run `bun run tauri build --bundles app`. The bundle is created under `src-tauri/target/release/bundle/macos/`.

## License

Sticks is available under the [MIT License](LICENSE).
