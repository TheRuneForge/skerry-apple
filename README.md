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

## Sponsors & open-source support

<p align="center">
  <a href="https://coderabbit.link/er-kam">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="docs/assets/sponsors/company-dark.svg">
      <img src="docs/assets/sponsors/company-light.svg" width="800" alt="Company sponsor: CodeRabbit">
    </picture>
  </a>
</p>

<p align="center">
  <a href="https://deepsource.com/pricing/">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="docs/assets/sponsors/deepsource-dark.svg">
      <img src="docs/assets/sponsors/deepsource-light.svg" width="800" alt="Open-source support: DeepSource">
    </picture>
  </a>
</p>

<p align="center">
  <a href="https://developers.openai.com/community/codex-for-oss">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="docs/assets/sponsors/openai-dark.svg">
      <img src="docs/assets/sponsors/openai-light.svg" width="800" alt="Open-source support: OpenAI / Codex">
    </picture>
  </a>
</p>

<p align="center">
  <a href="https://claude.com/contact-sales/claude-for-oss">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="docs/assets/sponsors/anthropic-dark.svg">
      <img src="docs/assets/sponsors/anthropic-light.svg" width="800" alt="Open-source support: Anthropic / Claude">
    </picture>
  </a>
</p>

<p align="center">
  <a href="https://semgrep.dev/pricing/">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="docs/assets/sponsors/semgrep-dark.svg">
      <img src="docs/assets/sponsors/semgrep-light.svg" width="800" alt="Open-source support: Semgrep">
    </picture>
  </a>
</p>

<p align="center">
  <a href="https://socket.dev/use-case/open-source-security">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="docs/assets/sponsors/socket-dark.svg">
      <img src="docs/assets/sponsors/socket-light.svg" width="800" alt="Open-source support: Socket">
    </picture>
  </a>
</p>

<p align="center">
  <a href="https://www.sonarsource.com/open-source/">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="docs/assets/sponsors/sonarsource-dark.svg">
      <img src="docs/assets/sponsors/sonarsource-light.svg" width="800" alt="Open-source support: SonarSource">
    </picture>
  </a>
</p>

<p align="center">
  <a href="https://github.com/apps/renovate">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="docs/assets/sponsors/renovate-dark.svg">
      <img src="docs/assets/sponsors/renovate-light.svg" width="800" alt="Open-source support: Renovate">
    </picture>
  </a>
</p>

<p align="center">
  <a href="https://www.cloudflare.com/lp/project-alexandria/">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="docs/assets/sponsors/cloudflare-dark.svg">
      <img src="docs/assets/sponsors/cloudflare-light.svg" width="800" alt="Open-source support: Cloudflare">
    </picture>
  </a>
</p>

<p align="center">
  <a href="https://www.docker.com/community/open-source/-application/">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="docs/assets/sponsors/docker-dark.svg">
      <img src="docs/assets/sponsors/docker-light.svg" width="800" alt="Open-source support: Docker">
    </picture>
  </a>
</p>

<p align="center">
  <a href="https://github.com/">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="docs/assets/sponsors/github-dark.svg">
      <img src="docs/assets/sponsors/github-light.svg" width="800" alt="Open-source support: GitHub">
    </picture>
  </a>
</p>

<p align="center">
  <a href="https://slack.com/pricing">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="docs/assets/sponsors/slack-dark.svg">
      <img src="docs/assets/sponsors/slack-light.svg" width="800" alt="Open-source support: Slack">
    </picture>
  </a>
</p>

<p align="center"><sub>Free plans and open-source program access are not direct financial sponsorship or endorsement.</sub></p>
