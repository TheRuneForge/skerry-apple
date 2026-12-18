# Utveckling

Den engelska sidan `docs/development.md` är förlagan; den här kopian täcker det som ändrats i pull request-rutinen.



## Merge

Använd endast squash med GitHubs auto-merge; ingen merge-kö används. Låt PR:en vara Draft medan arbetet pågår och slutför lokal validering, kodgranskning och säkerhetsgranskning innan den markeras Ready. Använd inte CI eller granskningsbotar för felsökning, och starta inte CodeRabbit eller någon annan granskningsbot utan ägarens uttryckliga godkännande. Aktivera squash auto-merge direkt efter att en validerad PR markerats Ready; GitHub inväntar konfigurerade kontroller och obligatoriska godkännanden. Gör aldrig en manuell merge eller försvaga skydden. Följ rotfilen `AGENTS.md` för hela livscykeln.
