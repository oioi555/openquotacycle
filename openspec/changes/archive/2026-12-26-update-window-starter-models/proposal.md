# Proposal

## Why

Window Starter cannot start either Antigravity window: both pinned models have left `agy`, which exits with `invalid model selection` for the old Session pin. The Claude pin still works but names a legacy model whose guaranteed availability ended on 2026-10-15. The Codex pin also works but has a successor, and nobody here uses Codex any more, so its retirement would go unnoticed.

All pins, checked 2026-12-26:

| Pin | Status | Action |
|---|---|---|
| Antigravity Session: `gemini-3.8-flash-low` | Rejected by `agy` 1.6.4 | `gemini-helium-low` |
| Antigravity Claude: `claude-sonnet-4-6` | Not in `agy models` | `claude-sonnet-5-5-low` |
| Claude: `claude-haiku-4-5` | [Legacy](https://platform.claude.com/docs/en/models/haiku-4-5/overview), replaced by Haiku 5.5 at a tenth of the base price | `claude-haiku-5-5` |
| Codex, all runners: `gpt-5.6-luna` | Still offered, but the Codex model catalog names `gpt-6-luna` as its upgrade, at [about half the credit rate](https://help.openai.com/en/articles/20001106-codex-rate-card) | `gpt-6-luna` |
| Z.ai via OpenCode, Hermes, Pi: `glm-5.3-flash` | Listed as active for the Coding Plan on models.dev | Keep |
| Z.ai via `zcode` | No model pinned | Keep |

One minimal request with the starter prompt returned `OK` for `gemini-helium-low` and `claude-haiku-5-5`. `claude-sonnet-5-5-low` was checked only against `agy models`, because a request would have started that idle window. `gpt-6-luna` also returned `OK` through Codex CLI 0.180.0 with the pinned flags on a free ChatGPT plan; the OpenCode, Hermes, and Pi pins were checked only against model lists.

## What Changes

- Pin Antigravity Session to `gemini-helium-low` and Antigravity Claude to `claude-sonnet-5-5-low`.
- Pin Claude to `claude-haiku-5-5`. All other flags stay the same.
- Pin Codex to `gpt-6-luna` for the Codex, OpenCode, Hermes, and Pi runners. The Codex catalog requires CLI 0.155.0 or newer for this model, so an older CLI fails to start the window until it is updated.
- Update the copied command and the docs to match.

## Capabilities

### New Capabilities
<!-- none -->

### Modified Capabilities
- `window-starter`: the pin table and the scenarios that name the replaced models.
- `claude-multi-account`: the scenario that names the Claude pin.

## Impact

- `src-tauri/src/window_starter.rs` and `src/lib/window-starter-state.ts`, which must stay in sync, plus their tests.
- `docs/window-starter.md` and the Antigravity, Claude, and Codex pages in `docs/providers/`.
- Settings and past attempt logs are unchanged. Old log entries keep the command that actually ran.
