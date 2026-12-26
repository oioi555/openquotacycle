# Proposal

## Why

OpenCode v2 signs in through `/connect` and stores the login in `opencode.db`, not in `auth.json`. The OpenCode Go plugin reads only `auth.json`, so anyone who signed in with v2 sees `Authentication unavailable`.

The plugin also adds up spend from OpenCode's local message history. v2 moved that history, which is one more format to follow. Local spend aggregation was dropped for Claude and Codex in September 2026 to keep the project focused on quotas and Window Starter, and OpenCode Go is the last provider that still does it.

## What Changes

- Read the OpenCode login from the v2 `credential` table first, then fall back to `opencode-go.key` in `auth.json`.
- Send the workspace header that OpenCode sends when the login names a workspace.
- Report an expired OpenCode login as its own error. The plugin never renews it.
- **BREAKING** Remove Today, Yesterday, and Last 30 Days from OpenCode Go. No provider builds these lines from local history any more.

## Capabilities

### New Capabilities
<!-- none -->

### Modified Capabilities
- `opencode-go-quota`: accept v2 logins and remove local spend.
- `opencode-go-peak-hours`: drop the cases that mention local spend.
- `plugin-ccusage`: extend the rule against local spend aggregation to every provider.

## Impact

- `plugins/opencode-go/` (`plugin.js`, `plugin.json`, `plugin.test.js`), `docs/providers/opencode-go.md`, and `README.md`.
- OpenRouter keeps its Today line, because the OpenRouter API reports that value directly.
- Saved visibility and order entries for the removed lines are dropped when settings load.
- Not tested against a paid account: no Go subscription is available. The request follows OpenCode's own source, and the response format follows its [official documentation](https://opencode.ai/v2/docs/console/go).
- The plan label stays `Go`. The usage API does not say whether the plan is Go, Go Plus, or Go Teams.
