# antigravity-quota Specification

## Purpose
Reports Antigravity quota on Linux through the official Antigravity CLI, without using Antigravity credentials.

## Requirements

### Requirement: Unused five-hour windows are Not started

When a recognized five-hour pool (Session or Claude) is present but the quota summary has no reset time, that meter SHALL read `Not started` on the reset label instead of a countdown. The plugin MUST NOT drop a server-provided reset time just because rounded usage is 0%. A started five-hour window MAY still read 0% used after a tiny request.

The Overview meter MUST show that countdown whenever `resetsAt` is parseable. It MUST NOT hide the countdown behind `Not started` when used is 0%. OpenQuota's `isFreshSessionWindow` overlay (`sessionWindow && usedPercent === 0 && future resetsAt`) SHALL NOT be ported. The same rule applies to Claude (`3p-5h`) as to Session (`gemini-5h`). Weekly meters SHALL keep a normal reset countdown whenever a reset time is present.

#### Scenario: Gemini five-hour window has not started

- **WHEN** the quota summary includes `gemini-5h` with no usage and no reset time
- **THEN** the Session line is emitted without inventing a reset instant
- **AND** the visible reset label is `Not started`

#### Scenario: Tiny usage still has a five-hour countdown

- **WHEN** the quota summary includes `gemini-5h` with remaining fraction at or near 1 and a future reset time
- **THEN** the Session line keeps that `resetsAt`
- **AND** the visible reset label is the countdown, not `Not started`

#### Scenario: Claude tiny usage still has a five-hour countdown

- **WHEN** the quota summary includes `3p-5h` with remaining fraction at or near 1 and a future reset time
- **THEN** the Claude line keeps that `resetsAt`
- **AND** the visible reset label is the countdown, not `Not started`

#### Scenario: Overview does not hide a live five-hour countdown at 0%

- **WHEN** a five-hour Session or Claude progress line has used 0 and a parseable future `resetsAt`
- **THEN** the Overview reset label is the countdown
- **AND** it is not `Not started`

#### Scenario: Weekly window still counts down

- **WHEN** the quota summary includes `gemini-weekly` with a reset time
- **THEN** Weekly keeps that countdown even if the five-hour Gemini window has not started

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
