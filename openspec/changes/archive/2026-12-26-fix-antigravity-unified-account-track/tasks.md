# Tasks

The working tree already contains an uncommitted implementation of 1.1–1.3. Check each task against the spec before ticking it.

## 1. Account track header

- [x] 1.1 In `plugins/antigravity/plugin.js`, read `unified` and `auth_method` from the keyring entry and send `X-Aicode-Account-Track: consumer` on both Cloud Code endpoints when the token matches a unified consumer entry; verify with 1.2.
- [x] 1.2 In `plugins/antigravity/plugin.test.js`, cover all four spec scenarios, including the `fetchAvailableModels` fallback; verify `bunx vitest run plugins/antigravity` passes.
- [x] 1.3 In `docs/providers/antigravity.md`, document the `antigravity-unified` keyring entry and the header on both endpoints; verify the text matches the code.
- [x] 1.4 Audit the change against the redaction lists in `src-tauri/src/plugin_engine/host_api.rs`; verify that no token, email, or keyring value reaches the logs.

## 2. Integration checks

- [x] 2.1 Run `bun run bundle:plugins`, then `bunx vitest run`, `bun run typecheck`, `bun run lint`, and `openspec validate fix-antigravity-unified-account-track --strict`; verify all pass, or that any lint failure also exists on `main`.
- [x] 2.2 Start the app with the updated plugin; verify the Antigravity card shows live values matching `agy -p "/quota"` with no `Stale` chip.

## Workflow follow-up

- Sync the delta into `openspec/specs/antigravity-quota/spec.md` and archive the change after review.
