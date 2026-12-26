# Tasks

## 1. Login

- [x] 1.1 In `plugins/opencode-go/plugin.js`, read the selected login from the v2 `credential` table with the `auth.json` fallback, send `x-opencode-org-id`, and handle an expired sign-in; verify with 1.2.
- [x] 1.2 Add tests for v2 key and OAuth logins, the selection order, expiry, the fallback, and that the query names only the two OpenCode integrations; verify `bunx vitest run plugins/opencode-go` passes.

## 2. Remove local spend

- [x] 2.1 Remove the history scan and the Today, Yesterday, and Last 30 Days lines from the plugin and its manifest; verify a test shows that the plugin queries only the `credential` table.

## 3. Docs and integration checks

- [x] 3.1 Update `docs/providers/opencode-go.md` and `README.md` for the v2 login and the removed lines, and say that the v2 path is untested on a paid account; verify no doc describes local spend for OpenCode Go.
- [x] 3.2 Run `bun run bundle:plugins`, `bunx vitest run`, `bun run typecheck`, `bun run lint`, and `openspec validate support-opencode-v2 --strict`; verify all pass.

## Workflow follow-up

- Sync the deltas into the three main specs and archive the change after review.
