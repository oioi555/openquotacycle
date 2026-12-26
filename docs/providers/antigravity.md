# Antigravity

Shows the quota that Google's own command, `agy usage --json`, reports.

## Requirements

- Antigravity CLI (`agy`) 1.5.22 or later, found on `PATH`, in `~/.local/bin`, or in `/usr/local/bin`.
- Signed in with a Google account. Run `agy` once in a terminal to sign in. The usage command is not available when `agy` uses a Gemini API key.

The Antigravity app or IDE alone does not supply quota.

## Data source

OpenQuotaCycle runs the official `agy` command and shows what it returns. Sign-in and session renewal are handled by `agy`. OpenQuotaCycle does not read Antigravity credentials, contact a local Antigravity server, or send requests to Google itself.

## Command

The host runs one fixed command. The plugin cannot change it.

```text
agy --log-file <plugin data dir>/agy-usage.log usage --json
```

- `AGY_CLI_DISABLE_AUTO_UPDATE=true` is set for this run only.
- `--log-file` reuses one file. Without it, every refresh would add a file to agy's own log folder.
- The run stops after 60 seconds. It takes about 4 seconds, uses no quota, and creates no conversation.
- `agy` renews its own session during the run.
- The host logs only the status and duration, never the output.

## Lines

Fields read from the report: `command.data.groups[].buckets[]` with `id`, `remaining_fraction`, and `reset_time`.

| Bucket ID | Label | Window |
|---|---|---|
| `gemini-5h` | Session | 5 hours |
| `gemini-weekly` | Weekly | 7 days |
| `3p-5h` | Claude | 5 hours |
| `3p-weekly` | Claude Wk | 7 days |

Gemini Neon, Carbon, Helium, and Hydrogen share the Gemini pool. Claude models share the `3p` pool. Other bucket IDs are ignored. A bucket without a numeric `remaining_fraction` is omitted, not shown as full or used up.

A 5-hour window keeps its reset time even at 0% used, because a small request can start the window without changing the rounded value. `Not started` appears only when there is no reset time. `agy` reports a 1970 date when no reset is scheduled, and that counts as no reset time.

The report does not include the plan name.

## Errors and stale data

| Message starts with | Meaning |
|---|---|
| Antigravity CLI not found | Install `agy` 1.5.22 or later |
| Not signed in to Antigravity | Run `agy` in a terminal and sign in |
| Antigravity usage unavailable | Run `agy usage` in a terminal to see the cause. An older `agy` does not have this command |

When a refresh fails, the card shows the last reading with a `Stale` chip and the error. That reading is stored as `quota-snapshot.json` in the plugin data directory and contains no credential.

## Window Starter

The optional [Window Starter](../window-starter.md) can start the Session and Claude 5-hour windows through `agy`. Both are off by default. Session uses `--model gemini-helium-low`, and Claude uses `--model claude-sonnet-5-5-low`. OpenQuotaCycle does not pass `--dangerously-skip-permissions`.

## References

- [`agy usage`](https://antigravity.google/docs/cli/commands/usage/)
