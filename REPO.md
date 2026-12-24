# REPO.md

Fakta, struktur och lokala kommandon för repositoryt. Agentregler finns i `AGENTS.md`.

## Om repositoryt

Skerry for Apple platforms är ett SSH- och värdhanteringsprojekt för Apples plattformar. Den rena Swift-kärnan och CLI-verktyget kan byggas på Linux och Apple-plattformar; den grafiska appen byggs med Xcode.

- Språk: Swift.
- Paket: Swift Package Manager (`swift-tools-version:5.9`, macOS 13 och iOS 16 som lägsta plattformar); `Package.resolved` är incheckad.
- Mål: biblioteket `SSHCore` och körbara `skerry-cli`.
- Standardbranch: `main`.
- Xcode-projektdefinition: `App/project.yml`.

## Struktur

| Sökväg | Innehåll |
|---|---|
| `Sources/` | Swift-paketets bibliotek och CLI. |
| `Tests/` | Swift-tester och CLI-relaterade tester. |
| `App/` | Apple-appens källkod, `project.yml` (XcodeGen), `generate-project.sh`, `fastlane/` och `Gemfile`. |
| `.swiftformat`, `.swiftlint.yml` | Konfiguration för formatering och lintning. Ingen CI-workflow kör dem. |
| `Package.swift` | Swift Package Manager-paket och beroenden. |
| `Package.resolved` | Låsta Swift-beroenden. |
| `docs/`, `zensical.toml`, `overrides/` | Dokumentation, konfiguration och temaöverskrivningar. |
| `requirements-docs.txt` | Låsta dokumentationsberoenden. |
| `release-please-config.json`, `.release-please-manifest.json`, `version.txt` | Konfiguration och version för release-please. |
| `.github/` | CI, dokumentation, fynd till issues, release-please och Actions Lock. |

## Lokala kontroller

CI kör Swift-kontrollerna på en macOS-runner. Kör från repositoryts rot:

```sh
swift build
swift test
python3 Tests/cli_password_prompt_test.py
```

På macOS kan app-projektet genereras med XcodeGen:

```sh
sh App/generate-project.sh
```

Dokumentation:

```sh
python3 -m venv .venv-docs
.venv-docs/bin/pip install --require-hashes -r requirements-docs.txt
.venv-docs/bin/zensical build --clean --strict
```

### Nya tystningsdirektiv

CI stoppar nya direktiv som tystar skannrar eller lintare i en PR (`.github/workflows/no-suppressions.yml`). Samma kontroll lokalt mot `origin/main` (ingen träff betyder godkänt):

```sh
P=$(sed -n "s/.*grep -Ei '\(.*\)' <<<.*/\1/p" .github/workflows/no-suppressions.yml)
git fetch origin
git diff -U0 origin/main...HEAD -- . ':!.github/workflows/no-suppressions.yml' | grep -Ei "$P" && echo "Fel: nya tystningsdirektiv" || echo "OK"
```

### Skannrar

Repositoryts filer definierar inga säkerhets-, beroende- eller hemlighetsskannrar utöver kontrollerna ovan. Skanning som körs på GitHub är inställningar utanför repositoryt och beskrivs inte här.

## Verktygskedja

- Swift-paketets beroenden och versioner definieras i `Package.swift` och låses i `Package.resolved`.
- SwiftTerm och XcodeGen för appen hanteras via `App/project.yml` och projektets dokumentation.
- Dokumentationsjobbet i CI installerar python3 och python3-venv 3.14.* från Ubuntu APT. Swift-jobben körs på en macOS-runner.

## Dokumentation

- Byggs med Zensical. Konfiguration och navigation ligger i `zensical.toml`.
- Hela den låsta beroendeuppsättningen ligger i `requirements-docs.txt` med exakt version och hashar för alla paket och installeras med `--require-hashes` i `.venv-docs/`. Blanda den inte med applikationens beroenden.
- Python och stödet för virtuella miljöer kommer från Ubuntu APT. Zensical är det enda PyPI-undantaget.
- Dokumentationen publiceras till GitHub Pages från `main`.

## Versioner, releaser och beroenden

- release-please (`release-type: simple`, paket `skerry-apple`) uppdaterar `version.txt`, manifestet och `CHANGELOG.md`. Redigera inte `CHANGELOG.md` för hand.
- `feat:` ger minor, `fix:` ger patch och `!` eller en `BREAKING CHANGE:`-fotnot ger major. Andra typer är `docs`, `test`, `refactor`, `ci` och `chore`.
- Dependabot kontrollerar `github-actions`, `swift`, `bundler` och `pip`.
- `.github/workflows/actions.lock` skapas av `gh actions-lock` och redigeras inte för hand.

## Fynd till issues

`.github/workflows/fynd-till-issues.yml` skapar och uppdaterar dagligen issues av fynd från code scanning, Dependabot och code quality. Issuen har alla detaljer om fyndet, även kodutdrag och rådata, så att det kan åtgärdas utan behörighet till säkerhetsfliken. Repot är publikt, så issuen är det också.
