# Design

## Context

See proposal.md for motivation. `probeFresh` in `plugins/antigravity/plugin.js` collects candidate tokens (profile databases, cached token, `agy` keyring, API key), removes duplicates by value, and tries each one against Cloud Code. The candidate list holds only token strings, so where a token came from is lost by the time the request is built.

Observed on 2026-12-26 with `agy` 1.6.4 and a unified keyring token, changing only the header:

| Endpoint | Without header | With `X-Aicode-Account-Track: consumer` |
|---|---|---|
| `retrieveUserQuotaSummary` | 403 `SUBSCRIPTION_REQUIRED` | 200, same values as `agy -p "/quota"` |
| `fetchAvailableModels` | 200, 11 models, sampled entries at `remainingFraction: 1` with no reset | 200, 37 models with real quota and reset times |

Both Cloud Code hosts behave the same. The keyring lookup itself still works: the host searches by service `gemini` only, so the account rename from `antigravity` to `antigravity-unified` does not matter.

## Goals / Non-Goals

**Goals:**
- Restore live quota for unified consumer sessions with no user action.
- Leave requests for all other tokens as they are today.

**Non-Goals:**
- Business or enterprise accounts, which other projects report use a different host.
- Rewording the session-expired error for a 403 that is not an expiry.
- Local spend tiles. The newest `agy` conversation database has no `generations` table, which is a separate problem.
- The `agy` local server rejecting requests without a CSRF token. Cloud Code covers that case.

## Decisions

1. **Send the header only for `unified: true` with `auth_method: "consumer"`.** These fields sit next to the token in the keyring entry, so no extra request is needed. *Alternative:* always send the header. Rejected because its effect on older tokens is untested.
2. **Match the token by value when building the request.** If a profile holds the same token, duplicate removal keeps the profile copy, so tracking only the source would drop the header. *Alternative:* turn the candidate list into objects. Rejected as a larger change for the same result.
3. **Build the headers for both endpoints in one helper** so they cannot drift apart.
4. **Keep calling Cloud Code instead of parsing `agy -p "/quota"` output.** The current spec forbids parsing that output, and starting a process on every refresh is heavier.

## Risks / Trade-offs

- [Cloud Code is undocumented and may change its header rules again] → The header lives in one helper, and the snapshot fallback still shows the last reading.
- [A unified token found only in a profile database gets no header] → `agy` writes the keyring entry on sign-in. Extend the rule if such a setup is reported.
