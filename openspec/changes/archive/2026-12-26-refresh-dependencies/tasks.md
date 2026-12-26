# Tasks

## 1. Update

- [x] 1.1 Run `bun update`; verify that no package crosses its allowed range and `bun audit` drops from 41 to 34 findings.
- [x] 1.2 Move `tauri` to 2.13, `tauri-build` to 2.8, and `gtk` and `gdkx11` to 0.19 in `src-tauri/Cargo.toml`, run `cargo update`, and adapt `src-tauri/src/panel.rs`; verify `cargo test` passes and the Rust and JavaScript Tauri packages share a minor version.
- [x] 1.3 Set the bundle targets in `src-tauri/tauri.conf.json` to deb, rpm, and AppImage; verify the configuration builds.

## 2. Integration checks

- [x] 2.1 Run `bunx vitest run`, `bun run typecheck`, `bun run lint`, `cargo test`, a release build, and `openspec validate refresh-dependencies --strict`; verify all pass.
- [x] 2.2 Run the release build on Plasma Wayland; verify that the window opens, the tray icon is registered and toggles the window, and every enabled provider loads.

## Workflow follow-up

- Archive the change and commit it with its files.
