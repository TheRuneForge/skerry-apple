# Skerry for Apple platforms

An SSH and host-management app for macOS, iOS and tvOS, written in Swift. The SSH transport is pure SwiftNIO code in a library that the app and a command-line client share.

| Part | Path | What it is |
| --- | --- | --- |
| Core library | `Sources/SSHCore` | SSH shell and exec, SFTP, port forwarding, SOCKS proxy, host and key handling, Telnet, serial, WireGuard profiles, S3 storage, integrations with server software, encrypted sync |
| Command-line client | `Sources/skerry-cli` | A small client that exercises the core against a real server |
| Apple app | `App/` | SwiftUI app for iOS and macOS, with a separate tvOS app in `App/TVApp`, built in Xcode with SwiftTerm as the terminal |
| Tests | `Tests/` | `SSHCoreTests` (XCTest), a CLI password-prompt test and prototype tests |
| Documentation | `docs/` | The documentation site; `docs/agents/` holds notes for coding agents and is not published |

The Linux, Windows and Android apps live in their own repositories and share no code with this package.

## Build and test

Requires Swift 6.1 or newer.

```sh
swift build
swift test
python3 Tests/cli_password_prompt_test.py
```

`SSHCore` and `skerry-cli` also build on Linux. The package targets macOS 13 and iOS 16; the app targets iOS 17, macOS 14 and tvOS 17.

## Command-line client

```sh
skerry-cli <user@host[:port]> "<command>"
skerry-cli -L [bindHost:]bindPort:targetHost:targetPort <user@host[:port]>   # local forward
skerry-cli -R [bindHost:]bindPort:targetHost:targetPort <user@host[:port]>   # remote forward
skerry-cli -D [bindHost:]bindPort <user@host[:port]>                         # SOCKS5 proxy
skerry-cli -J <[user@]jumphost[:port]> <user@host[:port]> "<command>"       # ProxyJump
```

A `ProxyJump` line in `~/.ssh/config` is used automatically; `-J` wins when both are set. The password comes from `SKERRY_PASSWORD` or is asked for on the terminal, and an Ed25519 key can be given as a hex seed in `SKERRY_ED25519_HEX`.

## The app

`App/project.yml` is the XcodeGen spec. On a Mac:

```sh
brew install xcodegen
sh App/generate-project.sh
open App/Skerry.xcodeproj
```

Set your own bundle identifier and signing team in `App/project.yml` before running on a device. SwiftTerm is pinned exactly in `App/project.yml` and bumped by hand. `App/fastlane` builds and uploads the iOS and tvOS apps to TestFlight.

## More

- [Get started](docs/getting-started.md)
- [Architecture](docs/architecture.md): how `SSHCore` is organised
- [Development](docs/development.md): checks, CI, the documentation site and automation
- [Security hardening migration](docs/security-migration.md): source-breaking changes for library consumers

## Tools & open-source support

These projects use and benefit from developer tools and services from [GitHub](https://github.com/), [Cloudflare](https://www.cloudflare.com/), [CodeRabbit](https://www.coderabbit.ai/oss), [DeepSource](https://deepsource.com/), [Mend Renovate](https://github.com/apps/renovate), [Semgrep](https://semgrep.dev/), [Slack](https://slack.com/), [Socket](https://socket.dev/), [SonarSource](https://www.sonarsource.com/open-source/), [Docker](https://www.docker.com/), [OpenAI](https://openai.com/) and [Anthropic](https://www.anthropic.com/). Some provide free services for public repositories; others operate general free tiers or selective open-source programmes.

See [SPONSORS.md](SPONSORS.md) for official programme links, details and eligibility. This acknowledgement distinguishes free product access from confirmed cash sponsorships.
