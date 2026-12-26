// @vitest-environment node
import { describe, expect, it } from "vitest"

import {
  checkNotes,
  checkOnMain,
  checkVersions,
  readVersions,
  versionFromTag,
} from "./release-guard.mjs"

const FILES = {
  "package.json": '{ "name": "openquotacycle", "version": "1.2.3" }',
  "src-tauri/tauri.conf.json": '{ "version": "1.2.3" }',
  "src-tauri/Cargo.toml":
    '[package]\nname = "openquotacycle"\nversion = "1.2.3"\n\n[dependencies.x]\nversion = "9.9.9"\n',
  "src-tauri/Cargo.lock":
    '[[package]]\nname = "open"\nversion = "5.0.0"\n\n[[package]]\nname = "openquotacycle"\nversion = "1.2.3"\n',
}

const reader = (files) => (path) => files[path] ?? null

describe("release guard", () => {
  it("accepts a tag that matches every version file", () => {
    const version = versionFromTag("v1.2.3")
    expect(version).toBe("1.2.3")
    expect(() => checkVersions(version, readVersions(reader(FILES)))).not.toThrow()
  })

  it.each(["1.2.3", "v1.2", "v1.2.3-beta.1", "main", undefined])("rejects the tag %s", (tag) => {
    expect(() => versionFromTag(tag)).toThrow("is not of the form")
  })

  it.each(Object.keys(FILES))("names %s when its version differs", (file) => {
    const files = { ...FILES, [file]: FILES[file].replace("1.2.3", "1.2.2") }
    expect(() => checkVersions("1.2.3", readVersions(reader(files)))).toThrow(`${file} (1.2.2)`)
  })

  it("requires release notes with content", () => {
    const file = ".github/release-notes/v1.2.3.md"
    expect(checkNotes("1.2.3", reader({ [file]: "## Fixes" }))).toBe(file)
    expect(() => checkNotes("1.2.3", reader({}))).toThrow("are missing")
    expect(() => checkNotes("1.2.3", reader({ [file]: " \n" }))).toThrow("are empty")
  })

  it("requires a commit on main", () => {
    expect(() => checkOnMain("v1.2.3", () => ({ status: 0 }))).not.toThrow()
    expect(() => checkOnMain("v1.2.3", () => ({ status: 1 }))).toThrow("is not on origin/main")
    expect(() => checkOnMain("v1.2.3", () => ({ status: 128, stderr: "bad ref" }))).toThrow("bad ref")
  })
})
