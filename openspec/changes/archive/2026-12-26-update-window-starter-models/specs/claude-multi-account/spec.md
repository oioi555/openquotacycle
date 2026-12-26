# Spec Delta

## MODIFIED Requirements

### Requirement: Window Starter runs the account's Claude Code

When starting a window for a non-primary Claude instance, the native host SHALL execute the same `claude` argv as for `claude` with environment `CLAUDE_CONFIG_DIR` set to that instance's directory. For `claude` the host SHALL NOT add or change `CLAUDE_CONFIG_DIR`. The WebView SHALL send only the instance id, runner id, window line, and prompt; it MUST NOT supply the directory or environment. Allowed runners for every Claude instance SHALL be `claude` only. The copied Customize command for a non-primary instance SHALL be prefixed with `CLAUDE_CONFIG_DIR=<POSIX-quoted dir>`.

#### Scenario: Account instance start

- **WHEN** `claude@1234abcd` (directory `~/.claude-b`) becomes eligible
- **THEN** the host runs `claude -p <prompt> --model claude-haiku-5-5 ...` once with `CLAUDE_CONFIG_DIR` set to the absolute `~/.claude-b` path

#### Scenario: Unknown instance id

- **WHEN** the frontend requests a start for `claude@ffffffff` that was not discovered
- **THEN** the host returns unsupported without spawning a process

#### Scenario: Third-party runner rejected for an instance

- **WHEN** a start is requested for `claude@1234abcd` with runner `opencode`
- **THEN** the host returns unsupported without spawning a process
