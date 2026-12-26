# Tasks

## 1. Monthly line

- [x] 1.1 In `plugins/codex/plugin.js`, classify a 2592000-second account window as `Monthly`, and declare the line after `Weekly` in `plugins/codex/plugin.json` with `visibleByDefault: true`; verify with 1.2.
- [x] 1.2 In `plugins/codex/plugin.test.js`, cover all four spec scenarios and the manifest entry; verify `bunx vitest run plugins/codex` passes.
- [x] 1.3 Add the 30-day window to `docs/providers/codex.md` and `monthly` to the Codex line in `README.md`; verify the text matches the code.

## 2. Integration checks

- [x] 2.1 Run `bun run bundle:plugins`, then `cargo test`, `bunx vitest run`, `bun run typecheck`, `bun run lint`, and `openspec validate add-codex-monthly-quota --strict`; verify all pass.
- [x] 2.2 Start the app with a free Codex account; verify the card shows `Monthly` with a reset time that matches the API.

## Workflow follow-up

- Sync the delta into `openspec/specs/codex-account-quota/spec.md` and archive the change after review.
