# Tasks

## 1. Remove the Argon weekly line

- [x] 1.1 Remove `gemini-argon-wtu-weekly` from `SUMMARY_BUCKETS` and Argon from the `CLOUD_CODE_USER_AGENT` comment in `plugins/antigravity/plugin.js`, and remove the `Argon Wk` line from `plugins/antigravity/plugin.json`; verify with 1.2.
- [x] 1.2 In `plugins/antigravity/plugin.test.js`, replace the Argon test with one that checks the manifest has no `Argon Wk` line and that a summary containing the old bucket yields only `Session`, `Weekly`, `Claude`, and `Claude Wk`; verify `bunx vitest run plugins/antigravity` passes.
- [x] 1.3 Remove Argon from `README.md` and `docs/providers/antigravity.md`, and list the current Gemini pool models (Neon, Carbon, Helium, Hydrogen); verify a case-insensitive search for `argon` finds nothing in `README.md`, `docs/providers/`, or non-test plugin files.

## 2. Integration checks

- [x] 2.1 Run `bun run bundle:plugins`, then `bunx vitest run`, `bun run typecheck`, `bun run lint`, and `openspec validate remove-antigravity-argon-weekly --strict`; verify all pass, or that any lint failure also exists on `main`.
- [x] 2.2 Open Antigravity on Customize in the running app; verify `Argon Wk` is gone and the other lines keep their order and visibility.

## Workflow follow-up

- Sync the delta into `openspec/specs/antigravity-quota/spec.md` and archive the change after review.
