---
name: pre-push-check
description: Kör projektets kvalitetsgrind (bygge, tester, diffgranskning mot AGENTS.md) före push.
disable-model-invocation: true
---

Följ kvalitetsgrinden i avsnitt 2 i AGENTS.md. Pusha inte som en del av den här färdigheten.

1. Kör `swift build`, `swift test` och `python3 Tests/cli_password_prompt_test.py`.
   Om `swift` inte är installerat (till exempel Linux utan verktygskedja), säg det uttryckligen: kontrollen kördes inte.
2. Granska hela diffen (`git diff origin/HEAD...` plus ospårade filer) efter fel i korrekthet,
   säkerhet (hemligheter, verifiering av värdnycklar, nyckelhantering), felhantering och gränsfall.
3. Bekräfta att testerna provar det ändrade beteendet.
4. Rapportera: vad som gick igenom, vad som inte kunde köras och eventuella öppna fynd. Beskriv aldrig
   resultatet som fullt verifierat om en kontroll hoppades över.
