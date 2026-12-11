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
| CI (ci.yml) | pull requests targeting dev, excluding Markdown- and docs/-only changes | Builds and tests the Swift packages and CLI. |
| Docs (docs.yml) | documentation pull requests targeting dev or main; documentation-input pushes to main | Builds the MkDocs site and publishes it to GitHub Pages from main. |
| CodeQL | default setup | Code scanning for Swift, Python, JavaScript, Ruby and Actions. For Swift, autobuild builds the root package, so `SSHCore` and `skerry-cli` are analysed; `App/` and `Tests/` are not (an Xcode build under CodeQL's tracer took over 50 minutes per platform). The Swift job takes about 20 minutes either way, because CodeQL traces the whole build and extracts every dependency that is compiled |

Toolchains on Ubuntu runners are Ubuntu 26.04 packages pinned to their major.minor version (`package=MAJOR.MINOR.*`); action versions and resolved commit SHAs are recorded in `.github/workflows/actions.lock`. See `docs/agents/ubuntu-baseline.md` and `docs/agents/repository-automation.md`.

## Dependencies

Dependabot updates the root `Package.swift`, the fastlane gems and the workflow actions. MkDocs and its Material theme come from Ubuntu APT. SwiftTerm is the exception: it is pinned exactly in `App/project.yml`, which Dependabot cannot read, so bump it there by hand and regenerate the project (`sh App/generate-project.sh`). Do not add a second `Package.swift` for it: CodeQL's Swift autobuild would then build that manifest instead of the package.

## Documentation site

`mkdocs.yml` configures the site. Install the documentation tools from Ubuntu APT and build it with:

```sh
sudo apt-get install mkdocs=1.6.* mkdocs-material=9.6.*
mkdocs build --clean --strict
```

`docs/agents/` is excluded from the site.

## Merging

Squash merges only; there is no merge queue. Keep changes in a Draft PR until implementation and local checks are complete. Mark it Ready, obtain a completed CodeRabbit review of the exact current head, resolve or assess findings, then enable squash auto-merge with required checks and approvals intact. Workflow changes require the owner review specified by CODEOWNERS. See docs/agents/repository-automation.md.
