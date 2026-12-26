# Spec Delta

## ADDED Requirements

### Requirement: AUR update follows the GitHub Release

A release run SHALL update `openquotacycle-bin` on the AUR by itself after it has created the GitHub Release. A maintainer SHALL also be able to start the AUR update for an existing release by version number.

#### Scenario: Release succeeds

- **WHEN** a release run creates the GitHub Release for a version
- **THEN** the same run updates `openquotacycle-bin` to that version without a manual step

#### Scenario: Release stops before publication

- **WHEN** a release run fails before the GitHub Release exists
- **THEN** `openquotacycle-bin` stays at its previous version

#### Scenario: AUR update is repeated

- **WHEN** a maintainer starts the AUR update for a version that already has a GitHub Release
- **THEN** `openquotacycle-bin` is updated to that version
- **AND** the GitHub Release does not change
