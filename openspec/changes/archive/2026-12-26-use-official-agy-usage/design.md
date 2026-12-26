# Design

## Context

Measured with `agy` 1.6.4 on Linux:

- `agy usage --json` takes about 4 seconds, uses 0 tokens, and creates no conversation.
- It returns `command.data.groups[].buckets[]` with `id`, `remaining_fraction`, and an optional `reset_time`. The bucket IDs match the ones the plugin already maps.
- Signed out, it exits 1 within a second, prints "Please sign in to view account usage", and opens no browser.
- Each run writes a new file to agy's log folder unless `--log-file` is given. With a fixed path, the file is overwritten.

Plugins run in QuickJS and cannot start processes today.

## Goals / Non-Goals

**Goals:**
- Use only the documented command.
- Keep the labels, reset behavior, and stale snapshot that users see now.

**Non-Goals:**
- A fallback for users without `agy`. The official command is the only source.
- Showing the plan name, which the command does not report.
- Parsing the new conversation database format, which stores undocumented binary data.

## Decisions

1. **The host pins the command by plugin id.** `ctx.host.cli.readUsage()` takes no arguments, and only `antigravity` has an entry. *Alternative:* a general `exec` for plugins. Rejected because it would let any plugin run anything.
2. **Run `agy --log-file <plugin data dir>/agy-usage.log usage --json`** with `AGY_CLI_DISABLE_AUTO_UPDATE=true`, in the plugin data directory, with a 60-second limit. The fixed log path stops a 5-minute refresh from adding hundreds of files a day.
3. **Share one process runner.** Window Starter's runner already handles timeouts and process groups, but it redacts and truncates output. Split out the raw part and reuse it.
4. **The host never logs the command output**, only its status and duration. The plugin uses stderr only to recognize the signed-out case.
5. **Remove the Antigravity wake path.** It existed to renew a token for Cloud Code, and nothing needs that now.
6. **Remove the `ls` host API**, because only the Antigravity plugin used it.

## Risks / Trade-offs

- [Users with only the app or IDE lose quota] → The error says to install `agy`, and the release notes list this as a breaking change.
- [A refresh takes seconds instead of milliseconds and starts a process every interval] → Probes already run in the background, and the last reading stays visible.
- [The JSON format is not formally documented] → Unknown shapes fail with a clear error, and the last reading is shown as `Stale`.
