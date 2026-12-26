# Proposal

## Why

On a free ChatGPT plan, the Codex card shows no usage. The API reports a single 30-day window for that plan, and the plugin keeps only 5-hour and 7-day windows.

Observed on 2026-12-26 with a free account: `rate_limit.primary_window` has `limit_window_seconds: 2592000`, and `secondary_window` is null.

## What Changes

- Show a 30-day account window as a `Monthly` line with its usage and reset time. OpenCode Go already uses the same label.
- Keep the existing rules: windows are classified by duration, never by position or plan, and other unknown durations stay hidden.
- Window Starter and Timeline do not change. A free account has no 5-hour window to start, and Timeline plots only 5-hour and weekly windows.

## Capabilities

### New Capabilities
<!-- none -->

### Modified Capabilities
- `codex-account-quota`: a 30-day account window is exposed as `Monthly`.

## Impact

- `plugins/codex/plugin.js`, `plugin.json`, and `plugin.test.js`.
- `docs/providers/codex.md` and `README.md`.
- Paid accounts see no new row on the card, because the API does not report a 30-day window for them. `Monthly` does appear in the Codex list on Customize for everyone.
