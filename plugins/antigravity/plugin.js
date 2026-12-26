(function () {
  var FIVE_HOURS_MS = 5 * 60 * 60 * 1000
  var WEEK_MS = 7 * 24 * 60 * 60 * 1000
  var BUCKETS = [
    { id: "gemini-5h", label: "Session", periodMs: FIVE_HOURS_MS },
    { id: "gemini-weekly", label: "Weekly", periodMs: WEEK_MS },
    { id: "3p-5h", label: "Claude", periodMs: FIVE_HOURS_MS },
    { id: "3p-weekly", label: "Claude Wk", periodMs: WEEK_MS },
  ]

  // --- Quota snapshot ---

  // Display-only copy of the last successful reading. It holds no credential.
  function snapshotPath(ctx) {
    return ctx.app.pluginDataDir + "/quota-snapshot.json"
  }

  function saveSnapshot(ctx, lines) {
    if (lines.length === 0) return
    try {
      ctx.host.fs.writeText(snapshotPath(ctx), JSON.stringify({ savedAt: ctx.nowIso, lines: lines }))
    } catch (e) {
      ctx.host.log.warn("failed to persist quota snapshot: " + String(e))
    }
  }

  function isSnapshotLine(line) {
    if (!line || line.type !== "progress") return false
    if (!BUCKETS.some(function (bucket) { return bucket.label === line.label })) return false
    if (typeof line.used !== "number" || typeof line.limit !== "number" || line.limit <= 0) return false
    return line.resetsAt == null || Number.isFinite(Date.parse(line.resetsAt))
  }

  function loadSnapshot(ctx) {
    try {
      if (!ctx.host.fs.exists(snapshotPath(ctx))) return []
      var parsed = ctx.util.tryParseJson(ctx.host.fs.readText(snapshotPath(ctx)))
      return parsed && Array.isArray(parsed.lines) ? parsed.lines.filter(isSnapshotLine) : []
    } catch (e) {
      ctx.host.log.warn("failed to read quota snapshot: " + String(e))
      return []
    }
  }

  // --- agy usage --json ---

  function readGroups(ctx) {
    // The host pins the command. The official CLI is the only quota source.
    var run = ctx.util.tryParseJson(ctx.host.cli.readUsage())
    var status = run && run.status
    if (status === "missing") throw "Antigravity CLI not found. Install agy 1.5.22 or later."
    if (status === "ok") {
      var report = ctx.util.tryParseJson(run.stdout)
      var data = report && report.command && report.command.name === "usage" ? report.command.data : null
      if (data && Array.isArray(data.groups)) return data.groups
    }
    if (status === "failed" && /sign in/i.test(run.stderr)) {
      throw "Not signed in to Antigravity. Run agy in a terminal to sign in."
    }
    throw "Antigravity usage unavailable. Check that agy usage works in a terminal (agy 1.5.22 or later)."
  }

  // agy reports a zero or pre-epoch time when no reset is scheduled.
  function resetTime(value) {
    return typeof value === "string" && Date.parse(value) > 0 ? value : undefined
  }

  function readLines(ctx) {
    var reported = {}
    readGroups(ctx).forEach(function (group) {
      var buckets = group && Array.isArray(group.buckets) ? group.buckets : []
      buckets.forEach(function (bucket) {
        if (!bucket || !Number.isFinite(bucket.remaining_fraction) || reported[bucket.id]) return
        reported[bucket.id] = bucket
      })
    })
    return BUCKETS.filter(function (spec) { return reported[spec.id] }).map(function (spec) {
      var bucket = reported[spec.id]
      var remaining = Math.max(0, Math.min(1, bucket.remaining_fraction))
      // Keep the reset even at 0% used: a started 5-hour window can round to 0.
      return ctx.line.progress({
        label: spec.label,
        used: Math.round((1 - remaining) * 100),
        limit: 100,
        format: { kind: "percent" },
        resetsAt: resetTime(bucket.reset_time),
        periodDurationMs: spec.periodMs,
      })
    })
  }

  function probe(ctx) {
    var lines
    try {
      lines = readLines(ctx)
    } catch (e) {
      var saved = loadSnapshot(ctx)
      if (saved.length === 0) throw e
      ctx.host.log.warn("usage failed, showing stale quota: " + String(e))
      return {
        plan: null,
        lines: saved,
        statuses: [ctx.status.chip({ text: "Stale", tone: "warning" })],
        error: String(e),
      }
    }
    saveSnapshot(ctx, lines)
    return { plan: null, lines: lines }
  }

  globalThis.__openquotacycle_plugin = { id: "antigravity", probe: probe }
})()
