# Proposal

## Why

Compatible updates have built up since the last refresh on 2026-11-22. `bun audit` reports 41 findings, including `devalue`, which comes with Svelte. On the Rust side, Tauri is held at 2.12 because this project pins GTK 0.18, while Tauri 2.13 needs GTK 0.19. The Tauri JavaScript packages would move to 2.13 on their own, and a build fails when the two sides differ.

## What Changes

- Update JavaScript packages within their current ranges, including Svelte 5.63.0, Vite 8.4.6, and bits-ui 2.24.3.
- Move Tauri to 2.13 on both sides, and move the direct `gtk` and `gdkx11` dependencies to 0.19. This also brings `webkit2gtk` 3, `wry` 0.58, and `glib` 0.22, which fixes an unsound iterator.
- Update the remaining Rust crates within their current ranges, including `tokio`, `rustls`, and `hyper`.
- Adapt the one GTK call whose path changed.
- Set the bundle targets to deb, rpm, and AppImage. In Tauri 2.13, `all` also builds a pacman package, which would compete with the AUR package.

Out of scope: major upgrades of TypeScript 7, ESLint 10, Vitest 5, jsdom 31, jest-dom 8, and `@types/node` 26, and breaking crate updates that Tauri does not require (`zbus`, `rquickjs`, `ashpd`, `aes-gcm`, `base64`, `dirs`).

## Capabilities

### New Capabilities
<!-- none -->

### Modified Capabilities
<!-- none: no behavior changes (skip_specs: true) -->

## Impact

- `package.json`, `bun.lock`, `src-tauri/Cargo.toml`, `src-tauri/Cargo.lock`, `src-tauri/tauri.conf.json`, and one line in `src-tauri/src/panel.rs`.
- Building from source now needs Rust 1.92 or newer.
- `bun audit` drops from 41 findings to 34. The rest are in packages that are used only to build or test, or that need a major upgrade.
