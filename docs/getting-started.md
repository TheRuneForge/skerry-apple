# Kom igång

## Krav

Swift 6.1 eller nyare. Appen i `App/` går bara att bygga i Xcode; Xcode-projektet genereras från `App/project.yml` med `App/generate-project.sh` (XcodeGen).

## Uppbyggnad

- `Sources/SSHCore` är kärnbiblioteket: SSH-skal, SFTP, portvidarebefordran, värdlagring, kända värdar, S3-kompatibel lagring, krypterad synkning.
- `Sources/skerry-cli` är en liten kommandoradsklient byggd på biblioteket.
- `App/` är SwiftUI-appen.

## Bygg och testa

```sh
swift build
swift test
```

`SSHCore` och `skerry-cli` går även att bygga på Linux. Innan du kör iOS-appen på en enhet sätter du din egen bundle-identifierare och ditt signeringsteam i `App/project.yml`. Det räcker inte ensamt: vid manuell signering måste du också installera en provisioneringsprofil för utveckling som matchar din bundle-identifierare, ditt team och din enhet, och sätta iOS-målets `PROVISIONING_PROFILE_SPECIFIER` för Debug till profilens namn. Alternativt ställer du in automatisk signering (`CODE_SIGN_STYLE: Automatic`), sätter iOS-målets `CODE_SIGN_IDENTITY` för Release till `Apple Development`, tar bort de manuella profilangivelserna för det målet och låter Xcode hantera signeringen med ditt team. Generera om Xcode-projektet efter att du ändrat `App/project.yml`.

Nästa: [arkitektur](architecture.md) och [utveckling](development.md).
