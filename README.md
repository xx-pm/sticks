# Sticks

Sticks is a macOS app for sticky notes on your desktop. Each note opens in its own movable, resizable window and saves automatically, including its position and size. You can format text, make checklists, and paste or drop images into a note. Notes and images are stored locally, and the app works offline.

- **⌘N** creates a note while Sticks is active.
- **⌥⌘Q** brings your notes to the front. If all notes are closed, it reopens the most recent one.

## Run from source

Install [Bun](https://bun.sh/), [Rust](https://www.rust-lang.org/tools/install), and the [Xcode Command Line Tools](https://v2.tauri.app/start/prerequisites/#macos) on macOS. Then run these commands from the repository root.

```sh
bun install --frozen-lockfile
bun run tauri dev
```

To build a macOS app bundle locally, run `bun run tauri build --bundles app`. The bundle is created under `src-tauri/target/release/bundle/macos/`.

## License

Sticks is available under the [MIT License](LICENSE).
