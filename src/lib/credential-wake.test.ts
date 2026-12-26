import { describe, expect, it } from "vitest"
import type { PluginOutput } from "./plugin-types"
import {
  GROK_PLUGIN_ID,
  GROK_START_NOTICE,
  isCredentialError,
  needsCredentialWake,
  shouldShowWakeAction,
  wakeSucceeded,
} from "./credential-wake"

const grokStale: PluginOutput = {
  providerId: GROK_PLUGIN_ID,
  displayName: "Grok",
  iconUrl: "x",
  lines: [],
  statuses: [{ text: "Stale", tone: "warning" }],
}

describe("grok credential-wake helpers", () => {
  it("wakes only on the credential error, not a network Stale chip", () => {
    expect(isCredentialError(GROK_PLUGIN_ID, GROK_START_NOTICE)).toBe(true)
    expect(
      isCredentialError(GROK_PLUGIN_ID, "Usage request failed (HTTP 503). Try again later."),
    ).toBe(false)
    expect(
      needsCredentialWake(GROK_PLUGIN_ID, {
        error: GROK_START_NOTICE,
        data: null,
      }),
    ).toBe(true)
    expect(
      needsCredentialWake(GROK_PLUGIN_ID, {
        error: null,
        staleError: GROK_START_NOTICE,
        data: grokStale,
      }),
    ).toBe(true)
    expect(
      needsCredentialWake(GROK_PLUGIN_ID, {
        error: null,
        staleError: "Usage request failed. Check your connection.",
        data: grokStale,
      }),
    ).toBe(false)
    expect(
      shouldShowWakeAction({
        pluginId: GROK_PLUGIN_ID,
        available: true,
        data: grokStale,
      }),
    ).toBe(false)
    expect(
      shouldShowWakeAction({
        pluginId: GROK_PLUGIN_ID,
        available: true,
        error: GROK_START_NOTICE,
      }),
    ).toBe(true)
    expect(
      shouldShowWakeAction({
        pluginId: GROK_PLUGIN_ID,
        available: false,
        error: GROK_START_NOTICE,
      }),
    ).toBe(false)
  })

  it("treats spawned and already-running as wake success", () => {
    expect(wakeSucceeded("spawned")).toBe(true)
    expect(wakeSucceeded("alreadyRunning")).toBe(true)
    expect(wakeSucceeded("failed")).toBe(false)
    expect(wakeSucceeded("missing")).toBe(false)
  })

  it("never applies to Antigravity, whose usage command renews its own session", () => {
    const state = { error: "Antigravity session expired. Start Antigravity or agy and try again." }
    expect(needsCredentialWake("antigravity", state)).toBe(false)
    expect(shouldShowWakeAction({ pluginId: "antigravity", available: true, ...state })).toBe(false)
  })
})
