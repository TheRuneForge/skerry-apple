# REPO.md

Fakta, struktur och lokala kommandon för repositoryt. Agentregler finns i `AGENTS.md`.

## Om repositoryt

Skerry for Apple platforms är ett SSH- och värdhanteringsprojekt för Apples plattformar. Den rena Swift-kärnan och CLI-verktyget kan byggas på Linux och Apple-plattformar; den grafiska appen byggs med Xcode.

- Språk: Swift.
- Paket: Swift Package Manager; `Package.resolved` är incheckad.
- Standardbranch: `main`.
- Xcode-projektdefinition: `App/project.yml`.

## Struktur

| Sökväg | Innehåll |
|---|---|
| `Sources/` | Swift-paketets bibliotek och CLI. |
| `Tests/` | Swift-tester och CLI-relaterade tester. |
| `App/` | XcodeGen-specifikation, Apple-app och projektgenerering. |
| `Package.swift` | Swift Package Manager-paket och beroenden. |
| `Package.resolved` | Låsta Swift-beroenden. |
| `docs/`, `zensical.toml` | Dokumentation och navigation. |
| `requirements-docs.txt` | Låsta dokumentationsberoenden. |
| `.github/` | CI, dokumentation, release-please och Actions Lock. |

## Lokala kontroller

Kör från repositoryts rot:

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

## Verktyg och beroenden

- Swift-paketets beroenden och versioner definieras i `Package.swift` och låses i `Package.resolved`.
- SwiftTerm och XcodeGen för appen hanteras via `App/project.yml` och projektets dokumentation.
- `requirements-docs.txt` styr dokumentationsverktygen.
- `CHANGELOG.md` hanteras av release-please och redigeras inte manuellt.
