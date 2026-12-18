# Ubuntu baseline

This page is for coding agents and maintainers. Read it before you change a runner label, a package install in a workflow or the Dependabot configuration.

## The rule

- Every job on Linux runs on `ubuntu-latest`, which is Ubuntu 26.04 LTS (Resolute Raccoon, released April 2026). Do not write a fixed label such as `ubuntu-26.04`.
- Zensical is the one documented exception to APT-only: its exact dependency set is pinned in `requirements-docs.txt` and installed from PyPI into the ignored repository-local `.venv-docs/`. It is used only for documentation and is separate from application dependencies. Python and venv still come from Ubuntu APT with major.minor pins.
- A package a workflow installs comes from the Ubuntu archive and is pinned to its major.minor version. The pin is written in the `apt-get install` command of the workflow as `package=MAJOR.MINOR.*` (for example `python3.14=3.14.*`) and listed in the table below. The part after the minor version (patch level and Ubuntu revision) moves with the archive, so the security and bug-fix revisions that Ubuntu publishes for the release are taken on the next run. Nothing else installs, checks or updates these packages: no script, no test, no bot.
- Only the named packages are held to their major.minor version. What they depend on is resolved by apt from the archive as it is when the job runs, including the archive's security updates. `--allow-downgrades` is in the command because the runner image can already hold another version of a pinned package, and the pin has to win.
- `-o Acquire::Retries=3` makes apt retry a download that fails. Without it a single dropped connection to the archive fails the job (it did, on `security.ubuntu.com`).
- `echo /usr/bin >> "$GITHUB_PATH"` makes the installed programs come before the toolchains the runner image ships itself.
- Do not use `setup-node`, `setup-python`, `dtolnay/rust-toolchain` or similar actions for a toolchain.
- Dependabot does not manage these packages: it has no apt ecosystem, and `.github/dependabot.yml` has none for them. The revisions that unattended upgrades would install on a machine arrive through the `MAJOR.MINOR.*` pin instead. Dependabot covers what it can read: workflow actions, Swift packages, gems and the documentation tools.

## Reference: what Ubuntu says is new in 26.04

