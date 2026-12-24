# Migrering vid säkerhetshärdningen

## Källkodskompatibilitet

De publika enum-typerna innehåller nu `SSHError.knownHostsUnavailable` och `KnownHosts.Verdict.storageFailure`. Tilläggen bryter källkoden för användare med uttömmande switch-satser: lägg till grenar för de nya fallen (eller en lämplig default). Behandla båda som att värdförtroendet inte kunde fastställas; acceptera inte värdnyckeln när den inte kan sparas.

`ExternalBinaryError` får dessutom `invalidBinaryName`, `invalidChecksum` och `downloadTooLarge`. De bryter uttömmande switch-satser på samma sätt: hantera de nya fallen eller lägg till en default.

## Synklänkar

Push bevarar fortfarande synkfilens symboliska länkar och uppdaterar de vanliga filer de pekar på. Varje länk måste ligga i en katalog som ägs av den aktuella användaren och saknar skrivrättighet för grupp och övriga. Länkar i kataloger som inte är betrodda misslyckas nu i stället för att godkänna sina egna mål. Relativa mål och länkkedjor löses upp från fastlåsta katalogdeskriptorer, med en gräns på 40 länkar.

## Autentisering vid nedladdning

Skicka in en session vars `delegate` implementerar utmaningsanropen i `URLSessionDelegate` och/eller `URLSessionTaskDelegate`. Båda vidarebefordras på sessionens delegatkö med den angivna sessionens identitet; anrop på uppgiftsnivå får den faktiska nedladdningsuppgiften. Regler för certifikatlåsning bör granska utmaningen och uppgiftens förfrågan i stället för att kräva att uppgiften finns i den angivna sessionens uppgiftslista. Delegater per uppgift som satts på andra, befintliga uppgifter kan inte konfigurera den nya förfrågan.

## Kompatibilitetsnotis för PR-beskrivningen

Ändringen lägger till de publika felfallen `SSHError.knownHostsUnavailable` och `KnownHosts.Verdict.storageFailure`. Användare med uttömmande switch-satser måste hantera de nya fallen. Misslyckas lagringen av värdnyckeln avvisas anslutningen.
