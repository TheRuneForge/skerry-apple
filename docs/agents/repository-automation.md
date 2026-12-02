# Repository automation

What the repository does by itself, and what it needs from the owner. Read this before changing a label, an assignee rule, the alert issues, the merge process or a dependency tool.

## The pull request routine

This is the whole chain for a change. The agent runs it from start to finish; the owner decides only about workflows and policy (step 7).

1. **Draft.** Open the pull request as a draft. Run the tests and linters that can run, then a code review and a security review of the branch. Fix what they find while it is still a draft; fixes made on a draft do not count toward the two fix rounds in step 4, which start when the pull request is ready for review.
2. **Ready and auto-merge, together.** When the reviews have run, every check that runs on the draft is green (the build and tests in `ci.yml` and the scan in `security.yml` run only in the merge queue, so run what you can locally first; a failure in the queue is handled under step 4), no finding is left and the change is what was asked for, mark the pull request "Ready for review" and turn on auto-merge (squash) in the same step. If any of that is not true, it stays a draft.
3. **Follow it.** The automated reviews and code scanning now run. Read every review comment, finding and check log until they are done. An automated review can finish after auto-merge is on: if a finding arrives on the current head before the queue has merged, turn auto-merge off (`gh pr merge <n> --disable-auto`) while you fix it, and turn it on again with the fix, after the local checks and the code and security reviews have run on the fix commit. If the pull request is already in the merge queue, turning auto-merge off does not remove it: remove it from the queue too ("Remove from queue" on the pull request); if you cannot do that yourself, tell the owner at once. Whether the ruleset should also require a review before merge is the owner's decision.
4. **Fix rounds, at most two.** A finding, a review comment, a merge conflict (merge the base into the branch, never rewrite history) or a failed check, including a failure of the merge-group checks in the queue, is fixed in the same pull request, as one commit per round with the fixes for everything open at that point. Run the same checks locally first. Nothing else is pushed to a ready pull request: no new scope, no unrelated cleanup, no commit from a bot. That is a new pull request.
5. **Third round: rewrite.** If it is still not green and free of findings after the second fix round, do not push a third. Read all reviews, findings, conflicts, failed checks and logs. Rewrite the whole change from scratch on a new branch with a new draft pull request, using what the two attempts and the logs showed. Then, in this order: turn auto-merge off on the old pull request and remove it from the queue if it is queued; check that it has not merged; retarget any pull request stacked on its branch to the new branch; close the old pull request; delete its branch; check once more that it did not merge. If it merged at any point, retarget the stacked pull requests to `main` and merge `main` into them, stop, and close the new draft. If the rewritten pull request also uses up its two fix rounds, do not rewrite again: stop and report to the owner.
6. **Superseded pull requests.** When a new pull request replaces another, close the old one yourself and say which one replaced it.
7. **What is the owner's.** A change to `.github/workflows/`, `.github/scripts/` or `.github/CODEOWNERS` needs the owner's review and approval (see CODEOWNERS), and so does a policy decision such as a change to the ruleset. The agent prepares these but does not decide them, and does not wait on the owner for anything else. A pull request that needs the owner's review is marked ready with auto-merge on like any other; while it waits for that review nothing is pushed to it, and the waiting is not a failure and not a fix round.

## Merging

- Auto-merge is turned on with `gh pr merge --auto --squash`, in the same step as "Ready for review" and only when the content is final (see the routine above). The queue updates the branch against `main`, runs the checks on the merge group and merges when everything is green.
- A pull request that changes `.github/workflows/`, the scripts they run in `.github/scripts/` or `.github/CODEOWNERS` itself needs a review by the owner named in `.github/CODEOWNERS`. Nothing else is covered, so other changes need no code-owner review.
- The ruleset lives in the repository settings, not in a file. A workflow that gates a merge must also trigger on `merge_group`, or the queue never sees its result.

## Labels

`.github/workflows/labeler.yml` runs on every pull request from the same repository.

- Path labels come from `.github/labeler.yml` (`actions/labeler` with `sync-labels`), so a label disappears when its files leave the pull request.
- Title labels come from the Conventional Commit prefix: `feat` gives `enhancement`, `fix` gives `bug`, `docs` gives `documentation`, `security` gives `security`, `deps` gives `dependencies`, and a `!` gives `breaking`. They are reconciled on every run, and labels that are not managed by the title are never removed.
- Pull requests from forks and from Dependabot are skipped: they get a read-only token, and `pull_request_target` is switched off on purpose. A maintainer labels those by hand.

## Assignees

`.github/workflows/assign.yml` assigns new pull requests and issues. It reads `.github/CODEOWNERS` from the target branch, assigns the owners of the changed files (last matching rule wins), falls back to every listed owner, and adds the author when the author is a person. An item that already has an assignee is left alone. The same skip rules as for labels apply.

## Security alert issues

`.github/workflows/security-alert-issues.yml` runs every six hours and on demand. It turns Dependabot, code scanning and secret scanning alerts into issues labelled `security-alert`, the alert kind and `severity:<level>`, reopens an issue whose alert comes back, and closes the issue (as completed) when its alert is fixed or dismissed. Every alert issue is assigned to the code owners from `.github/CODEOWNERS` and to the accounts that open the fixing pull requests: the logins in the repository variable `ALERT_WORKERS`. When the variable is not set, only the code owners are assigned. An open issue that lacks one of them gets it on the next run, and nobody is removed.

The default `GITHUB_TOKEN` cannot read alerts, so the workflow uses a GitHub App:

- Repository variable `ALERTS_APP_CLIENT_ID` and secret `ALERTS_APP_PRIVATE_KEY`.
- App permissions, read only: Dependabot alerts, code scanning alerts and secret scanning alerts.

Public repositories keep details out of the issue: a Dependabot issue carries only the alert number and severity, and secret scanning alerts are not turned into issues at all. Read those in the Security tab.

## Dependencies

Dependabot (`.github/dependabot.yml`) updates Swift packages (the root package; SwiftTerm is pinned in `App/project.yml` and bumped by hand), the Ruby gems of the fastlane setup, the documentation tools and workflow actions. It runs weekly, waits 7 days after a release (cooldown), groups minor and patch updates, labels the pull requests `dependencies` and assigns the owner. `swift-nio` is ignored on purpose: it is pinned exactly because newer releases fail to compile on Windows under Swift 6 strict concurrency. Dependabot cannot enable auto-merge here (that needs `pull_request_target`, which is switched off), so the owner merges its pull requests through the queue.
## Workflow pins

Every action is pinned by commit SHA with the version in a comment.