The page to point at is the Ubuntu 26.04 LTS release notes, [summary for LTS users](https://documentation.ubuntu.com/release-notes/26.04/summary-for-lts-users/) (last updated 14 October 2026), section "Development". It says, among other things:

> Python has been updated from version 3.12 to 3.14. … Rust has been updated from version 1.75 to 1.93, while 1.91 and 1.92 are also available. … OpenJDK has been updated from version 21 to 25.

The same page gives GCC 14 to 15.2, LLVM 18 to 21 and glibc 2.39 to 2.43. It does not mention Node.js, npm, pipx, pip or venv; for those the archive is the source. [Changes in 26.04.1](https://documentation.ubuntu.com/release-notes/26.04/1/) (point release 27 August 2026) lists bug fixes in Main and Restricted and mentions none of the packages below, so the point release did not change them.

For the exact version of one package, use `https://packages.ubuntu.com/resolute/<package>`, or the archive index `http://archive.ubuntu.com/ubuntu/dists/resolute/<main|universe>/binary-amd64/Packages.gz`. The release notes disagree with the archive on Go (1.25 in the notes, `golang-go` 1.26 in the archive). No Go is installed here.

## The packages

Versions were read from the Ubuntu archive indexes (`dists/resolute`, `dists/resolute-updates`, `dists/resolute-security`) on 2026-11-30 and installed together in an `ubuntu:26.04` container to check that they resolve. "Newest in updates" is the newest version in `resolute-updates` or `resolute-security` on that date; "none" means the archive has not changed the package since the release.

| Package | Pinned | Version in the 26.04 release | Component | Newest in updates | Installed by |
|---|---|---|---|---|---|
| `python3` | `3.14.*` | `3.14.3-0ubuntu2` | main | none | `docs.yml` |
| `python3.14` | `3.14.*` | `3.14.4-1` | main | `3.14.4-1ubuntu0.2` | `docs.yml` |
| `python3.14-minimal` | `3.14.*` | `3.14.4-1` | main | `3.14.4-1ubuntu0.2` | `docs.yml` |
| `libpython3.14-minimal` | `3.14.*` | `3.14.4-1` | main | `3.14.4-1ubuntu0.2` | `docs.yml` |
| `libpython3.14-stdlib` | `3.14.*` | `3.14.4-1` | main | `3.14.4-1ubuntu0.2` | `docs.yml` |
| `python3-venv` | `3.14.*` | `3.14.3-0ubuntu2` | universe | none | `docs.yml` |
| `python3.14-venv` | `3.14.*` | `3.14.4-1` | universe | `3.14.4-1ubuntu0.2` | `docs.yml` |

The part of a version after the minor number is what a pin leaves free: the patch level and the Ubuntu revision, the part after the last hyphen. Updates in `-updates` and `-security` change that revision: for these packages in 24.04, over two and a half years, only the revision changed (`python3.12` 3.12.3-1 to 3.12.3-1ubuntu0.17, `rustc` 1.75.0 revision 7 to 7.4), and in 26.04 so far `python3.14` went from 3.14.4-1 to 3.14.4-1ubuntu0.2. The part before the hyphen is the upstream version, and for these packages it has not changed. That is what has been observed, not a promise: other packages do get new upstream versions in updates (OpenJDK 21.0.3 to 21.0.13.1 in 24.04, `golang-1.26-go` 1.26.0 to 1.26.8 in 26.04).

`python3`, `rustc`, `cargo`, `rustfmt` and `rust-clippy` hold no program themselves: they depend on the package that does (`python3.14`, `rustc-1.93`, `cargo-1.93`, `rustfmt-1.93`, `rust-1.93-clippy`). Those are pinned too, so the pin holds the program to its major.minor version and not only the name. `nodejs` holds its program itself.

## How Ubuntu changes a release

1. **A release is fixed when it ships.** The pocket `resolute` does not change after the release (its Release file is dated 23 April 2026). Anything newer is published in `resolute-updates` or `resolute-security`, and a `MAJOR.MINOR.*` pin installs the newest of those that matches.
2. **What is allowed into `-updates`.** Ubuntu's Stable Release Update rules ([Requirements](https://ubuntu.com/project/docs/SRU/reference/requirements)) allow updates for high-impact bugs: severe regressions, loss of user data, and packages that stop working because their environment changed. A few safe cases are added, such as an obviously safe patch to an application. New upstream versions with new features are not updated; a backport is requested instead. A new upstream microrelease (a bug-fix release such as 3.14.3 to 3.14.4) is acceptable when all of its changes qualify.
3. **Security fixes are a separate track** run by Ubuntu's security team and published in `-security`. They are outside the SRU process.
4. **Main and Universe.** Packages in Main get standard security maintenance, for 26.04 until May 2031. Security coverage for Universe comes through Expanded Security Maintenance with Ubuntu Pro, until May 2036 ([Ubuntu release cycle](https://ubuntu.com/about/release-cycle)). The "Component" column says which packages here are Universe. Universe packages are not all left without updates: in 24.04 `python3-pip`, `python3-venv`, `rustfmt` and `rust-clippy` received them, while `nodejs`, `npm` and `pipx` received none.
5. **Rust is delivered as versioned packages.** `rustc` is a thin package for the default version (1.93 on 26.04). Ubuntu lists 1.91, 1.92 and 1.93 as available on 26.04 ([Available Rust versions](https://ubuntu.com/developers/docs/reference/availability/rust)). A newer compiler arrives as a new package name (`rustc-1.9x`), not as a new version of `rustc`.

What that looks like in practice, read from the archive on 2026-11-30:

| Release | Package | Release version | In updates and security |
|---|---|---|---|
| 26.04 (7 months old) | python3.14 | 3.14.4-1 | 3.14.4-1ubuntu0.2: the same upstream version with a security revision |
| 26.04 | everything else in the table | see above | none |
| 24.04 (2.5 years old) | python3 | 3.12.3-0ubuntu1 | 3.12.3-0ubuntu2.1: the same upstream version |
| 24.04 | python3-pip | 24.0+dfsg-1ubuntu1 | 24.0+dfsg-1ubuntu1.3: the same upstream version |
| 24.04 | rustc, cargo, rustfmt, rust-clippy | 1.75.0+dfsg0ubuntu1-0ubuntu7 | 1.75.0+dfsg0ubuntu1-0ubuntu7.4: the same upstream version |
| 24.04 | nodejs, npm, pipx | 18.19.1+dfsg-6ubuntu5, 9.2.0~ds1-2, 1.4.3-1 | no update at all |

So within a release the upstream version of these packages does not change. What arrives is a new Ubuntu revision (`ubuntu0.2`, `ubuntu1.3`, `0ubuntu7.4`) with security and bug fixes. Packages that only Universe covers, such as Node.js and npm, may get nothing.

## What a pin means here

- A pinned package stays on its major.minor version. A new patch level or Ubuntu revision that the archive publishes within that version is installed on the next run, for example `python3.14` 3.14.4-1ubuntu0.2 in place of the release's 3.14.4-1. A new minor version never arrives by itself.
- The packages the pinned ones depend on are not held back (libraries, the C library, OpenSSL). They follow the archive, including its security updates.

## Changing a version

- **A new minor version within 26.04.** Change the pin in every `apt-get install` command that names the package and in the table above, in the same pull request. Packages that Ubuntu builds together are changed together: the whole `python3.14` family (`python3.14`, `python3.14-minimal`, `libpython3.14-minimal`, `libpython3.14-stdlib`, `python3.14-venv`) takes the same pin, and the versioned package names change with it (a move to Python 3.15 renames `python3.14` and its siblings to `python3.15` as well as changing `3.14.*` to `3.15.*`; check the unversioned `python3` and `python3-venv` pins too), and so do `rustc-1.93`, `cargo-1.93`, `rustfmt-1.93` and `rust-1.93-clippy`; a pin on only one of them can make `apt-get install` fail. The version is on `https://packages.ubuntu.com/resolute-updates/<package>` (or `resolute-security`), in `apt-cache policy <package>` on a 26.04 machine, or in `http://archive.ubuntu.com/ubuntu/dists/resolute-updates/<main|universe>/binary-amd64/Packages.gz`.
- **A new release.** When GitHub moves `ubuntu-latest` to the next LTS, a pinned major.minor may not exist there and `apt-get install` fails. That failure is the signal. Look up the versions in the new release the same way, change the pins and this page.
- Nothing checks the pins automatically. Because patch levels float, two packages of one family can briefly sit at different patch levels in `resolute-updates`; then `apt-get install` can fail without any change to the pins. Run the job again. If it keeps failing with the same patch levels, pin the lagging package family to one explicit full version from `apt-cache policy` (for example `python3.14=3.14.4-1ubuntu0.2`) until the archive has converged, then put the `MAJOR.MINOR.*` pin back.

Not covered by the pins, because they do not come from the Ubuntu archive: the macOS job uses the runner's own Xcode and Swift; the documentation build uses Zensical from PyPI in the isolated `.venv-docs/` environment (the documented exception); and the Semgrep job runs the Semgrep container image, because Semgrep is not an Ubuntu package either.
