(function () {
  const PROVIDER_ID = "opencode-go";
  const USAGE_URL = "https://opencode.ai/zen/go/v1/usage";
  const FIVE_HOURS_MS = 5 * 60 * 60 * 1000;
  const WEEK_MS = 7 * 24 * 60 * 60 * 1000;
  const WINDOWS = [
    { key: "rolling", label: "Session", periodDurationMs: FIVE_HOURS_MS },
    { key: "weekly", label: "Weekly", periodDurationMs: WEEK_MS },
    { key: "monthly", label: "Monthly" },
  ];
  const ALLOWED_STATUSES = ["ok", "rate-limited"];

  function dataDir(ctx) {
    const override = ctx.host.env.get("OPENCODE_DATA_DIR");
    if (typeof override === "string" && override.trim()) {
      return override.trim().replace(/\/+$/, "");
    }
    const xdg = ctx.host.env.get("XDG_DATA_HOME");
    if (typeof xdg === "string" && xdg.trim()) {
      return xdg.trim().replace(/\/+$/, "") + "/opencode";
    }
    return "~/.local/share/opencode";
  }

  // OpenCode picks the active login, then the newest one. Rows imported from
  // v1 have a NULL `active`. Only these two integrations are ever selected.
  const LOGIN_SQL =
    "SELECT value FROM credential WHERE integration_id IN ('opencode-go','opencode')" +
    " ORDER BY integration_id = 'opencode-go' DESC, active DESC, time_created DESC, id DESC LIMIT 1";

  function text(value) {
    return typeof value === "string" ? value.trim() : "";
  }

  // OpenCode v2 keeps logins in opencode.db. Returns null for a v1 database.
  function loadV2Login(ctx, dir) {
    const dbPath = dir + "/opencode.db";
    let login;
    try {
      if (!ctx.host.fs.exists(dbPath)) return null;
      const rows = ctx.util.tryParseJson(ctx.host.sqlite.query(dbPath, LOGIN_SQL));
      login = Array.isArray(rows) && rows[0] ? ctx.util.tryParseJson(rows[0].value) : null;
    } catch (e) {
      return null;
    }
    if (!login || typeof login !== "object") return null;
    const orgId = text(login.metadata && login.metadata.orgID);
    if (login.type === "key" && text(login.key)) return { token: text(login.key), orgId: orgId };
    if (login.type !== "oauth" || !text(login.access)) return null;
    // OpenCode owns renewal; an expired token is never sent.
    if (typeof login.expires === "number" && login.expires <= Date.now()) {
      throw "OpenCode sign-in expired. Open OpenCode to renew it.";
    }
    return { token: text(login.access), orgId: orgId };
  }

  function loadV1Login(ctx, dir) {
    const authPath = dir + "/auth.json";
    try {
      if (!ctx.host.fs.exists(authPath)) return null;
      const parsed = ctx.util.tryParseJson(ctx.host.fs.readText(authPath));
      const key = text(parsed && parsed[PROVIDER_ID] && parsed[PROVIDER_ID].key);
      return key ? { token: key, orgId: "" } : null;
    } catch (e) {
      return null;
    }
  }

  function isIso8601(value) {
    if (typeof value !== "string" || !value.trim()) return false;
    const match = /^(\d{4})-(\d{2})-(\d{2})T\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?(?:Z|[+-]\d{2}:?\d{2})$/.exec(value);
    if (!match) return false;
    const date = new Date(Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3])));
    if (
      date.getUTCFullYear() !== Number(match[1]) ||
      date.getUTCMonth() !== Number(match[2]) - 1 ||
      date.getUTCDate() !== Number(match[3])
    ) return false;
    return Number.isFinite(Date.parse(value));
  }

  function normalizeWindow(raw) {
    if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
    if (!ALLOWED_STATUSES.includes(raw.status)) return null;
    if (typeof raw.percent !== "number" || !Number.isFinite(raw.percent)) return null;
    if (!isIso8601(raw.resetsAt)) return null;
    return {
      used: Math.min(100, Math.max(0, raw.percent)),
      resetsAt: new Date(Date.parse(raw.resetsAt)).toISOString(),
    };
  }

  function parseUsage(data) {
    if (!data || typeof data !== "object" || Array.isArray(data)) return null;
    const usage = data.usage;
    if (!usage || typeof usage !== "object" || Array.isArray(usage)) return null;
    const parsed = {};
    for (let i = 0; i < WINDOWS.length; i += 1) {
      const window = WINDOWS[i];
      const normalized = normalizeWindow(usage[window.key]);
      if (!normalized) return null;
      parsed[window.key] = normalized;
    }
    return parsed;
  }

  function isEntitlementError(body) {
    return !!(body && body.error && body.error.type === "EntitlementError");
  }

  function isDeepSeekPeakHours(nowIso) {
    const nowMs = Date.parse(nowIso);
    if (!Number.isFinite(nowMs)) {
      throw "Invalid plugin clock.";
    }
    const now = new Date(nowMs);
    const day = now.getUTCDay();
    const hour = now.getUTCHours();
    return day >= 1 && day <= 5 && ((hour >= 1 && hour < 4) || (hour >= 6 && hour < 10));
  }

  function deepSeekPeakStatus(ctx) {
    const peak = isDeepSeekPeakHours(ctx.nowIso);
    return ctx.status.chip({
      text: peak ? "DeepSeek Peak" : "DeepSeek Off-Peak",
      tone: peak ? "danger" : "positive",
    });
  }

  function deriveMonthlyPeriodDurationMs(resetsAtIso) {
    const endMs = Date.parse(resetsAtIso);
    if (!Number.isFinite(endMs)) return null;
    const end = new Date(endMs);
    const year = end.getUTCFullYear();
    const month = end.getUTCMonth();
    const day = end.getUTCDate();
    const start = new Date(Date.UTC(
      year,
      month - 1,
      1,
      end.getUTCHours(),
      end.getUTCMinutes(),
      end.getUTCSeconds(),
      end.getUTCMilliseconds(),
    ));
    const maxDay = new Date(Date.UTC(year, month, 0)).getUTCDate();
    start.setUTCDate(Math.min(day, maxDay));
    const durationMs = endMs - start.getTime();
    return Number.isFinite(durationMs) && durationMs > 0 ? durationMs : null;
  }

  function fetchUsage(ctx, login) {
    const headers = {
      Authorization: "Bearer " + login.token,
      Accept: "application/json",
    };
    if (login.orgId) headers["x-opencode-org-id"] = login.orgId;
    return ctx.util.request({
      method: "GET",
      url: USAGE_URL,
      headers: headers,
      timeoutMs: 10000,
    });
  }

  function buildProgressLines(ctx, usage) {
    return WINDOWS.map(function (window) {
      const data = usage[window.key];
      const options = {
        label: window.label,
        used: data.used,
        limit: 100,
        format: { kind: "percent" },
        resetsAt: data.resetsAt,
      };
      const periodDurationMs = window.periodDurationMs || (
        window.key === "monthly" ? deriveMonthlyPeriodDurationMs(data.resetsAt) : null
      );
      if (periodDurationMs) options.periodDurationMs = periodDurationMs;
      return ctx.line.progress(options);
    });
  }

  function probe(ctx) {
    const dir = dataDir(ctx);
    const login = loadV2Login(ctx, dir) || loadV1Login(ctx, dir);
    if (!login) throw "Authentication unavailable";

    let response;
    try {
      response = fetchUsage(ctx, login);
    } catch (e) {
      throw "Usage unavailable";
    }

    const status = response && response.status;
    const body = response && typeof response.bodyText === "string"
      ? ctx.util.tryParseJson(response.bodyText)
      : null;

    if (status === 401) {
      throw "Authentication failed";
    }
    if (status === 403 && isEntitlementError(body)) {
      throw "No Go subscription";
    }
    if (typeof status !== "number" || !Number.isFinite(status) || status < 200 || status >= 300) {
      throw status === 403 ? "Access denied" : "Usage unavailable";
    }

    const usage = parseUsage(body);
    if (!usage) {
      throw "Usage unavailable";
    }

    return { plan: "Go", lines: buildProgressLines(ctx, usage), statuses: [deepSeekPeakStatus(ctx)] };
  }

  globalThis.__openquotacycle_plugin = { id: PROVIDER_ID, probe: probe };
})();
