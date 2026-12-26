import type { PluginOutput } from "./plugin-types"

export const GROK_PLUGIN_ID = "grok"
export const CREDENTIAL_WAKE_COOLDOWN_MS = 15 * 60 * 1000
/** Consecutive wake→still-expired re-probes before the wake path cools down. */
export const CREDENTIAL_WAKE_REPROBE_LIMIT = 2
export const GROK_CREDENTIAL_ERROR = "Grok session expired"
export const GROK_START_NOTICE =
  "Grok session expired. Start Grok Build and try again."

export type CredentialWakeProviderConfig = {
  credentialError: string
  ariaLabel: string
  tooltip: string
}

export const credentialWakeProviders: Record<string, CredentialWakeProviderConfig> = {
  [GROK_PLUGIN_ID]: {
    credentialError: GROK_CREDENTIAL_ERROR,
    ariaLabel: "Start grok",
    tooltip: "Start grok to refresh the session",
  },
}

export type CredentialWakeStatus =
  | "spawned"
  | "alreadyRunning"
  | "missing"
  | "failed"
  | "timeout"

export type CredentialWakeResult = {
  status: CredentialWakeStatus
  durationMs: number
  exitCode: number | null
}

type WakeState = {
  error?: string | null
  staleError?: string | null
  data?: PluginOutput | null
}

export function isCredentialError(
  pluginId: string,
  message: string | null | undefined,
): boolean {
  const marker = credentialWakeProviders[pluginId]?.credentialError
  if (!marker) return false
  return (message ?? "").includes(marker)
}

/** Only the credential error counts. A network `Stale` chip must not wake a CLI. */
export function needsCredentialWake(
  pluginId: string,
  state: WakeState | null | undefined,
): boolean {
  if (!state) return false
  return isCredentialError(pluginId, state.error) || isCredentialError(pluginId, state.staleError)
}

export function shouldShowWakeAction(
  opts: WakeState & { pluginId: string; available: boolean },
): boolean {
  return opts.available && needsCredentialWake(opts.pluginId, opts)
}

export function wakeSucceeded(status: CredentialWakeStatus): boolean {
  return status === "spawned" || status === "alreadyRunning"
}
