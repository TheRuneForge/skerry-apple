# AGENTS.md

## How we work

- Run the whole chain yourself, from the first commit to the merge, without being told at each step. Report to the owner when it is done or when something needs a decision.
- Only a workflow change or a policy decision needs the owner. A workflow change is a change to `.github/workflows/`, to the scripts they run in `.github/scripts/` or to `.github/CODEOWNERS`. Everything else you handle yourself: reviews, findings, conflicts, failed checks, closing a pull request you have replaced, follow-up pull requests.
- Commit only when the change is worth committing. Prefer one coherent commit to several small ones.
- Open every pull request as a draft. While it is a draft, run your own checks on it: tests, linters, a code review and a security review.
- Mark the pull request "Ready for review" and turn on auto-merge (squash) on it in the same step, and only when all of this is true: the code review and the security review have run on the draft, every check that runs on it is green (the build, tests and security scan run only in the merge queue, so run what you can locally first), none of them has a finding left, and you are satisfied with the code and its purpose.
- Fix a finding with a code change. Resolve a thread only when the finding is fixed, or shown to be wrong with evidence. A finding that is a policy decision (a ruleset or a rule in this file) is reported to the owner and left open, not decided by you.
- A fix for a finding, a review comment, a merge conflict or a failed check goes into the pull request where the problem is, as one commit per round. Before pushing a fix to a pull request with auto-merge on, turn auto-merge off, and if it is in the merge queue, remove it from the queue yourself, or tell the owner if you cannot. After the fix, run the checks and both reviews again before turning auto-merge back on. Nothing else is pushed to a pull request that is ready for review or has auto-merge on: no new scope, and no commit from a bot that wants to be clever. That is a new pull request.
- A pull request gets at most two fix rounds after it is ready for review; fixes made on a draft do not count. In the third round, read every review, finding, conflict, failed check and log first. Turn auto-merge off on the old pull request. Then rewrite the whole change from scratch on a new branch with a new draft pull request, using what the two attempts taught, and only then close the old pull request and its branch. If the rewrite also uses up its two rounds, stop and report to the owner.
- Look it up before you say it. Before you state a fact or write anything that depends on one (a tool, library, API, service, setting, file, command, version, a past event, anything), read the primary source first: the official documentation, the code, the config or the output of a command. Do it before answering, not after the owner pushes back. Do not answer from memory and do not guess. If a source cannot be reached, try another route to the same source. If that fails too, say which part is unchecked and why, and do not present it as fact.
- Do exactly what is asked. No extra files, tools, languages or rule changes without asking first.
- Nothing personal in code or docs. Generic placeholders only.
- Code, commits, PRs and labels in English. Documentation in English first, with a Swedish copy in `/sv`. Talk to the owner in Swedish, briefly, and report only what was added, changed or removed.

## Where to read more

- `docs/agents/ubuntu-baseline.md` before changing a runner label, a toolchain install or the Dependabot configuration.
- `docs/agents/repository-automation.md` for the pull request routine, labels, assignees, security alert issues and the merge queue.
