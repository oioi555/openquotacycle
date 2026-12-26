#!/usr/bin/env node

// Checks that must pass before a release is built (.github/workflows/publish.yml).
//
//   node scripts/release-guard.mjs --tag v1.2.3
//   node scripts/release-guard.mjs --tag v1.2.3 --skip-ancestry   # before the tag exists
//
// Writes `version` and `notes_file` to GITHUB_OUTPUT when it is set.

import { spawnSync } from "node:child_process"
import { appendFileSync, readFileSync } from "node:fs"
import { join } from "node:path"
import { fileURLToPath, pathToFileURL } from "node:url"

const repoRoot = fileURLToPath(new URL("..", import.meta.url))

export function versionFromTag(tag) {
  const match = /^v(\d+\.\d+\.\d+)$/.exec(tag ?? "")
  if (!match) throw new Error(`Tag "${tag}" is not of the form v<major>.<minor>.<patch>`)
  return match[1]
}

// `read` returns the text of a repository file, or null when it does not exist.
export function readVersions(read) {
  return {
    "package.json": JSON.parse(read("package.json")).version,
    "src-tauri/tauri.conf.json": JSON.parse(read("src-tauri/tauri.conf.json")).version,
    "src-tauri/Cargo.toml": /^version = "(.+)"$/m.exec(read("src-tauri/Cargo.toml"))?.[1],
    "src-tauri/Cargo.lock": /^name = "openquotacycle"\nversion = "(.+)"$/m.exec(
      read("src-tauri/Cargo.lock"),
    )?.[1],
  }
}

export function checkVersions(version, versions) {
  const wrong = Object.entries(versions).filter(([, found]) => found !== version)
  if (wrong.length > 0) {
    const list = wrong.map(([file, found]) => `${file} (${found})`).join(", ")
    throw new Error(`Expected version ${version}, but found another one in: ${list}`)
  }
}

export function checkNotes(version, read) {
  const file = `.github/release-notes/v${version}.md`
  const text = read(file)
  if (text === null) throw new Error(`Release notes ${file} are missing`)
  if (text.trim() === "") throw new Error(`Release notes ${file} are empty`)
  return file
}

function git(args) {
  return spawnSync("git", args, { cwd: repoRoot, encoding: "utf8" })
}

export function checkOnMain(ref, run = git) {
  const result = run(["merge-base", "--is-ancestor", `${ref}^{commit}`, "origin/main"])
  if (result.status === 1) throw new Error(`${ref} is not on origin/main`)
  if (result.status !== 0) throw new Error(`git merge-base failed: ${result.stderr?.trim()}`)
}

function readRepoFile(path) {
  try {
    return readFileSync(join(repoRoot, path), "utf8")
  } catch (error) {
    if (error.code === "ENOENT") return null
    throw error
  }
}

function main(argv) {
  const tag = argv[argv.indexOf("--tag") + 1]
  const version = versionFromTag(tag)
  checkVersions(version, readVersions(readRepoFile))
  const notesFile = checkNotes(version, readRepoFile)
  if (!argv.includes("--skip-ancestry")) checkOnMain(tag)

  console.log(`${tag} is ready to build with ${notesFile}`)
  if (process.env.GITHUB_OUTPUT) {
    appendFileSync(process.env.GITHUB_OUTPUT, `version=${version}\nnotes_file=${notesFile}\n`)
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    main(process.argv.slice(2))
  } catch (error) {
    console.error(`release-guard: ${error.message}`)
    process.exit(1)
  }
}
