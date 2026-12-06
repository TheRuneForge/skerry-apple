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
| `ci.yml` | merge queue only | `swift build`, `swift test` and the two Python tests on `macos-latest` |
| `security.yml` | merge queue, weekly | Semgrep SAST with SARIF upload to code scanning; pull requests from forks upload no SARIF and get a text summary in the job log |
| `codeql.yml` | `main` after a merge, weekly, manual | Code scanning for Swift, Python, JavaScript, Ruby and Actions. For Swift, autobuild builds the root package, so `SSHCore` and `skerry-cli` are analysed; `App/` and `Tests/` are not (an Xcode build under CodeQL's tracer took over 50 minutes per platform). The Swift job takes about 20 minutes either way, because CodeQL traces the whole build and extracts every dependency that is compiled. It does not run on pull requests, because the Swift job waits for a macOS runner |
| `pages.yml` | pull requests, `main` | Builds the documentation with zensical; deploys it to GitHub Pages from `main` |
| `labeler.yml`, `assign.yml`, `security-alert-issues.yml` | pull requests, issues, schedule | Labels, assignees and security alert issues |

Toolchains on Ubuntu runners are Ubuntu 26.04 packages pinned to their major.minor version (`package=MAJOR.MINOR.*`); actions are pinned by commit SHA. See `docs/agents/ubuntu-baseline.md` and `docs/agents/repository-automation.md`.

## Dependencies

Dependabot updates the root `Package.swift`, the fastlane gems, the documentation tools and the workflow actions. SwiftTerm is the exception: it is pinned exactly in `App/project.yml`, which Dependabot cannot read, so bump it there by hand and regenerate the project (`sh App/generate-project.sh`). Do not add a second `Package.swift` for it: CodeQL's Swift autobuild would then build that manifest instead of the package.

## Documentation site

`zensical.toml` configures the site and `requirements-docs.txt` pins zensical. Build it with:

```sh
python3 -m venv .venv
. .venv/bin/activate
pip install --no-deps -r requirements-docs.txt
zensical build --clean --strict
```

`docs/agents/` is excluded from the site.

## Merging

Squash merges only, through GitHub's merge queue, with signed commits and code-owner review for workflow changes. Mark the pull request ready and enable auto-merge in the same step, once its content is final (reviews run, checks green, no findings), and let the queue merge it. See `docs/agents/repository-automation.md`.
