# release-publishing Specification

## Purpose

Defines what an OpenQuotaCycle release contains and which checks its packages, version, and release notes must pass before anything becomes public.

## Requirements

### Requirement: Release package formats

Each GitHub Release SHALL provide one `.deb` and one `.rpm` package for x86_64. New releases SHALL NOT provide an AppImage.

#### Scenario: New release

- **WHEN** a new version is published on GitHub Releases
- **THEN** its assets are one `.deb` and one `.rpm`
- **AND** no `.AppImage` is attached

#### Scenario: Earlier releases

- **WHEN** a user opens a release that was published with an AppImage
- **THEN** that AppImage is still available

### Requirement: Packages are checked before publication

A release SHALL become public only after the `.deb` has been installed and started with a clean profile, and the `.rpm` has been installed on Fedora. The startup check SHALL confirm that the user interface has loaded, not only that the process is running.

#### Scenario: Packages work

- **WHEN** the installed app keeps running and its user interface saves the initial provider list
- **AND** the `.rpm` installs on Fedora with every shared library found
- **THEN** the release is published with the packages that were checked

#### Scenario: App does not start

- **WHEN** the installed app exits, or its user interface does not load within the time limit
- **THEN** no GitHub Release is created
- **AND** AUR is not updated

#### Scenario: A build step hangs

- **WHEN** a build or check does not finish within its time limit
- **THEN** the run stops as failed
- **AND** nothing is published

### Requirement: Release notes exist before publication

The release notes for a version SHALL be committed to the repository before that version is tagged. The published release SHALL show exactly those notes from the moment it becomes public.

#### Scenario: Notes are present

- **WHEN** a version tag is pushed and the committed notes for that version are not empty
- **THEN** the GitHub Release is created with those notes

#### Scenario: Notes are missing

- **WHEN** a version tag is pushed without notes for that version, or with an empty notes file
- **THEN** the run fails before building
- **AND** nothing is published

### Requirement: Release version is consistent

A release SHALL be built only when the tag has the form `v<major>.<minor>.<patch>`, matches the version in every version file, and points to a commit on `main`.

#### Scenario: Version mismatch

- **WHEN** the tag differs from any version file
- **THEN** the run fails before building and names the file that differs

#### Scenario: Tag outside main

- **WHEN** the tagged commit is not on `main`
- **THEN** the run fails before building

### Requirement: Changes are checked before a release

Every push to `main` and every pull request SHALL run the same checks and package builds that a release runs, without publishing anything.

#### Scenario: Push to main

- **WHEN** a commit is pushed to `main`
- **THEN** lint, tests, type checks, package builds, and the package checks run
- **AND** no GitHub Release or AUR update is created
