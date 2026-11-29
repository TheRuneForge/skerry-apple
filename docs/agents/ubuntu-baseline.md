# Ubuntu LTS baseline

This page is for coding agents and maintainers. It explains how the repository gets its toolchains on Ubuntu runners, and why. Read it before you touch a runner label, a toolchain install or the Dependabot configuration.

## The rule

The repository follows the latest Ubuntu LTS and takes its toolchains on Ubuntu runners from the Ubuntu APT repositories.

- Every Ubuntu job runs on `ubuntu-latest`. Do not write `ubuntu-26.04`, `ubuntu-24.04` or any other fixed label.
- Toolchains are installed with `sh .github/scripts/ubuntu-toolchain.sh <package> ...`, with the **unversioned** package names, for example `python3` and `python3-venv`.
- Do not pin a version (`python3=3.14.*`) and do not use a package whose name carries a version (`python3.14`, `rustc-1.93`).
- Do not use `actions/setup-python`, `actions/setup-node`, `dtolnay/rust-toolchain` or `oven-sh/setup-bun` to get a toolchain.

`Tests/ubuntu_baseline_test.py` enforces this and runs in the CI job. Do not weaken the test to make a change pass.

## The macOS job

The `test` job in `ci.yml` runs on `macos-latest` and uses the runner's own Xcode, Swift and Python. The Apple platforms need them, so this is the one place the repository does not follow Ubuntu. It follows the macOS runner image instead. Do not move it to Ubuntu: the package targets macOS and iOS.

The core library `SSHCore` and `skerry-cli` are pure SwiftNIO code and are meant to build on Linux too, where Ubuntu ships Swift as the `swiftlang` package. That does not work with Ubuntu 26.04's Swift. Tried in an `ubuntu:26.04` container with `swiftlang` 6.1.3 (it also needs `build-essential` for the C library and linker): `swift build` stops at dependency resolution, because `swift-crypto` 5.1.2 and later, which `Package.swift` requires, declare `swift-tools-version` 6.2.0 and Swift 6.1.3 cannot read that. A Linux Swift job is therefore not possible until Ubuntu ships a Swift that reads the tools version the dependencies need. Try again when `ubuntu-latest` moves to a new LTS, and do not install Swift from outside the Ubuntu archive to work around it without recording the reason here.

## Why

