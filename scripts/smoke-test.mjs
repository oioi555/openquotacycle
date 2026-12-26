#!/usr/bin/env node

// Starts an installed OpenQuotaCycle with an empty profile and checks that its
// user interface loads.
//
//   node scripts/smoke-test.mjs <binary> [--timeout <seconds>]
//
// Only the user interface writes the provider order to settings.json on a first
// start, so finding it there proves that the backend, the web view, and the
// calls between them work. Needs xvfb-run and dbus-run-session.

import { spawn } from "node:child_process"
import { mkdirSync, mkdtempSync, readFileSync, rmSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { setTimeout as sleep } from "node:timers/promises"

const STAYS_UP_MS = 3000

const [binary, flag, seconds] = process.argv.slice(2)
if (!binary || (flag && flag !== "--timeout")) {
  console.error("Usage: smoke-test.mjs <binary> [--timeout <seconds>]")
  process.exit(2)
}
const timeoutMs = Number(seconds ?? 60) * 1000

const { identifier } = JSON.parse(
  readFileSync(new URL("../src-tauri/tauri.conf.json", import.meta.url), "utf8"),
)

const home = mkdtempSync(join(tmpdir(), "openquotacycle-smoke-"))
const dir = (name) => {
  const path = join(home, name)
  mkdirSync(path, { mode: 0o700 })
  return path
}
const env = {
  PATH: process.env.PATH,
  LANG: "C.UTF-8",
  HOME: home,
  XDG_CONFIG_HOME: dir("config"),
  XDG_DATA_HOME: dir("data"),
  XDG_CACHE_HOME: dir("cache"),
  XDG_RUNTIME_DIR: dir("run"),
  GDK_BACKEND: "x11",
}
const settingsPath = join(env.XDG_DATA_HOME, identifier, "settings.json")

function uiHasLoaded() {
  try {
    return JSON.parse(readFileSync(settingsPath, "utf8")).plugins?.order?.length > 0
  } catch {
    return false // not written yet, or only partly written
  }
}

// detached: gives the app its own process group, so that everything it starts can be stopped.
const child = spawn("xvfb-run", ["-a", "dbus-run-session", "--", binary], {
  env,
  detached: true,
  stdio: ["ignore", "pipe", "pipe"],
})
let output = ""
child.stdout.on("data", (chunk) => (output += chunk))
child.stderr.on("data", (chunk) => (output += chunk))
let ended = null
child.on("error", (error) => (ended = error.message))
child.on("exit", (code, signal) => (ended ??= `exited with ${signal ?? `code ${code}`}`))

async function check() {
  const deadline = Date.now() + timeoutMs
  while (!uiHasLoaded()) {
    if (ended) return `the app ${ended}`
    if (Date.now() > deadline) return `the user interface did not load within ${timeoutMs / 1000}s`
    await sleep(250)
  }
  await sleep(STAYS_UP_MS)
  return ended ? `the app ${ended} after its user interface loaded` : null
}

function stopGroup(signal) {
  try {
    process.kill(-child.pid, signal)
    return true
  } catch {
    return false // the group is gone
  }
}

const failure = await check()
if (child.pid) {
  stopGroup("SIGTERM")
  for (let i = 0; i < 20 && stopGroup(0); i += 1) await sleep(100)
  stopGroup("SIGKILL")
}
await sleep(200)
rmSync(home, { recursive: true, force: true, maxRetries: 5 })

if (failure) {
  console.error(`smoke-test: ${failure}`)
  if (output) console.error(`--- app output ---\n${output.slice(-4000)}`)
  process.exit(1)
}
console.log("smoke-test: the app started and its user interface loaded")
process.exit(0)
