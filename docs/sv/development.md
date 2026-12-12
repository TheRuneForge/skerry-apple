# Utveckling

Den engelska sidan `docs/development.md` är förlagan; den här kopian täcker det som ändrats i pull request-rutinen.



## Merge

Använd endast squash med GitHubs auto-merge; ingen merge-kö används. Låt PR:en vara Draft medan arbetet pågår. Slutför lokal validering, kodgranskning och säkerhetsgranskning innan den markeras Ready. Kräv en genomförd CodeRabbit-granskning av exakt aktuell head; SKIPPED och kvotbegränsning är inte granskningar. Bedöm alla fynd, inhämta ägarens uttryckliga godkännande av just denna PR, kontrollera obligatoriska kontroller och mänskliga godkännanden och aktivera därefter SHA-bunden squash auto-merge med `--match-head-commit`. Pusha inte efter aktivering; vid behov av en ny commit ska auto-merge stängas av, PR:en återföras till Draft och granskningsflödet upprepas. Gör aldrig en manuell merge eller försvaga skydden. Se `docs/sv/agents/repository-automation.md`.
