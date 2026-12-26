# Design

## Context

- `publish.yml` runs on a tag. `tauri-action` builds and creates the public release in one step, so nothing can be checked in between. The release starts with an empty body.
- `aur.yml` listens for `release: published`, but releases created with the workflow token do not trigger other workflows. It has always been started by hand.
- The npm package `@tauri-apps/cli` 2.13 already builds the deb and rpm. The CLI from the Tauri branch is needed only for the AppImage.
- `openspec-webui` uses a guard script, a startup test, committed release notes, and a procedure that asks once before pushing.

## Goals / Non-Goals

**Goals:**

- A tag never runs a build path that `main` has not already run.
- The release and AUR jobs have run once on GitHub before this change reaches `main`.
- One approval, then no manual steps.

**Non-Goals:**

- Build caching beyond the existing Rust cache.
- Testing on real desktops. Tray, portals, and Wayland stay manual checks.

## Decisions

### Workflow layout

| Workflow | Trigger | Jobs |
|---|---|---|
| `ci.yml` | push to `main`, pull request, call from `publish.yml` | `checks`, `packages` |
| `publish.yml` | version tag, or manual run on a tag | `guard` → `ci.yml` → `release` → `aur.yml` |
| `aur.yml` | call from `publish.yml`, or manual run with a version | `aur-bin` |

- **`publish.yml` calls `ci.yml` instead of repeating its steps.** The release then uses the same build as every push. Reusing the packages of an earlier `main` run would save time, but it needs lookups across runs.
- **`release` runs `gh release create` with the checked files and the notes file.** This replaces `tauri-action`. A draft that is published later was considered, but it leaves drafts behind when a check fails.
- **Remove the `release: published` trigger from `aur.yml`.** With the call in place, it could only cause a second update.
- **Use Ubuntu 22.04, set time limits on every job, and pin the Bun version.** The older system keeps the packages usable on older distributions. Only the `release` job gets write access.

### Startup test

`scripts/smoke-test.mjs <binary>` starts the app in a virtual display and its own D-Bus session, with empty config, data, and cache folders. It passes when `settings.json` contains the provider order and the process is still running a few seconds later.

- **Why this signal:** only the user interface writes the provider order on a first start. It proves that the backend, the web view, and the calls between them work.
- **Alternatives:** the local HTTP API answers even when the window is blank, and a screenshot comparison breaks with every design change.
- The script stops the whole process group at the end and prints the app output on failure.

The rpm is installed in a `fedora:latest` container, and `ldd` must find every library. The app is not started there, because the binary is the same as in the deb.

### Release guard

`scripts/release-guard.mjs --tag v<version>` checks the tag against `package.json`, `tauri.conf.json`, `Cargo.toml`, and `Cargo.lock`, checks the notes file, and checks that the commit is on `origin/main`. It replaces the shell checks in `publish.yml` and can run locally before the tag exists.

### Release procedure

The `release-tag` skill keeps its name and gets new content:

1. **Prepare:** propose the version and the notes, run the checks, and make the release commit locally.
2. **Ask once:** show the version and the full notes text. Approval covers this version on GitHub and AUR.
3. **Ship:** push `main`, wait until CI passes, and only then push the tag. `openspec-webui` releases in the same order.
4. **Verify:** check the assets, the notes, and the AUR version.

If a step fails, stop and report. A fix under a new version number needs a new approval.

Notes are in English, in short lines, and follow the `openspec-webui` format: `⚠️ Breaking Changes`, `✨ What's New`, `🐛 Bug Fixes`, `🔧 Maintenance`, and the compare link. They say what changed and what users must do. They leave out how a problem happened, author names, and the commit list. `CHANGELOG.md` is dropped from the procedure.

`AGENTS.md` tells agents to continue without asking. One line there makes releases an exception and points to the skill. The skill is linked into `.claude/skills` and `.cursor/skills`, where it is missing today.

### Rehearsal on a temporary branch

Before this change reaches `main`, the whole `publish.yml` runs once on GitHub from the branch `test/release-workflow`, as `openspec-webui` did for its own workflow update. The branch holds the files of this change plus one test-only commit, which never goes to `main`:

| Part | Real release | Rehearsal |
|---|---|---|
| Trigger | version tag | push to the test branch |
| Guard | pushed tag | latest existing tag, with a test notes file |
| GitHub Release | public, `--verify-tag` | `--draft`, named `v0.0.0-rehearsal` |
| AUR | `git push` | `git push --dry-run` for the latest release |

- **The draft needs its own name.** Deleting a draft that shares its name with a public release could delete the real one. A draft does not create a tag.
- **The AUR job uses the latest public package**, because drafts cannot be downloaded through the tag address that `aur.yml` uses. The dry run still checks the SSH key and whether AUR would accept the push.
- **The first run has no notes file.** It must stop at the guard and skip every later job.
- Afterwards the draft and the branch are deleted, on GitHub and locally.

Approval to implement this change includes creating, pushing, and deleting this branch and the draft. Pushing `main` still needs its own approval.

A permanent dry-run option in `publish.yml` was considered. It would keep test conditions in the release path for something that is rarely needed.

### Checks before archiving

`openspec/config.yaml` gets a `run-checks` action before archiving, as in `openspec-webui`. It runs the tests, type checks, and lint.

## Risks / Trade-offs

- [AppImage users get no further updates] → The next release notes say so in one line. Earlier files stay available. The format can return when Tauri ships it in a stable version.
- [The rehearsal cannot cover the tag trigger, `--verify-tag`, and the real AUR push] → Everything around them has run. AUR keeps its manual start.
- [Test-only edits could reach `main`] → They stay in their own commit, and the workflow files on `main` are compared with the branch before it is deleted.
- [The startup test may be unreliable on a busy runner] → It waits for up to 60 seconds instead of a fixed time.
- [`fedora:latest` changes over time] → This is intended, because it shows when the rpm stops working on the current Fedora.
