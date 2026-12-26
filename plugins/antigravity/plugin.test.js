import { beforeEach, describe, expect, it, vi } from "vitest"
import { makeCtx } from "../test-helpers.js"
import pluginManifest from "./plugin.json"

const HOUR_MS = 60 * 60 * 1000
const SNAPSHOT_PATH = "/tmp/openquotacycle-test/plugin/quota-snapshot.json"

const loadPlugin = async () => {
  await import("./plugin.js")
  return globalThis.__openquotacycle_plugin
}

// Shape of `agy usage --json` (agy 1.6.4), trimmed to what matters.
function report(groups) {
  return {
    conversation_id: "",
    status: "SUCCESS",
    command: { name: "usage", data: { groups } },
  }
}

const GROUPS = [
  {
    name: "Gemini Models",
    buckets: [
      { id: "gemini-weekly", window: "weekly", remaining_fraction: 0.7942761, reset_time: "2026-12-29T14:10:14Z" },
      { id: "gemini-5h", window: "5h", remaining_fraction: 0.9224305, reset_time: "2026-12-26T13:08:30Z" },
    ],
  },
  {
    name: "Claude and GPT models",
    buckets: [
      { id: "3p-weekly", window: "weekly", remaining_fraction: 1 },
      { id: "3p-5h", window: "5h", remaining_fraction: 1 },
    ],
  },
]

function setRun(ctx, run) {
  ctx.host.cli.readUsage.mockReturnValue(JSON.stringify({ status: "ok", stdout: "", stderr: "", ...run }))
}

function setGroups(ctx, groups) {
  setRun(ctx, { stdout: JSON.stringify(report(groups)) })
}

const labels = (result) => result.lines.map((line) => line.label)

