# Spec Delta

## ADDED Requirements

### Requirement: Unified consumer tokens carry the account track

When the `agy` keyring entry is marked as a unified session with the `consumer` auth method, Cloud Code quota requests that use its access token MUST send the header `X-Aicode-Account-Track: consumer`. Cloud Code quota requests that use any other token MUST NOT send that header.

#### Scenario: Unified consumer keyring token

- **WHEN** the keyring entry has `unified: true`, `auth_method: "consumer"`, and an unexpired access token, and no local quota server answers
- **THEN** the Cloud Code `retrieveUserQuotaSummary` request made with that token includes `X-Aicode-Account-Track: consumer`
- **AND** a successful response is shown as live quota without a `Stale` chip or a session-expired error

#### Scenario: Model list fallback uses the same track

- **WHEN** the summary endpoint is unavailable for a unified consumer keyring token and the plugin falls back to `fetchAvailableModels`
- **THEN** that request also includes `X-Aicode-Account-Track: consumer`

#### Scenario: Profile holds the same unified token

- **WHEN** a profile database holds the same unexpired access token as the unified consumer keyring entry
- **THEN** the token is tried once
- **AND** its Cloud Code requests include `X-Aicode-Account-Track: consumer`

#### Scenario: Keyring token is not a unified session

- **WHEN** the keyring entry has no `unified: true` marker
- **THEN** Cloud Code requests made with its access token do not include `X-Aicode-Account-Track`
