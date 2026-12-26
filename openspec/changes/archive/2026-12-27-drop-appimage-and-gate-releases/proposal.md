# Proposal

## Why

CI runs only on version tags, and packages are not started before they are published. The AppImage came with the Tuxmeter base and needs an unreleased Tauri branch to build. The `.deb`, `.rpm`, and AUR packages cover the supported distributions without it.

`openspec-webui` has CI on every push, a startup test before publishing, and release notes written in advance. This change brings the same approach here.

## What Changes

- **BREAKING**: New releases no longer include an AppImage. `.deb`, `.rpm`, and the AUR package stay. AppImages in earlier releases stay available.
- Every push to `main` and every pull request runs lint, tests, type checks, and a package build with a startup test.
- A release is published only after its packages pass the same checks. If one fails, nothing is published on GitHub or AUR.
- Release notes are written and approved first, then committed as `.github/release-notes/v<version>.md`. A release without them stops before the build.
- A successful release updates AUR in the same run. Today this is a separate manual step.
- The release procedure (`release-tag` skill) is rewritten: prepare, ask once, ship, verify. One approval covers one version, and a failure stops the procedure.
- Tests and type checks run before a Change is archived, as in `openspec-webui`.

Out of scope: a new release, changes to published releases, and Flatpak or other formats.

## Capabilities

### New Capabilities

- `release-publishing`: what a release contains and which checks it must pass before it becomes public.

### Modified Capabilities

- `arch-packaging`: the AUR package is updated by the release run itself, and only after the release exists.

## Impact

- Workflows: new `ci.yml`, rewritten `publish.yml`, and `aur.yml` becomes callable from it.
- Scripts: new `scripts/release-guard.mjs` and `scripts/smoke-test.mjs`; `scripts/build-release.sh` no longer mentions the AppImage.
- Configuration: bundle targets in `src-tauri/tauri.conf.json`, test paths in `vite.config.ts`, and `openspec/config.yaml`.
- Documentation: `README.md`, `AGENTS.md`, and `.agents/skills/release-tag/SKILL.md`.
- The application code does not change.
- The build no longer compiles its own tauri-cli, which takes about 4.5 minutes of each release today.