Within an Ubuntu release the packages are fixed when the release ships (the release notes list the versions). Afterwards Ubuntu updates them only under its Stable Release Update rules: fixes for high-impact bugs, security fixes (a separate procedure) and upstream microreleases. New feature versions are meant for backports instead ([SRU requirements](https://ubuntu.com/project/docs/SRU/reference/requirements)). That is why an unversioned package gives the series the release shipped. Two things move inside an LTS anyway. Python gets microreleases (22.04: 3.10.4 to 3.10.6). Rust has its own policy: the Rust team prepares newer toolchains as backports for the two previous LTS releases and keeps the three most recent versions ([Ubuntu: available Rust versions](https://ubuntu.com/developers/docs/reference/availability/rust)). In 22.04 that moved the unversioned `rustc` from 1.58.1 to 1.75.0 in `jammy-updates`. On 26.04 `rustc-1.97` is already in `resolute-updates` as a versioned package, while the unversioned `rustc` is still 1.93.1. So treat the series as stable, expect microreleases and, for Rust, newer toolchains, and make sure the code tolerates them. Taking whatever Ubuntu publishes for the release is what `apt update && apt upgrade` installs. On 26.04 that is Python 3.14.

The same command keeps working when the release changes. When GitHub moves the `ubuntu-latest` label to the next LTS, the unversioned packages resolve to that release's series without any edit. A version pin would not: `python3=3.14.*` stops existing on the next LTS and the build fails at the moment the label moves, on GitHub's schedule and not through a pull request.

There is a window of roughly six months between Ubuntu publishing a new LTS and GitHub moving `ubuntu-latest`. During it the runner stays on the old LTS and so do the packages. The two stay consistent with each other, which is the point of using the runner's own package list.

## How updates arrive

The only updates the toolchains take are the ones Ubuntu publishes for the release: maintenance and security fixes from `<release>-updates` and `<release>-security`. That is what `apt update && apt upgrade` and unattended-upgrades install. Dependabot does not manage them: `.github/dependabot.yml` has no ecosystem for them. For the requested packages the install gives what `apt update && apt upgrade` would; it does not upgrade other installed packages, nor dependencies that are already satisfied.

Every CI run starts with `apt-get update` and installs the packages, so it gets the newest fix available at that moment. Runners are ephemeral, so there is nothing to patch in place and no unattended-upgrades daemon is needed. CI does not run a general `apt-get upgrade`: the runner image has third-party APT sources, and a general upgrade would take updates from them as well. Instead `ubuntu-toolchain.sh` checks after the install every source `apt-cache policy` lists for each installed package version (the dpkg status row aside) and fails unless all of them have `Origin: Ubuntu` in their Release file. It recognises the origin from the Release file and not from the URL, because the runner reaches the archive through `mirror+file:/etc/apt/apt-mirrors.txt` and because a third-party source can have `ubuntu` in its URL. It checks what `apt-cache policy` reports, not the bytes that `dpkg` unpacked, and a third-party source that offers the same version fails the check even if APT took the package from Ubuntu.

A new LTS is not a maintenance update. It arrives when GitHub moves `ubuntu-latest`.

## What Ubuntu 26.04 ships

Looked up in the archive (`resolute`, release pocket plus `resolute-updates` and `resolute-security`) when this was written. These are what the unversioned packages resolve to; do not copy them into a pin.

| Package | Version |
|---|---|
| python3 | 3.14 (3.14.4 in `resolute-updates`) |
| swiftlang | 6.1.3 |
| nodejs / npm | 22.22.1 / 9.2.0 |
| rustc / cargo | 1.93.1 |
| gcc / cmake / git / jq / curl | 15.2 / 4.2.3 / 2.53 / 1.8.1 / 8.18 |

To look a package up yourself, read the package index of the suite, for example `https://archive.ubuntu.com/ubuntu/dists/resolute/universe/binary-amd64/Packages.xz`, and the same file under `resolute-updates` and `resolute-security`.

## What is not from Ubuntu

- Xcode, Swift and Python on the macOS runner, from the runner image.
- zensical and its theme, installed with `pip` into a virtual environment. Ubuntu's Python refuses `pip install` outside one (PEP 668).
- The Semgrep container and the workflow actions, pinned by commit SHA in the workflow and recorded in `actions.lock`.

Add a tool to this list only when it is genuinely missing from the Ubuntu archive. Check the package index first.

## Things that go wrong

- **The runner image has its own Python earlier on `PATH`** (the tool cache). The script appends `/usr/bin` to `GITHUB_PATH` so the packages it installs win. Keep that.
- **Pin actions by commit SHA and keep `actions.lock` in step.** Write `uses: owner/repo@<40-character sha> # vX.Y.Z` and regenerate the lockfile with `gh actions-lock --no-narrow`. Without `--no-narrow` the tool rewrites the SHA to its tag, which Semgrep reports as a mutable tag. The lockfile then holds an entry keyed by the same SHA (the tag is its `ref`), which is what lets the workflow start; a SHA line without such an entry fails at startup. The SHA in the file is the reviewable receipt, the lockfile is the check GitHub makes at run time. Dependabot updates the SHA and its version comment when it bumps an action; check that `actions.lock` followed (`gh actions-lock --verify-local`) and regenerate it with `--no-narrow` if it did not.
- **`docs/agents/` is excluded from the site** by `exclude_docs` in `zensical.toml`. Without it the page is published.

## When the runner moves to the next LTS

Nothing needs changing in the repository, by design. If CI then fails, the cause is one of:

1. A new Python release that the scripts do not support yet. Fix the scripts.
2. A package that was renamed or dropped in the new release. Check the new package index and change the package name.
3. A tool from the list above that no longer works with the new toolchains. Update its pin.

Do not respond by pinning the runner label back. If it is unavoidable, say so in the pull request and set a date to remove it.
