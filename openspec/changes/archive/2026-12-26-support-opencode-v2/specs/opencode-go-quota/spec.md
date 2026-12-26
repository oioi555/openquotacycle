# Spec Delta

## ADDED Requirements

### Requirement: OpenCode v2 logins are accepted

The provider SHALL accept an API key or an OAuth sign-in stored by OpenCode v2 for the `opencode-go` or `opencode` integration, preferring `opencode-go`. Among several logins for one integration it SHALL use the active one, else the newest. When the login names a workspace, the request SHALL include it as `x-opencode-org-id`.

#### Scenario: Signed in with OpenCode v2

- **WHEN** the login database holds an unexpired OAuth sign-in for `opencode` with a workspace
- **THEN** the usage request uses its access token and sends the workspace ID

#### Scenario: Several logins exist

- **WHEN** one integration has an older active login and a newer inactive one
- **THEN** the active login is used

#### Scenario: Sign-in has expired

- **WHEN** the selected OAuth sign-in is expired
- **THEN** no usage request is sent
- **AND** the error says to open OpenCode to renew the sign-in

#### Scenario: Other logins are left alone

- **WHEN** the login database also holds logins for other providers
- **THEN** the provider does not read them

## MODIFIED Requirements

### Requirement: Authenticated usage API is the quota source of truth

The OpenCode Go provider SHALL request `GET https://opencode.ai/zen/go/v1/usage` with an `Authorization: Bearer <key>` header. The credential SHALL be OpenCode's own login in the resolved data directory: the v2 login database first, then the `opencode-go.key` entry in `auth.json`. The provider SHALL NOT introduce another credential store, change or renew a login, or log a credential.

#### Scenario: Existing OpenCode Go key is available

- **WHEN** the login database has no usable OpenCode login and `auth.json` contains a non-empty `opencode-go.key`
- **THEN** the provider requests the fixed HTTPS usage endpoint with that key as a Bearer credential
- **AND** the provider does not query local SQLite costs to calculate quota

#### Scenario: OpenCode Go key is unavailable

- **WHEN** neither the login database nor the auth file has a usable login
- **THEN** the provider throws an authentication error
- **AND** it does not emit a Status badge
- **AND** it does not display a locally estimated quota

### Requirement: Invalid responses fail closed

The provider SHALL treat a non-2xx response other than a 403 `EntitlementError`, a 401, a network failure, invalid JSON, missing Go window, unsupported status, non-numeric/non-finite percent, or invalid `resetsAt` as unavailable for the Go meters. It SHALL NOT silently fall back to local dollar estimates or manual correction data for those meters.

#### Scenario: Authentication or transport failure

- **WHEN** the usage request returns 401, another non-success status that is not a 403 `EntitlementError`, or a network error
- **THEN** the provider shows an unavailable status for the Go meters
- **AND** the last successful OpenCode Go quota is not reused by the provider

#### Scenario: Incomplete or malformed window

- **WHEN** any required Go window lacks an allowed status (`ok` or `rate-limited`), finite numeric percent, or timezone-qualified ISO-8601 `resetsAt`
- **THEN** the provider shows an unavailable status for the Go meters

## REMOVED Requirements

### Requirement: Local Go spend tiles

**Reason**: The project no longer aggregates local usage history, and OpenCode v2 changed the history layout.
**Migration**: None. Saved entries for Today, Yesterday, and Last 30 Days are dropped when settings load.
