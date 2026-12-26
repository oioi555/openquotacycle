# Proposal

## Why

`agy usage --json` is the documented command for Antigravity quota. It returns the same quota buckets that the plugin shows today, and `agy` renews its own session.

## What Changes

- **BREAKING** Read Antigravity quota only from `agy usage --json`. `agy` 1.5.22 or newer must be installed and signed in. The Antigravity app or IDE alone no longer supplies quota.
- Stop reading Antigravity credentials (keyring, `state.vscdb`, cached token) and stop calling Cloud Code and the local language server.
- Add a host function that runs a fixed usage command for the calling plugin. Plugins cannot choose the executable or its arguments.
- Remove Auto-start agy and Start agy. Every refresh now goes through `agy`, which renews its own session. The Grok equivalents stay.
- Remove Today, Yesterday, and Last 30 Days from Antigravity. Current `agy` databases have no `generations` table, so these lines are always empty.
- Show specific errors when `agy` is missing, signed out, or too old.

## Capabilities

### New Capabilities
<!-- none -->

### Modified Capabilities
- `antigravity-quota`: the official command becomes the only quota source. The credential, language-server, Cloud Code, credential-wake, and conversation-spend requirements are removed.

## Impact

- Plugin: `plugins/antigravity/` (`plugin.js`, `plugin.json`, `plugin.test.js`) and `plugins/test-helpers.js`.
- Host: new `src-tauri/src/cli_usage.rs`, plus `window_starter.rs` (shared process runner), `credential_wake.rs`, and `plugin_engine/host_api.rs`.
- UI: the wake helper and controller, settings, Overview, and Customize lose their Antigravity parts. A stored `antigravityAgyAutoWake` value is ignored.
- Docs: `docs/providers/antigravity.md`, `docs/window-starter.md`, and `README.md`.
- Supersedes `fix-antigravity-unified-account-track`, which was never released.
