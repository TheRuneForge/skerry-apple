# Architecture

`Package.swift` defines one library, `SSHCore`, and one executable, `skerry-cli`. The SwiftUI app in `App/` depends on the package and adds the terminal view (SwiftTerm), platform storage such as the Keychain, and the cloud sync providers.

`SSHCore` and `skerry-cli` use only SwiftNIO, NIOSSH and swift-crypto, so they build on Linux and on Apple platforms. Only `App/` needs Xcode.

## SSH transport

- `SSHSession`, `SSHShell`, `ExecHandler`: connect, authenticate, open a shell with a PTY or run a single command.
- `SSHTypes`, `SSHUserAuth`: where to connect and which credentials to offer.
- `SSHConfig`, `ConnectionPlanning`: read `~/.ssh/config` (including `ProxyJump`) and turn a host into a connection plan.
- `HostKeyValidator`, `KnownHosts`: trust on first use. If the known-hosts file cannot be written the connection is rejected (see the [migration notes](security-migration.md)).
- `GlueHandler`: joins two channels, used for jump hosts and forwarding.

## Keys and credentials

`SSHKeyParser`, `KeyManagement`, `OpenSSHCertificate` (CA signature verification), `SSHAgentClient`, `SecureEnclaveKey` (a key that never leaves the Secure Enclave), `BitwardenClient` (reads a password through a local `bw` CLI) and `PrivateFile` (writes files that hold secrets with private permissions).

## Forwarding

`PortForward` (local and remote forwards) and `SOCKSProxy` (SOCKS5 over an SSH session).

## Files and storage

`SFTPProtocol` (SFTP version 3), `SFTPClient`, `SFTPUploadSource` and `ArchiveOperations` for the file browser, and `S3Client` with `S3ConnectionStore` for S3-compatible object storage (Signature Version 4).

## Other protocols and network tools

`Telnet` (unencrypted), `Serial`, `WakeOnLan`, `WireGuardConfig` with `WireGuardProfileStore`, `ExternalBinaryFetcher` (downloads and caches a checksummed helper binary such as `wireguard-go`) and `TailscaleStatus` (suggests hosts from `tailscale status --json`).

## Host management

`Host` and `HostStore` (JSON on disk, tag filtering), `Snippet` and `SnippetStore`, `CommandLibrary`, `AppSettings` and `SystemProbe`, which collects dashboard data over SSH without an agent on the server.

## Server integrations over SSH

Each one builds a command, runs it on the host and parses the output: `DockerService`, `KubernetesService` (`kubectl`), `ProxmoxService` (`qm`, `pct`, `pvesm`), `TrueNASService` (`midclt`), `UnraidService` (`mdcmd`), `GitHubService` (`gh`) and `CloudflareService` (`cloudflared`). `ProcessRunner` runs local subprocesses.

## Sync

`SyncEngine` merges host lists using tombstones for deleted entries, `SyncCrypto` encrypts the state on the device before it leaves, and `SyncProvider` is the storage interface. `OAuthPKCE` and `OAuthToken` support the OAuth flows. The Dropbox, Google Drive and OneDrive providers live in `App/`.

## The apps

`App/` is the iOS and macOS SwiftUI app. `App/TVApp` is a separate tvOS target with its own entry point and device-flow sign-in; its sources are excluded from the other targets in `App/project.yml`.
