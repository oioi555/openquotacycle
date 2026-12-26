# Tasks

## 1. Update the pins

- [x] 1.1 In `src-tauri/src/window_starter.rs`, pin `claude-haiku-5-5`, `gemini-helium-low`, and `claude-sonnet-5-5-low`, and update `window_starter_tests.rs`; verify `cargo test window_starter` passes in `src-tauri`.
- [x] 1.2 Make the same change in `src/lib/window-starter-state.ts`, and update `window-starter-state.test.ts`, `customize-provider.test.ts`, and `window-starter.test.ts`, including a check of the Antigravity Claude command; verify those three test files pass.
- [x] 1.3 Update the commands and model names in `docs/window-starter.md`, `docs/providers/antigravity.md`, and `docs/providers/claude.md`; verify a search for the three old models finds nothing in `src/`, `src-tauri/src/`, or `docs/window-starter.md` and `docs/providers/`.

- [x] 1.4 Pin `gpt-6-luna` for all four Codex runners in `src-tauri/src/window_starter.rs` and `src/lib/window-starter-state.ts`, and update their tests, `docs/window-starter.md` (including the Codex CLI 0.155.0 minimum), and `docs/providers/codex.md`; verify both test suites pass and that a search for `5.6-luna` or `5.6 Luna` finds nothing in `src/`, `src-tauri/src/`, `docs/window-starter.md`, or `docs/providers/`.

## 2. Integration checks

- [x] 2.1 Run `cargo test`, `bunx vitest run`, `bun run typecheck`, `bun run lint`, and `openspec validate update-window-starter-models --strict`; verify all pass, or that any lint failure also exists on `main`, and that the only OpenSpec warning is the length of the existing "One minimal request" requirement, which the main spec already triggers.
- [x] 2.2 Verify each new Antigravity pin appears in `agy models`, and that `gemini-helium-low` and `claude-haiku-5-5` answer the starter prompt with the pinned flags.

## Workflow follow-up

- Sync the deltas into `openspec/specs/window-starter/spec.md` and `openspec/specs/claude-multi-account/spec.md`, then archive the change after review.
