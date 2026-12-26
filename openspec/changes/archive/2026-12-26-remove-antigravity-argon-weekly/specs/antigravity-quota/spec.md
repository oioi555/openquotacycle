# Spec Delta

## MODIFIED Requirements

### Requirement: Cloud Code requests use a versioned Antigravity User-Agent

Cloud Code fallback requests (`retrieveUserQuotaSummary` and `fetchAvailableModels`) MUST send the versioned `User-Agent` header `"antigravity/acp/1.3.0"` instead of bare `"antigravity"` so Cloud Code returns Gemini summary buckets alongside third-party buckets.

#### Scenario: Cloud Code fallback request includes versioned User-Agent

- **WHEN** the plugin sends a Cloud Code `retrieveUserQuotaSummary` or `fetchAvailableModels` request
- **THEN** the HTTP request header includes `"User-Agent": "antigravity/acp/1.3.0"`

## REMOVED Requirements

### Requirement: Separate Argon weekly bucket mapping

**Reason**: Antigravity dropped the separate Argon weekly quota, and Argon itself left Antigravity on 2026-11-30. The server no longer returns `gemini-argon-wtu-weekly`.
**Migration**: None. Gemini usage is reported by `Session` and `Weekly`. Saved `Argon Wk` visibility and order entries are dropped when settings load.
