# Arkitektur

`Package.swift` definierar ett bibliotek, `SSHCore`, och ett körbart program, `skerry-cli`. SwiftUI-appen i `App/` beror på paketet och lägger till terminalvyn (SwiftTerm), plattformslagring som nyckelringen och leverantörerna för molnsynkning.

`SSHCore` och `skerry-cli` använder bara SwiftNIO, NIOSSH och swift-crypto, så de går att bygga på Linux och på Apples plattformar. Bara `App/` kräver Xcode.

## SSH-transport

- `SSHSession`, `SSHShell`, `ExecHandler`: anslut, autentisera, öppna ett skal med en PTY eller kör ett enstaka kommando.
- `SSHTypes`, `SSHUserAuth`: vart man ska ansluta och vilka uppgifter som erbjuds.
- `SSHConfig`, `ConnectionPlanning`: läser `~/.ssh/config` (inklusive `ProxyJump`) och gör om en värd till en anslutningsplan.
- `HostKeyValidator`, `KnownHosts`: förtroende vid första användningen. Om filen med kända värdar inte kan skrivas avvisas anslutningen (se [migreringsanteckningarna](security-migration.md)).
- `GlueHandler`: kopplar ihop två kanaler, används för hoppvärdar och vidarebefordran.

## Nycklar och inloggningsuppgifter

`SSHKeyParser`, `KeyManagement`, `OpenSSHCertificate` (verifiering av CA-signatur), `SSHAgentClient`, `SecureEnclaveKey` (en nyckel som aldrig lämnar Secure Enclave), `BitwardenClient` (läser ett lösenord via ett lokalt `bw`-CLI) och `PrivateFile` (skriver filer med hemligheter med privata behörigheter).

## Vidarebefordran

`PortForward` (lokal vidarebefordran och fjärrvidarebefordran) och `SOCKSProxy` (SOCKS5 över en SSH-session).

## Filer och lagring

`SFTPProtocol` (SFTP version 3), `SFTPClient`, `SFTPUploadSource` och `ArchiveOperations` för filbläddraren, samt `S3Client` med `S3ConnectionStore` för S3-kompatibel objektlagring (Signature Version 4).

## Andra protokoll och nätverksverktyg

`Telnet` (okrypterat), `Serial`, `WakeOnLan`, `WireGuardConfig` med `WireGuardProfileStore`, `ExternalBinaryFetcher` (laddar ned och cachar en checksummerad hjälpbinär som `wireguard-go`) och `TailscaleStatus` (föreslår värdar utifrån `tailscale status --json`).

## Värdhantering

`Host` och `HostStore` (JSON på disk, filtrering på taggar), `Snippet` och `SnippetStore`, `CommandLibrary`, `AppSettings` och `SystemProbe`, som samlar in data till översikten över SSH utan någon agent på servern.

## Serverintegrationer över SSH

Var och en bygger ett kommando, kör det på värden och tolkar utdatan: `DockerService`, `KubernetesService` (`kubectl`), `ProxmoxService` (`qm`, `pct`, `pvesm`), `TrueNASService` (`midclt`), `UnraidService` (`mdcmd`), `GitHubService` (`gh`) och `CloudflareService` (`cloudflared`). `ProcessRunner` kör lokala underprocesser.

## Synkning

`SyncEngine` slår ihop värdlistor med hjälp av gravstenar för borttagna poster, `SyncCrypto` krypterar tillståndet på enheten innan det lämnar den och `SyncProvider` är lagringsgränssnittet. `OAuthPKCE` och `OAuthToken` stöder OAuth-flödena. Leverantörerna för Dropbox, Google Drive och OneDrive ligger i `App/`.

## Apparna

`App/` är SwiftUI-appen för iOS och macOS. `App/TVApp` är ett separat tvOS-mål med egen startpunkt och inloggning via enhetsflöde; dess källkod är undantagen från de andra målen i `App/project.yml`.
