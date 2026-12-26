# Tasks

## 1. Drop the AppImage

- [x] 1.1 Limit the bundle targets in `src-tauri/tauri.conf.json` to deb and rpm, and update `scripts/build-release.sh`; verify that a release build with the npm CLI creates exactly one deb and one rpm.
- [x] 1.2 List `.deb` and `.rpm` in the download section of `README.md`; verify that no tracked file outside `openspec/changes` still offers an AppImage.

## 2. Check scripts

- [x] 2.1 Add `scripts/release-guard.mjs` with tests and include `scripts/**/*.test.mjs` in `vite.config.ts`; verify that tests cover a match, a mismatch in each version file, a bad tag, missing notes, empty notes, and a commit outside `main`.
- [x] 2.2 Add `scripts/smoke-test.mjs`; verify that it passes with the new deb binary, fails with a package that does not start and with a program that keeps running without a user interface, and leaves no process behind.

## 3. Workflows

- [x] 3.1 Add `ci.yml` with the `checks` job (lint, vitest, type checks, `cargo test`) and the `packages` job (build, deb startup test, rpm install on Fedora, upload); verify with `actionlint` and by running the same commands locally where possible.
- [x] 3.2 Rewrite `publish.yml` as guard, `ci.yml`, release, and AUR, and remove `tauri-action` and the custom tauri-cli; verify with `actionlint` that only the release job can write and that every job has a time limit.
- [x] 3.3 Make `aur.yml` callable with a version and remove the `release` trigger; verify with `actionlint` that both the call and the manual start pass the version.

## 4. Procedure

- [x] 4.1 Rewrite `.agents/skills/release-tag/SKILL.md`, link it into `.claude/skills` and `.cursor/skills`, and add the release exception to `AGENTS.md`; verify that every command in the skill exists and that it asks before the first push.
- [x] 4.2 Add the `run-checks` action to `openspec/config.yaml`; verify that `openspec instructions archive --change drop-appimage-and-gate-releases --json` lists it.
- [x] 4.3 Make the `CLAUDE_CONFIG_DIR` test in `src-tauri/src/window_starter_tests.rs` independent of the caller's environment, because it fails inside a Claude session that sets this variable; verify that `cargo test` passes with and without it.

## 5. Integration checks

- [x] 5.1 Run vitest, type checks, lint, `cargo test`, and `openspec validate drop-appimage-and-gate-releases --strict`; verify that all pass.
- [x] 5.2 Create the branch `test/release-workflow` with the files of this change and a separate test-only commit (branch trigger, latest existing tag, draft release `v0.0.0-rehearsal`, AUR `git push --dry-run`), and push it without a notes file; verify that the run fails at the guard and skips every later job.
- [x] 5.3 Add a test notes file for that version and push again; verify that every job passes, that the draft has exactly one deb, one rpm, and the notes text, and that the AUR job ends with a successful dry run.
- [x] 5.4 Check that `v0.0.0-rehearsal` is a draft and delete it, compare the workflow files with the branch so that only the test-only lines differ, and delete the branch on GitHub and locally; verify that the releases, the tags, and the AUR version are the same as before the rehearsal.

## Workflow follow-up

- Archive the change and commit it with its files. The test-only commit stays out.
- After the user agrees to push `main`, verify that `ci.yml` passes on GitHub. This publishes nothing.
- Mention the end of the AppImage in the notes of the next release.
