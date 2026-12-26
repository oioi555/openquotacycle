# Proposal

> **Superseded before release** by `use-official-agy-usage`. That change makes the official command the only quota source. Archive this change without syncing its spec.

## Why

After signing in to `agy` again, the Antigravity card stays on `Antigravity session expired` even though `agy` itself works and the subscription is active; restarting the PC does not help. The keyring now holds a unified-session token, and Cloud Code answers `403 SUBSCRIPTION_REQUIRED` to that token unless the request names the consumer account track. The plugin treats every 403 as an expired session, so the user has no way to recover.

## What Changes

- Send `X-Aicode-Account-Track: consumer` on Cloud Code quota requests (`retrieveUserQuotaSummary` and `fetchAvailableModels`) when the bearer token comes from a unified consumer session in the `agy` keyring entry.
- Keep requests for every other token unchanged.
- Document the unified keyring entry and the new header in the Antigravity provider docs.

## Capabilities

### New Capabilities
<!-- none -->

### Modified Capabilities
- `antigravity-quota`: Cloud Code requests made with a unified consumer keyring token MUST carry the consumer account track.

## Impact

- `plugins/antigravity/plugin.js`: keyring credential parsing and Cloud Code request headers.
- `plugins/antigravity/plugin.test.js`: regression tests.
- `docs/providers/antigravity.md`: keyring entry format and Cloud Code headers.
- No change to the Rust host, `plugin.json`, settings, or dependencies.
