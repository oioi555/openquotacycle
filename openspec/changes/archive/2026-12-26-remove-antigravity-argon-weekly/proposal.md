# Proposal

## Why

Antigravity no longer has a separate weekly quota for Gemini 4 Argon, so the `Argon Wk` line can never show data. It still appears as a default-visible item on Customize, in the README, and in the provider docs, where it describes a limit that no longer exists.

Evidence, checked 2026-12-26:

- On a Google AI Pro account, the plan that used to have the separate pool, `retrieveUserQuotaSummary` returns only `gemini-5h`, `gemini-weekly`, `3p-5h`, and `3p-weekly`.
- `agy` 1.6.4 no longer contains the `gemini-argon-wtu-weekly` ID, and `agy models` lists no Argon model.
- A [user report from 2026-11-24](https://dev.to/wassim-azi/antigravity-cli-on-google-ai-pro-argon-now-shares-the-gemini-quota-3omm) says Argon had moved into the shared Gemini pool on Pro.
- [9to5Google, 2026-12-01](https://9to5google.com/2026/12/01/google-antigravity-argon-flash/) reports that Argon and Gemini 3.8 Flash left Antigravity on 2026-11-30.

## What Changes

- Remove the `Argon Wk` line from the Antigravity plugin and its manifest. A `gemini-argon-wtu-weekly` bucket is ignored like any other unknown bucket.
- Keep the versioned `User-Agent`, which the `gemini-*` buckets still need, and drop Argon from its stated reason.
- Remove Argon from the README and provider docs, and update the list of models that share the Gemini pool.

## Capabilities

### New Capabilities
<!-- none -->

### Modified Capabilities
- `antigravity-quota`: remove the separate Argon weekly mapping, and restate why Cloud Code requests need the versioned `User-Agent`.

## Impact

- `plugins/antigravity/plugin.js`, `plugin.json`, and `plugin.test.js`.
- `README.md` and `docs/providers/antigravity.md`.
- Saved settings need no migration: `normalizePluginSettings` already drops visible-line and order entries that the manifest does not declare.
- Not covered: the outdated Window Starter models, which `update-window-starter-models` replaces.
