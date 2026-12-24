# Skerry för Apples plattformar

En app för SSH och värdhantering för macOS, iOS och tvOS, skriven i Swift. SSH-transporten är ren SwiftNIO-kod i ett bibliotek som appen och en kommandoradsklient delar.

| Del | Sökväg | Vad det är |
| --- | --- | --- |
| Kärnbibliotek | `Sources/SSHCore` | SSH-skal och exec, SFTP, portvidarebefordran, SOCKS-proxy, värd- och nyckelhantering, Telnet, seriell anslutning, WireGuard-profiler, S3-lagring, integrationer med serverprogramvara, krypterad synkning |
| Kommandoradsklient | `Sources/skerry-cli` | En liten klient som provkör kärnan mot en riktig server |
| Apple-appen | `App/` | SwiftUI-app för iOS och macOS, med en separat tvOS-app i `App/TVApp`, byggd i Xcode med SwiftTerm som terminal |
| Tester | `Tests/` | `SSHCoreTests` (XCTest), ett test av CLI:ts lösenordsfråga och prototyptester |
| Dokumentation | `docs/` | Dokumentationssajten; repoinstruktioner och tekniska konventioner finns i `AGENTS.md` och `REPO.md` i roten |

Apparna för Linux, Windows och Android ligger i egna repon och delar ingen kod med det här paketet.

## Bygg och testa

Kräver Swift 6.1 eller nyare.

```sh
swift build
swift test
python3 Tests/cli_password_prompt_test.py
```

`SSHCore` och `skerry-cli` går även att bygga på Linux. Paketet riktar sig mot macOS 13 och iOS 16; appen mot iOS 17, macOS 14 och tvOS 17.

## Kommandoradsklienten

```sh
skerry-cli <användare@värd[:port]> "<kommando>"
skerry-cli -L [bindvärd:]bindport:målvärd:målport <användare@värd[:port]>   # lokal vidarebefordran
skerry-cli -R [bindvärd:]bindport:målvärd:målport <användare@värd[:port]>   # fjärrvidarebefordran
skerry-cli -D [bindvärd:]bindport <användare@värd[:port]>                   # SOCKS5-proxy
skerry-cli -J <[användare@]hoppvärd[:port]> <användare@värd[:port]> "<kommando>"   # ProxyJump
```

En `ProxyJump`-rad i `~/.ssh/config` används automatiskt; `-J` vinner när båda är satta. Lösenordet hämtas från `SKERRY_PASSWORD` eller efterfrågas i terminalen, och en Ed25519-nyckel kan anges som ett frö i hexformat i `SKERRY_ED25519_HEX`.

## Appen

`App/project.yml` är XcodeGen-specifikationen. På en Mac:

```sh
brew install xcodegen
sh App/generate-project.sh
open App/Skerry.xcodeproj
```

Sätt din egen bundle-identifierare och ditt signeringsteam i `App/project.yml` innan du kör på en enhet. SwiftTerm är låst till en exakt version i `App/project.yml` och höjs för hand. `App/fastlane` bygger och laddar upp iOS- och tvOS-apparna till TestFlight.

## Mer

- [Kom igång](docs/getting-started.md)
- [Arkitektur](docs/architecture.md): hur `SSHCore` är uppbyggt
- [Utveckling](docs/development.md): kontroller, CI, dokumentationssajten och automatisering
- [Migrering vid säkerhetshärdningen](docs/security-migration.md): källkodsbrytande ändringar för den som använder biblioteket

## Sponsorer och stöd till öppen källkod

<p align="center">
  <a href="https://www.coderabbit.ai/oss">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="https://www.coderabbit.ai/content/assets/white-typemark.svg">
      <img src="https://www.coderabbit.ai/content/assets/orange-typemark.svg" width="280" alt="CodeRabbit">
    </picture>
  </a>
</p>

<p align="center"><strong>CodeRabbit · Stöd för kodgranskning i öppen källkod</strong><br>
AI-stödda granskningar av pull requests via CodeRabbits program för öppen källkod för publika repon som uppfyller villkoren.</p>

> **Öppenhet:** Produktåtkomst, gratisplaner och rätt att delta i program för öppen källkod är inte samma sak som direkt ekonomisk sponsring. Avsnittet innebär inget penningbidrag eller godkännande om det inte uttryckligen anges.

### Verktyg och tjänster

| Område | Leverantör | Stöd eller erbjudande |
| --- | --- | --- |
| Kodgranskning och AI | [DeepSource](https://deepsource.com/pricing/) | Plan för öppen källkod för publika repon; AI Review och Autofix debiteras efter användning. |
| Kodgranskning och AI | [OpenAI / Codex](https://developers.openai.com/community/codex-for-oss) | Codex for Open Source tar emot ansökningar från maintainers; förmånerna beror på urvalet. |
| Kodgranskning och AI | [Anthropic / Claude](https://claude.com/contact-sales/claude-for-oss) | Claude for Open Source ger förmåner till utvalda maintainers som uppfyller villkoren. |
| Säkerhet och kvalitet | [Semgrep](https://semgrep.dev/pricing/) | Gratisutgåva för skanning av kod och leveranskedja; planens begränsningar gäller. |
| Säkerhet och kvalitet | [Socket](https://socket.dev/use-case/open-source-security) | Riskanalys av beroenden i öppen källkod, med en lokal brandväggsprodukt som tillval. |
| Säkerhet och kvalitet | [SonarSource](https://www.sonarsource.com/open-source/) | SonarQube Clouds erbjudande för öppen källkod till projekt som uppfyller villkoren. |
| Säkerhet och kvalitet | [Mend / Renovate](https://github.com/apps/renovate) | Renovates kostnadsfria GitHub-app för publika och privata repon; kan även driftas själv. |
| Infrastruktur | [Cloudflare](https://www.cloudflare.com/lp/project-alexandria/) | Krediter via Project Alexandria för projekt som uppfyller villkoren; Workers Builds har även en kvot i gratisplanen. |
| Infrastruktur | [Docker](https://www.docker.com/community/open-source/-application/) | Programmet Sponsored Open Source för projekt som uppfyller villkoren; godkännande krävs. |
| Infrastruktur och samarbete | [GitHub](https://github.com/) | Är värd för repona och samarbetsverktygen. GitHub Sponsors är en finansieringsplattform, inte sponsring från GitHub. |
| Samarbete | [Slack](https://slack.com/pricing) | Gratisplan för samarbete i team; en allmän gratisnivå, inte särskild sponsring av öppen källkod. |

Verktygen och erbjudandena ovan är erkännanden för hela organisationen; tillgänglighet, villkor och gränser skiljer sig mellan leverantörerna och kan ändras. Alla produkter är inte nödvändigtvis aktiverade i alla repon.
