# Utveckling

## Kontroller före en push

```sh
swift build
swift test
python3 Tests/cli_password_prompt_test.py
```

`.swiftlint.yml` och `.swiftformat` konfigurerar reglerna för lintning och formatering.

## Kontinuerlig integration

| Workflow | Körs vid | Vad det gör |
| --- | --- | --- |
| CI (`ci.yml`) | pull requests mot `main` | Bygger och testar Swift-paketen och CLI:t. |
| Dokumentation (`docs.yml`) | pull requests som rör dokumentationen, `main` | Bygger Zensical-sajten och publicerar den på GitHub Pages från `main`. |
| Fynd till issues (`fynd-till-issues.yml`) | dagligen och manuellt | Skapar issues av fynd från code scanning, Dependabot och code quality. |
| CodeQL | standardinställningen (default setup) | Kodskanning för Swift, Python, JavaScript, Ruby och Actions. För Swift bygger autobuild rotpaketet, så `SSHCore` och `skerry-cli` analyseras; `App/` och `Tests/` gör det inte (ett Xcode-bygge under CodeQL:s spårare tog över 50 minuter per plattform). Swift-jobbet tar ungefär 20 minuter i båda fallen, eftersom CodeQL spårar hela bygget och extraherar varje beroende som kompileras |

Verktygskedjorna på Ubuntu-runners är paket från Ubuntu 26.04 låsta till major.minor-version (`package=MAJOR.MINOR.*`); actionversioner och upplösta commit-SHA:er finns i `.github/workflows/actions.lock`. Se `REPO.md` för låsningar av Ubuntus verktygskedja och `AGENTS.md` för repo- och pull request-regler.

## Beroenden

Dependabot uppdaterar `Package.swift` i roten, fastlane-gemmen och workflow-actions. Zensical installeras från PyPI i den repolokala katalogen .venv-docs/; det är det dokumenterade undantaget från regeln om enbart APT för verktygskedjan. SwiftTerm är undantaget: det är låst till en exakt version i `App/project.yml`, som Dependabot inte kan läsa, så höj det för hand där och generera om projektet (`sh App/generate-project.sh`). Lägg inte till en andra `Package.swift` för det: CodeQL:s Swift-autobuild skulle då bygga det manifestet i stället för paketet.

## Dokumentationssajten

`zensical.toml` konfigurerar sajten. Installera Python och venv från Ubuntu APT och sedan den låsta dokumentationsverktygskedjan i .venv-docs/:

```sh
sudo apt-get -o Acquire::Retries=3 install --allow-downgrades --yes --no-install-recommends 'python3=3.14.*' 'python3-venv=3.14.*'
/usr/bin/python3 -m venv .venv-docs
.venv-docs/bin/python -m pip install -r requirements-docs.txt
.venv-docs/bin/zensical build --clean --strict
```

## Merge

Använd endast squash med GitHubs auto-merge; ingen merge-kö används. Låt PR:en vara Draft medan arbetet pågår och slutför lokal validering, kodgranskning och säkerhetsgranskning innan den markeras Ready. Använd inte CI eller granskningsbotar för felsökning, och starta inte CodeRabbit eller någon annan granskningsbot utan ägarens uttryckliga godkännande. Aktivera squash auto-merge direkt efter att en validerad PR markerats Ready; GitHub inväntar konfigurerade kontroller och obligatoriska godkännanden. Gör aldrig en manuell merge eller försvaga skydden. Följ rotfilen `AGENTS.md` för hela livscykeln.
