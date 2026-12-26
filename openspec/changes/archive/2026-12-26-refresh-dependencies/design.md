# Design

## Context

The release workflow installs a Tauri CLI from the `feat/truly-portable-appimage` branch, which is already at 2.13.0. That CLI refuses to build when the Rust and JavaScript Tauri packages have different minor versions.

## Goals / Non-Goals

**Goals:**
- Keep the Rust and JavaScript Tauri packages on the same minor version.
- Keep the same release files as v0.3.2.

**Non-Goals:**
- Replacing the vendored `ksni` with Tauri's new `linux-ksni` feature.
- Removing the vendored `oo7` patch. Other tools that use go-keyring still need it.

## Decisions

1. **Move to Tauri 2.13 now.** *Alternative:* pin the JavaScript packages to 2.12. Rejected because the project gets little maintenance time, and the move needs only one code change.
2. **List the bundle targets explicitly**, so a new Tauri version cannot add release files by itself.
3. **Leave major tooling upgrades out.** They affect only development and tests.

## Risks / Trade-offs

- [GTK, WebKit, and window handling all change underneath] → Check the window, tray, and settings in a real Plasma Wayland session, not only in automated tests.
- [The release workflow cannot be run locally] → Its CLI version was checked. The first real run is the next release.
