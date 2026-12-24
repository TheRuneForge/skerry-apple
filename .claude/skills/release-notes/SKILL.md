---
name: release-notes
description: Skriv ett utkast till versionsanteckningar från mergade PR:er och commits sedan senaste taggen.
disable-model-invocation: true
---

1. Hitta den senaste releasetaggen (`git describe --tags --abbrev=0`; finns ingen, använd hela historiken).
2. Lista commits sedan dess (`git log <tagg>..HEAD --oneline`) och gruppera dem: Funktioner, Rättningar, Säkerhet, Underhåll.
3. Skriv korta anteckningar för användare på svenska och hoppa över rent CI- och beroendebrus som inte rör säkerheten.
4. Lämna bara utkastet; tagga, pusha och publicera ingenting.
