# Spec Delta

## ADDED Requirements

### Requirement: Thirty-day account window is exposed as Monthly

An account-level window whose `limit_window_seconds` is 2592000 (30 days) SHALL be exposed as exactly one `Monthly` progress line, regardless of API position or `plan_type`. The line SHALL use that window's usage and actual reset time with a 30-day period, and SHALL follow any Session and Weekly lines. `Monthly` SHALL be visible by default.

#### Scenario: Free plan reports only a thirty-day window

- **WHEN** the response has a 30-day `primary_window` and a null `secondary_window`
- **THEN** the plugin emits one `Monthly` line with that window's usage, reset time, and a 30-day period
- **AND** it emits no Session or Weekly line

#### Scenario: Thirty-day window in the secondary position

- **WHEN** `primary_window` is seven days and `secondary_window` is 30 days
- **THEN** the plugin emits one `Weekly` line followed by one `Monthly` line

#### Scenario: Duplicate thirty-day windows collapse

- **WHEN** both account windows are 30 days
- **THEN** the plugin emits exactly one `Monthly` line

#### Scenario: No thirty-day window

- **WHEN** neither account window is 30 days
- **THEN** the plugin emits no `Monthly` line
