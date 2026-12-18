# Skerry for Apple platforms

An SSH and host-management app for macOS, iOS and tvOS, written in Swift. The SSH transport is pure SwiftNIO code in a library that the app and a command-line client share.

| Part | Path | What it is |
| --- | --- | --- |
| Core library | `Sources/SSHCore` | SSH shell and exec, SFTP, port forwarding, SOCKS proxy, host and key handling, Telnet, serial, WireGuard profiles, S3 storage, integrations with server software, encrypted sync |
| Command-line client | `Sources/skerry-cli` | A small client that exercises the core against a real server |
| Apple app | `App/` | SwiftUI app for iOS and macOS, with a separate tvOS app in `App/TVApp`, built in Xcode with SwiftTerm as the terminal |
| Tests | `Tests/` | `SSHCoreTests` (XCTest), a CLI password-prompt test and prototype tests |
| Documentation | `docs/` | The documentation site; repository instructions and technical conventions are kept in the root `AGENTS.md` and `REPO.md` files |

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
  <a href="https://www.coderabbit.ai/oss">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="https://www.coderabbit.ai/content/assets/white-typemark.svg">
      <img src="https://www.coderabbit.ai/content/assets/orange-typemark.svg" width="280" alt="CodeRabbit">
    </picture>
  </a>
</p>

<p align="center"><strong>CodeRabbit · Open-source code review support</strong><br>
AI-powered pull-request reviews through CodeRabbit's open-source program for eligible public repositories.</p>

> **Transparency:** Product access, free plans and eligibility for open-source programs are not the same as direct financial sponsorship. This section does not imply a cash contribution or endorsement unless explicitly stated.

### Tools & services

| Area | Provider | Support or offering |
| --- | --- | --- |
| Code review & AI | [DeepSource](https://deepsource.com/pricing/) | Open-source plan for public repositories; AI Review and Autofix are usage-priced. |
| Code review & AI | [OpenAI / Codex](https://developers.openai.com/community/codex-for-oss) | Codex for Open Source accepts maintainer applications; benefits depend on selection. |
| Code review & AI | [Anthropic / Claude](https://claude.com/contact-sales/claude-for-oss) | Claude for Open Source offers benefits to selected eligible maintainers. |
| Security & quality | [Semgrep](https://semgrep.dev/pricing/) | Free Edition for code and supply-chain scanning; plan limits apply. |
| Security & quality | [Socket](https://socket.dev/use-case/open-source-security) | Open-source dependency risk analysis, with an optional local firewall product. |
| Security & quality | [SonarSource](https://www.sonarsource.com/open-source/) | SonarQube Cloud open-source offering for eligible projects. |
| Security & quality | [Mend / Renovate](https://github.com/apps/renovate) | Free Renovate GitHub app for public and private repositories; can also be self-hosted. |
| Infrastructure | [Cloudflare](https://www.cloudflare.com/lp/project-alexandria/) | Project Alexandria credits for qualifying projects; Workers Builds also has a free-plan allowance. |
| Infrastructure | [Docker](https://www.docker.com/community/open-source/-application/) | Sponsored Open Source program for eligible projects; approval is required. |
| Infrastructure & collaboration | [GitHub](https://github.com/) | Hosts the repositories and collaboration tools. GitHub Sponsors is a funding platform, not a sponsorship from GitHub. |
| Collaboration | [Slack](https://slack.com/pricing) | Free plan for team collaboration; a general free tier, not a dedicated open-source sponsorship. |

The tools and offers above are organization-wide acknowledgements; availability, eligibility and limits vary by provider and may change. Not every product is necessarily enabled in every repository.
