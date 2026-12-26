# Spec Delta

## ADDED Requirements

### Requirement: DeepSeek peak status chip on successful Go probes

Each successful OpenCode Go probe SHALL expose DeepSeek peak status as a provider header chip: `DeepSeek Peak` with the `danger` tone, or `DeepSeek Off-Peak` with the `positive` tone. The chip SHALL NOT appear as a metric row or change quota values or reset metadata. A probe that fails, including for a missing Go subscription, SHALL NOT emit the chip.

#### Scenario: Peak status is displayed

- **WHEN** a successful OpenCode Go probe with Go meters runs during a DeepSeek peak window
- **THEN** the OpenCode Go provider header displays a danger-tone chip with text `DeepSeek Peak` and the card body has no Peak Hours metric row

#### Scenario: Off-peak status is displayed

- **WHEN** a successful OpenCode Go probe with Go meters runs outside DeepSeek peak windows
- **THEN** the OpenCode Go provider header displays a positive-tone chip with text `DeepSeek Off-Peak` and the card body has no Peak Hours metric row

#### Scenario: Existing quota metrics are emitted

- **WHEN** a successful OpenCode Go probe emits Session, Weekly, or Monthly quota metrics
- **THEN** adding the DeepSeek peak status chip does not change their usage values, limits, reset timestamps, or period durations

#### Scenario: Missing subscription omits the chip

- **WHEN** the usage API reports no Go subscription
- **THEN** no DeepSeek peak status chip is emitted

#### Scenario: Authentication or usage failure omits the chip

- **WHEN** the OpenCode Go probe throws because authentication or usage is unavailable
- **THEN** no DeepSeek peak status chip is emitted

## REMOVED Requirements

### Requirement: OpenCode Go DeepSeek peak status in the provider header

**Reason**: Replaced by "DeepSeek peak status chip on successful Go probes", which no longer mentions local Go spend.
**Migration**: None. The chip looks and behaves the same.
