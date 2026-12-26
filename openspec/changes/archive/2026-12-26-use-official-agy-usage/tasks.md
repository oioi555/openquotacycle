# Tasks

## 1. Host command

- [x] 1.1 Split the raw process runner out of `run_bounded_env` in `src-tauri/src/window_starter.rs`; verify the existing Window Starter tests still pass.
- [x] 1.2 Add `src-tauri/src/cli_usage.rs` with the pinned `agy` command and expose it as `ctx.host.cli.readUsage()`; verify Rust tests cover the pinned arguments and environment, an unknown plugin, a missing executable, separate stdout and stderr, and a timeout.

## 2. Antigravity plugin

- [x] 2.1 Replace `plugins/antigravity/plugin.js` with the usage-command reader and the snapshot fallback, and remove the three spend lines from `plugin.json`; verify with 2.2.
- [x] 2.2 Rewrite `plugins/antigravity/plugin.test.js` for every spec scenario the plugin owns, including one that asserts no keychain, SQLite, or HTTP call; verify `bunx vitest run plugins/antigravity` passes.
- [x] 2.3 Remove the unused `ls` host API; verify no plugin references `host.ls` and Rust builds without warnings.

## 3. Wake removal

- [x] 3.1 Remove Antigravity from `credential_wake.rs` and its tests; verify the Grok wake tests pass.
- [x] 3.2 Remove Auto-start agy and Start agy from settings, Customize, Overview, and the wake helper and controller, and rename the helper to `credential-wake.ts`; verify the frontend tests and `bun run typecheck` pass and the Grok behavior is unchanged.

## 4. Docs

- [x] 4.1 Rewrite `docs/providers/antigravity.md`, and update `docs/window-starter.md` and `README.md`; verify they no longer mention Cloud Code, the keyring, or Auto-start agy for Antigravity.

## 5. Integration checks

- [x] 5.1 Run `bun run bundle:plugins`, `cargo test`, `bunx vitest run`, `bun run typecheck`, `bun run lint`, and `openspec validate use-official-agy-usage --strict`; verify all pass.
- [x] 5.2 Build and start the app; verify the Antigravity card matches `agy usage`, Customize shows no Auto-start agy, and agy's log folder does not grow.

## Workflow follow-up

- Archive `fix-antigravity-unified-account-track` without syncing its spec.
- Sync and archive this change after `remove-antigravity-argon-weekly`.
