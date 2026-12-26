# Spec Delta

## MODIFIED Requirements

### Requirement: Claude and Codex omit local token-spend tiles

Claude and Codex probes SHALL NOT emit `Today`, `Yesterday`, or `Last 30 Days` lines from local session logs or a token-usage CLI. No other provider SHALL build such lines from local history. A line whose value a provider's API reports directly MAY use the same label.

#### Scenario: Authenticated Claude probe has no token-spend tiles

- **WHEN** an authenticated Claude probe completes successfully with Session and Weekly data
- **THEN** the result contains no `Today`, `Yesterday`, or `Last 30 Days` line
- **AND** Session, Weekly, Extra usage, and Fable remain governed by the Anthropic usage payload

#### Scenario: Authenticated Codex probe has no token-spend tiles

- **WHEN** an authenticated Codex probe completes successfully with Session and Weekly data
- **THEN** the result contains no `Today`, `Yesterday`, or `Last 30 Days` line
- **AND** Session, Weekly, Luna Reserve, Reviews, Extra Usage, and Rate Limit Resets remain governed by the Codex usage payload

#### Scenario: OpenCode history exists

- **WHEN** a local OpenCode database contains message costs
- **THEN** the OpenCode Go provider emits no `Today`, `Yesterday`, or `Last 30 Days` line

#### Scenario: Provider API reports period spend

- **WHEN** the OpenRouter API reports today's usage
- **THEN** the OpenRouter provider still shows its `Today` line
