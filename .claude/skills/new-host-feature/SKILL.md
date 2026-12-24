---
name: new-host-feature
description: Skapa stommen till en ny SwiftUI-vy i App/ enligt projektets konventioner.
disable-model-invocation: true
argument-hint: <Funktionsnamn>
---

Skapa `App/$ARGUMENTS`View.swift efter mönster av `App/PortForwardView.swift`:
- Omslut filen med `#if canImport(SwiftUI)`; importera SwiftUI och SSHCore.
- Lägg tillståndet i en `@MainActor final class <Namn>Model: ObservableObject` med `@Published`-tillstånd och `errorMessage`.
- Skriv gränssnittstext och dokumentationskommentarer på svenska, som i koden runt omkring.
- Lägg logik som inte behöver något gränssnitt i `Sources/SSHCore` (det bygger på Linux) och lägg till tester i `Tests/SSHCoreTests`.
- Registrera nya filer via `App/project.yml` bara om källorna inte plockas upp med jokertecken. Kör inte xcodegen här.
Kör sedan färdigheten `pre-push-check`.
