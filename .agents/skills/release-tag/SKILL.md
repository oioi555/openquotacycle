---
name: release-tag
description: >-
  Release a new OpenQuotaCycle version: choose the version, write the release
  notes, get one approval, push, and verify GitHub Releases and AUR. Use when the
  user asks to release, tag, bump the version, publish, or write release notes.
---

# Release

Pushing a `v<version>` tag makes everything public. `.github/workflows/publish.yml` then
builds and checks the packages, creates the GitHub Release, and updates
`openquotacycle-bin` on AUR. Nothing can be taken back quietly after that.

## Rules

- Push nothing before the user has approved the version and the full notes text.
- One approval covers one version, on GitHub and AUR. A fix under a new version number
  needs a new approval.
- If a step fails, stop. Report what failed and what is public so far. Do not try the next
  version, move a pushed tag, or edit a published release on your own.
- Do not suggest a release. The user decides when.

## 1. Prepare

1. Check that the branch is `main`, the working tree is clean, and `main` contains
   everything on `origin/main` (`git fetch origin`, `git status -sb`).
2. List the changes: `git log "$(git describe --tags --abbrev=0)"..HEAD --format='%h %s'`.
3. Choose the version. Before 1.0, a breaking change raises the minor version, and
   everything else raises the patch version.
4. Set the version in `package.json`, `src-tauri/tauri.conf.json`, `src-tauri/Cargo.toml`,
   and the `openquotacycle` entry in `src-tauri/Cargo.lock`.
5. Write `.github/release-notes/v<version>.md` (format below).
6. Run the checks. All must pass:

   ```bash
   bun run lint
   bun run typecheck
   bun run test --run
   (cd src-tauri && cargo test --locked)
   node scripts/release-guard.mjs --tag v<version> --skip-ancestry
   ```

7. Commit only the version files and the notes: `chore: bump version to <version>`.

## 2. Ask once

Show the user:

- the old and the new version, and why it is a minor or a patch release
- the full text of the release notes
- the check results, and anything that was not tested
- that approval publishes to GitHub and AUR

Wait for a clear yes. If the user changes the notes, amend the local commit and show the
new text.

## 3. Ship

1. `git push origin main`
2. Wait until CI passes for this commit:

   ```bash
   gh run list --workflow ci.yml --commit "$(git rev-parse HEAD)" --json databaseId,status
   gh run watch <run-id> --exit-status
   ```

   If CI fails, stop. No tag exists yet, so the version is still free.
3. `git tag v<version>` and `git push origin v<version>`
4. Find the run with `gh run list --workflow publish.yml --branch v<version>`, then watch it
   with `gh run watch <run-id> --exit-status`. If no run starts within a minute, start it
   with `gh workflow run publish.yml --ref v<version>`.

If only the AUR job failed, the GitHub Release is already public. Report it, and repeat the
AUR part with `gh workflow run aur.yml -f version=<version>` when the cause is fixed.

## 4. Verify

- `gh release view v<version> --json assets,body,isDraft`: one `.deb`, one `.rpm`, the
  approved notes, not a draft.
- `https://aur.archlinux.org/cgit/aur.git/plain/PKGBUILD?h=openquotacycle-bin`: `pkgver` is
  the new version.

Report the version, the release link, and the AUR version.

## Release notes

The notes appear under the user's name. Write for people who use the app.

- English, short lines, one per change. Say what changed and what the user must do.
- Leave out how a problem happened, apologies, remarks about what was not tested, author
  names, and commit lists. Tell the user those things in the conversation instead.
- If something needs a warning, use one neutral line, such as "Use the `.deb` on Ubuntu."
- Leave out internal work, such as OpenSpec changes, CI, and version bumps.
- Use these sections in this order, and omit empty ones. Always end with the compare link.

```md
## ⚠️ Breaking Changes

- Antigravity needs the `agy` CLI 1.5.22 or newer. Run `agy` once in a terminal to sign in.

## ✨ What's New

- Show the 30-day quota of the free Codex plan as `Monthly`

## 🐛 Bug Fixes

- Show Antigravity quota again after subscribing again

## 🔧 Maintenance

- Update Tauri to 2.13

**Full Changelog**: https://github.com/oioi555/openquotacycle/compare/v<previous>...v<version>
```
