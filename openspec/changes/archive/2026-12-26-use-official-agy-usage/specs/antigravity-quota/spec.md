# Spec Delta

## ADDED Requirements

### Requirement: Antigravity quota comes from the official usage command

The Antigravity provider SHALL read quota only by running `agy usage --json` from the installed Antigravity CLI. It MUST NOT read Antigravity credentials, call Google quota endpoints, or contact an Antigravity local server.

#### Scenario: Signed-in CLI reports quota

- **WHEN** `agy` is installed and signed in, and an Antigravity refresh runs
- **THEN** the provider shows the quota that `agy usage --json` reports
- **AND** no Antigravity credential store is read and no HTTP request is made by the provider

#### Scenario: Only the Antigravity app is installed

- **WHEN** the Antigravity app or IDE is running and `agy` is not installed
- **THEN** the provider reports that the Antigravity CLI is required

### Requirement: Usage command is pinned by the host

The host SHALL choose the executable, arguments, and environment of the usage command from the calling plugin's identity. A plugin MUST NOT supply any of them. The run SHALL be time-limited, SHALL NOT start a model turn, and SHALL NOT add files to agy's own log folder. The host MUST NOT log the command's output.

#### Scenario: Antigravity plugin requests usage

- **WHEN** the Antigravity plugin asks the host for CLI usage
- **THEN** the host runs `agy` with its pinned usage arguments and automatic CLI updates disabled

#### Scenario: Another plugin requests usage

- **WHEN** a plugin without a pinned usage command asks the host for CLI usage
- **THEN** the host refuses without starting a process

#### Scenario: Command does not finish

- **WHEN** the command exceeds its time limit
- **THEN** the host stops the whole process group and reports a timeout

### Requirement: Usage buckets map to Antigravity lines

The provider SHALL map bucket IDs `gemini-5h`, `gemini-weekly`, `3p-5h`, and `3p-weekly` to `Session`, `Weekly`, `Claude`, and `Claude Wk`, with five-hour or seven-day periods and the reported reset time. It SHALL ignore unknown buckets and omit a bucket that has no numeric remaining fraction.

#### Scenario: All known buckets are reported

- **WHEN** the report contains the four known buckets
- **THEN** the provider shows `Session`, `Weekly`, `Claude`, and `Claude Wk` in that order

#### Scenario: Unknown bucket is reported

- **WHEN** the report also contains `gemini-argon-wtu-weekly` or another unknown ID
- **THEN** that bucket is ignored and the known lines are unchanged

#### Scenario: No reset is scheduled

- **WHEN** a bucket has no reset time, or one at or before 1970-01-01
- **THEN** its line is shown without a reset time

#### Scenario: Remaining fraction is missing

- **WHEN** a known bucket has no numeric remaining fraction
- **THEN** only that line is omitted, and it is not shown as full or used up

### Requirement: Antigravity failures explain the next step

When no quota can be read, the provider SHALL report whether `agy` is missing, is signed out, or did not return a usable report, and SHALL say what to do next.

#### Scenario: CLI is missing

- **WHEN** `agy` cannot be found
- **THEN** the error says to install `agy` 1.5.22 or later

#### Scenario: CLI is signed out

- **WHEN** `agy` reports that sign-in is required
- **THEN** the error says to run `agy` and sign in
- **AND** no login browser is opened

#### Scenario: CLI returns no usable report

- **WHEN** `agy` fails, times out, or returns an unknown format
- **THEN** the error says to check `agy usage` and the required version

### Requirement: Antigravity keeps a stale display snapshot

After a reading with at least one line, the provider SHALL save a display-only snapshot that contains no credential. When a later refresh fails, it SHALL show the saved lines with a `Stale` chip and the actionable error. A reading without lines MUST NOT overwrite the snapshot.

#### Scenario: Refresh fails after an earlier success

- **WHEN** a refresh fails and a snapshot exists
- **THEN** the card shows the saved lines, a `Stale` chip, and the error

#### Scenario: Refresh fails without a snapshot

- **WHEN** a refresh fails and no snapshot exists
- **THEN** the card shows the error without quota lines

#### Scenario: Snapshot holds a retired line

- **WHEN** the snapshot contains a line the provider no longer maps
- **THEN** that line is not shown

## REMOVED Requirements

### Requirement: Linux Antigravity credentials

**Reason**: Quota comes from the official command, so the plugin needs no credentials.
**Migration**: Install `agy` 1.5.22 or newer and sign in with it.

### Requirement: Linux language-server discovery

**Reason**: Quota no longer comes from the local language server or the `agy` local server.
**Migration**: Install `agy` 1.5.22 or newer. The Antigravity app or IDE alone no longer supplies quota.

### Requirement: Quota output and fallback behavior

**Reason**: Replaced by the requirements for the official usage command and the stale snapshot.
**Migration**: None beyond installing `agy`.

### Requirement: Local conversation spend is optional

**Reason**: Current `agy` conversation databases have no `generations` table, so the tiles are always empty.
**Migration**: None. Saved visibility and order entries for these lines are dropped when settings load.

### Requirement: Official CLI credential wake

**Reason**: Every refresh runs `agy`, which renews its own session.
**Migration**: None. A stored Auto-start agy setting is ignored.

### Requirement: Cloud Code requests use a versioned Antigravity User-Agent

**Reason**: The plugin no longer calls Cloud Code.
**Migration**: None.
