# Design

## Context

Checked on 2026-12-26 against the OpenCode `dev` branch and a local v2.0.22 database:

- `credential` has `integration_id`, `value` (JSON), `active`, `time_created`, and `id`. `value` is `{type:"key", key}` or `{type:"oauth", access, refresh, expires, metadata}`.
- A Go login made with `/connect` has `integration_id` `opencode` and `metadata.orgID`. A key imported from v1 keeps `opencode-go`.
- OpenCode picks the row by `active`, then newest. Imported rows have a null `active`.
- OpenCode requests `/zen/go/v1/usage` with the token and `x-opencode-org-id`.
- v2 moved message history from `message` to `session_message`, with a different layout.

## Goals / Non-Goals

**Goals:**
- Work for v1 keys, v2 keys, and v2 sign-ins without new settings.
- Read nothing from OpenCode's database except the login.

**Non-Goals:**
- A separate sign-in inside this app, as OpenUsage has.
- Renewing OpenCode logins.
- Showing the plan name, which needs another undocumented endpoint.

## Decisions

1. **Prefer `opencode-go` over `opencode`.** A dedicated Go key is the more specific choice. CodexBar uses the same order.
2. **Fall back to `auth.json` when the database has no usable login.** v1 installs keep working. *Alternative:* ignore `auth.json` once the table exists, as CodexBar does. Rejected because a leftover key is either valid or gets a clear 401.
3. **Select only the login value, and only for these two integrations.** Other providers' secrets are never loaded.
4. **Do not send an expired OAuth token.** Opening OpenCode renews it, so the error says that.
5. **Remove local spend instead of following the new history layout.** The costs come from OpenCode, so no price table is involved, but each layout change still needs work here. *Alternative:* read both layouts and remove migrated duplicates. This was built and matched real data, then dropped because the project no longer aggregates usage.

## Risks / Trade-offs

- [The database layout is internal and may change] → A missing table or column falls back to `auth.json`, and the errors stay explicit.
- [No live check with a paid account] → Tests use the documented response and the local v2 schema. The docs say the v2 path is unverified.
