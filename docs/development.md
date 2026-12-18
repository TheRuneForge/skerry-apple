# Development

## Checks before a push

```sh
swift build
swift test
python3 Tests/cli_password_prompt_test.py
```

`.swiftlint.yml` and `.swiftformat` configure the lint and format rules.

## Continuous integration

| Workflow | Runs | What it does |
| --- | --- | --- |
| CI (`ci.yml`) | non-draft pull requests targeting `dev` and `main` | Builds and tests the Swift packages and CLI. |
| Docs (`docs.yml`) | documentation changes in pull requests to `main` and pushes to `main`; manual dispatch | Builds the Zensical site and publishes it to GitHub Pages from `main`. |
| CodeQL | default setup | Code scanning for Swift, Python, JavaScript, Ruby and Actions. For Swift, autobuild builds the root package, so `SSHCore` and `skerry-cli` are analysed; `App/` and `Tests/` are not (an Xcode build under CodeQL's tracer took over 50 minutes per platform). The Swift job takes about 20 minutes either way, because CodeQL traces the whole build and extracts every dependency that is compiled |

Toolchains on Ubuntu runners are Ubuntu 26.04 packages pinned to their major.minor version (`package=MAJOR.MINOR.*`); action versions and resolved commit SHAs are recorded in `.github/workflows/actions.lock`. See `docs/agents/ubuntu-baseline.md` and `docs/agents/repository-automation.md`.

## Dependencies

Dependabot updates the root `Package.swift`, the fastlane gems and the workflow actions. Zensical is installed from PyPI into the repository-local .venv-docs/; this is the documented exception to the APT-only toolchain rule. SwiftTerm is the exception: it is pinned exactly in `App/project.yml`, which Dependabot cannot read, so bump it there by hand and regenerate the project (`sh App/generate-project.sh`). Do not add a second `Package.swift` for it: CodeQL's Swift autobuild would then build that manifest instead of the package.

## Documentation site

`zensical.toml` configures the site. Install Python and venv from Ubuntu APT, then install the pinned documentation toolchain into .venv-docs/:

```sh
sudo apt-get -o Acquire::Retries=3 install --allow-downgrades --yes --no-install-recommends 'python3=3.14.*' 'python3-venv=3.14.*'
/usr/bin/python3 -m venv .venv-docs
.venv-docs/bin/python -m pip install -r requirements-docs.txt
.venv-docs/bin/zensical build --clean --strict
```

`docs/agents/` is excluded from the site.


## Merging

Use squash auto-merge only; there is no merge queue. Keep each pull request in Draft while work is active. Complete local validation, code review and security review before marking it Ready. Require a completed CodeRabbit review of the exact current head; SKIPPED and rate-limited results are not reviews. Resolve or assess all findings, obtain the owner's explicit approval of this specific PR, verify required checks and human approvals, then enable SHA-bound squash auto-merge with `--match-head-commit`. Do not push after enabling auto-merge; if a new commit is needed, disable it, return the PR to Draft and repeat the review gate. Never manually merge or weaken protections. See `docs/agents/repository-automation.md`.
