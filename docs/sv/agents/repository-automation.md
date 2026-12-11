# Automatisering i repot

Den här sidan beskriver den automation som faktiskt är aktiverad i repot och vilka kontroller som krävs innan en ändring mergas.

## Grenar och skydd

- Feature- och underhålls-PR:er riktas mot dev. main är releasegrenen; befordran från dev till main styrs av ägaren.
- Pusha aldrig direkt till dev eller main. Aktuella GitHub-rulesets styr vilka obligatoriska kontroller och godkännanden som krävs.
- Pull requests mergas med squash och linjär historik. Ändringar i .github/workflows/, .github/scripts/ eller CODEOWNERS kräver ägargranskningen som anges i CODEOWNERS.
- Ingen merge-kö används. Lägg inte till en kö eller merge_group-triggers utan uttrycklig begäran från ägaren.

## Pull request-livscykel

1. Öppna en Draft-PR och låt den vara Draft medan arbetet pågår.
2. Kör relevanta tester, linters, kodgranskning och säkerhetsgranskning lokalt. Samla relaterade fixar i en signerad commit och en push; använd inte CI eller granskningsbotar för felsökning.
3. När implementationen och den lokala valideringen är klara, markera PR:en Ready for review. Aktivera inte auto-merge ännu.
4. Verifiera att CodeRabbit har granskat exakt aktuell PR-head. En överhoppad check, kvotbegränsning eller grön status utan en faktisk granskningsinlämning räknas inte. Det här publika repot kräver manuell start: använd kryssrutan Trigger review i CodeRabbits statuskommentar eller kommentaren @coderabbitai review. Kontrollera att granskningens commit-SHA motsvarar aktuell PR-head. Vid kvotbegränsning väntar du på inkluderad kapacitet; använd inte betalda eller on-demand-granskningar.
5. Om ett fynd kräver en ny commit, återställ PR:en till Draft, åtgärda alla öppna fynd i en sammanhållen signerad commit och en push, validera lokalt, markera sedan Ready och invänta en ny granskning. Pusha aldrig nytt arbete till en Ready-PR.
6. Aktivera auto-merge med squash först när aktuell head har granskats, fynden är åtgärdade eller uttryckligen bedömda, obligatoriska kontroller är gröna och nödvändiga mänskliga godkännanden finns. Knyt aktiveringen till granskad SHA med gh pr merge --auto --squash --match-head-commit "$REVIEWED_HEAD_SHA". Låt auto-merge vara avstängt medan granskningen väntar.
7. Slå inte ihop PR:er manuellt och skapa inga merge-/rebase-commits. Ändra inte PR-head efter att auto-merge aktiverats.

## Workflows

- .github/workflows/ci.yml kör Swift-bygge, tester och CLI-testet för lösenordspromptar på pull requests mot dev. Ändringar som enbart gäller Markdown eller docs/ hoppas över. Workflowet använder macos-latest.
- .github/workflows/docs.yml bygger MkDocs-sajten för dokumentations-PR:er mot dev eller main. En push till main bygger och publicerar sajten till GitHub Pages när dokumentationsunderlag ändras. MkDocs och Material installeras från Ubuntu APT med major.minor-pinnar. Äldre publiceringskörningar hoppas bara över när en senare main-commit också ändrar dokumentationsunderlag; en senare commit som enbart ändrar källkod gör inte det redan byggda dokumentationsartefaktet inaktuellt.
- .github/workflows/release-please.yml körs vid pushar till main och riktar release-PR:en mot main. När release-PR:en mergas skapas versionstaggen och GitHub-releasen.
- Det finns inget workflow för automatisk stängning av inaktuella issues. Etiketter och ansvariga hanteras manuellt i GitHub. Bevaka säkerhetslarm i repots flik Security och via GitHubs aviseringar; inget workflow omvandlar dessa larm till issues.

## Beroenden och action-låsning

Dependabot uppdaterar Swift-paket, fastlane-gems, Python-krav och GitHub Actions varje vecka med sju dagars cooldown. swift-nio är exakt pinnat eftersom nyare versioner inte kompilerar på Windows med Swift 6 strict concurrency. SwiftTerm är pinnat i App/project.yml och måste uppdateras där för hand. MkDocs och Material-temat kommer från Ubuntu APT och hanteras inte av Dependabot.

Workflow-actions registreras i .github/workflows/actions.lock, som genereras av gh actions-lock. Redigera inte låsfilen för hand.