describe("antigravity plugin", () => {
  let ctx
  let plugin

  beforeEach(async () => {
    delete globalThis.__openquotacycle_plugin
    vi.resetModules()
    ctx = makeCtx()
    plugin = await loadPlugin()
  })

  it("declares only the lines the usage command can report", () => {
    expect(pluginManifest.lines).toEqual([
      { type: "progress", label: "Session", scope: "overview", visibleByDefault: true },
      { type: "progress", label: "Weekly", scope: "overview", visibleByDefault: true },
      { type: "progress", label: "Claude", scope: "overview", visibleByDefault: true },
      { type: "progress", label: "Claude Wk", scope: "overview", visibleByDefault: true },
    ])
  })

  it("keeps Session and Claude as separate default-off starter windows", () => {
    expect(pluginManifest.windowStarter).toEqual({
      enabledByDefault: false,
      defaultRunner: "agy",
      allowedRunners: ["agy"],
      windows: [
        { id: "session", line: "Session", weeklyLine: "Weekly", enabledByDefault: false },
        { id: "claude", line: "Claude", weeklyLine: "Claude Wk", enabledByDefault: false },
      ],
    })
  })

  it("maps the usage report to quota lines in display order", () => {
    setGroups(ctx, GROUPS)
    const result = plugin.probe(ctx)

    expect(result.lines).toEqual([
      { type: "progress", label: "Session", used: 8, limit: 100, format: { kind: "percent" }, resetsAt: "2026-12-26T13:08:30Z", periodDurationMs: 5 * HOUR_MS },
      { type: "progress", label: "Weekly", used: 21, limit: 100, format: { kind: "percent" }, resetsAt: "2026-12-29T14:10:14Z", periodDurationMs: 168 * HOUR_MS },
      { type: "progress", label: "Claude", used: 0, limit: 100, format: { kind: "percent" }, periodDurationMs: 5 * HOUR_MS },
      { type: "progress", label: "Claude Wk", used: 0, limit: 100, format: { kind: "percent" }, periodDurationMs: 168 * HOUR_MS },
    ])
    expect(result.error).toBeUndefined()
    expect(result.statuses).toBeUndefined()
  })

  it("touches no credential store, database, or network", () => {
    setGroups(ctx, GROUPS)
    plugin.probe(ctx)

    expect(ctx.host.cli.readUsage).toHaveBeenCalledExactlyOnceWith()
    expect(ctx.host.http.request).not.toHaveBeenCalled()
    expect(ctx.host.sqlite.query).not.toHaveBeenCalled()
    for (const fn of Object.values(ctx.host.keychain)) expect(fn).not.toHaveBeenCalled()
  })

  it("keeps the reset time when a started window still rounds to 0% used", () => {
    setGroups(ctx, [{ buckets: [{ id: "3p-5h", remaining_fraction: 0.999, reset_time: "2026-12-26T13:00:00Z" }] }])
    const [claude] = plugin.probe(ctx).lines
    expect(claude.used).toBe(0)
    expect(claude.resetsAt).toBe("2026-12-26T13:00:00Z")
  })

  it("treats an epoch or invalid reset time as not scheduled", () => {
    for (const reset_time of ["1970-01-01T00:00:00Z", "0001-01-01T00:00:00Z", "soon", null]) {
      setGroups(ctx, [{ buckets: [{ id: "gemini-5h", remaining_fraction: 1, reset_time }] }])
      expect(plugin.probe(ctx).lines[0].resetsAt).toBeUndefined()
    }
  })

  it("ignores unknown buckets, including the retired Argon pool", () => {
    setGroups(ctx, [...GROUPS, { buckets: [{ id: "gemini-argon-wtu-weekly", remaining_fraction: 0.5 }, null] }, null])
    expect(labels(plugin.probe(ctx))).toEqual(["Session", "Weekly", "Claude", "Claude Wk"])
  })

  it("omits only the bucket that has no numeric remaining fraction", () => {
    setGroups(ctx, [{ buckets: [{ id: "gemini-5h" }, { id: "gemini-weekly", remaining_fraction: 0 }] }])
    const result = plugin.probe(ctx)
    expect(labels(result)).toEqual(["Weekly"])
    expect(result.lines[0].used).toBe(100)
  })

  it.each([
    ["missing CLI", { status: "missing" }, "Install agy 1.5.22 or later"],
    ["signed out", { status: "failed", stderr: "Error: Please sign in to view account usage." }, "Not signed in to Antigravity"],
    ["other failure", { status: "failed", stderr: "boom https://example.com/account" }, "Antigravity usage unavailable"],
    ["timeout", { status: "timeout" }, "Antigravity usage unavailable"],
    ["non-JSON output", { stdout: "Gemini Models\tWeekly" }, "Antigravity usage unavailable"],
    ["unknown shape", { stdout: JSON.stringify({ status: "SUCCESS", command: { name: "other", data: { groups: [] } } }) }, "Antigravity usage unavailable"],
  ])("explains the next step: %s", (_name, run, message) => {
    setRun(ctx, run)
    let error
    try {
      plugin.probe(ctx)
    } catch (e) {
      error = e
    }
    expect(error).toContain(message)
    expect(error).not.toContain("example.com")
  })

  it("shows the last reading as Stale when a refresh fails", () => {
    setGroups(ctx, GROUPS)
    const live = plugin.probe(ctx)
    setRun(ctx, { status: "timeout" })
    const stale = plugin.probe(ctx)

    expect(stale.lines).toEqual(live.lines)
    expect(stale.statuses).toEqual([{ text: "Stale", tone: "warning" }])
    expect(stale.error).toContain("Antigravity usage unavailable")
  })

  it("does not overwrite the snapshot with an empty reading", () => {
    setGroups(ctx, GROUPS)
    plugin.probe(ctx)
    const saved = ctx.host.fs.readText(SNAPSHOT_PATH)
    setGroups(ctx, [])

    expect(plugin.probe(ctx).lines).toEqual([])
    expect(ctx.host.fs.readText(SNAPSHOT_PATH)).toBe(saved)
  })

  it("drops retired and malformed lines from an older snapshot", () => {
    const weekly = { type: "progress", label: "Weekly", used: 10, limit: 100, format: { kind: "percent" } }
    ctx.host.fs.writeText(SNAPSHOT_PATH, JSON.stringify({
      lines: [
        weekly,
        { ...weekly, label: "Argon Wk" },
        { ...weekly, label: "Session", limit: 0 },
        { type: "text", label: "Today", value: "$1.00" },
        null,
      ],
    }))
    setRun(ctx, { status: "missing" })
    expect(plugin.probe(ctx).lines).toEqual([weekly])
  })

  it("fails without lines when the snapshot is unreadable", () => {
    ctx.host.fs.writeText(SNAPSHOT_PATH, "{")
    setRun(ctx, { status: "missing" })
    expect(() => plugin.probe(ctx)).toThrow("Antigravity CLI not found")
  })
})
