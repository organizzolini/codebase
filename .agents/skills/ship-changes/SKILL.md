---
name: ship-changes
description: "Carry a reviewed pull request through CI, conflicts, the merge queue, and release, then confirm it works on main. Use when the user asks to ship, merge, land, or babysit a pull request, or when one needs green CI or a conflict resolved to merge."
argument-hint: "PR number(s) or URL(s); defaults to the current branch's pull request"
---

# Ship Changes

Begin where [submit-changes](../submit-changes/SKILL.md) ends, and only when the user asked to ship or the task said to: merging is their call. Take each open, implemented, reviewed pull request from "open" to "verified on `main`". A pull request is done when its change is **observed working on `main`**, not when it merges.

Work on one pull request at a time through steps 1–5. With several, order them by dependency: independent ones enter the queue in parallel. A pull request whose base is another branch belongs to a **stack**: read [stacked-pull-requests.md](references/stacked-pull-requests.md) before step 1, since stacks change steps 1–3. When a check, hook, or release run fails for a reason that is not obvious, read [known-failures.md](references/known-failures.md).

## Watching

Never end a turn on an unarmed wait. A wait is armed when something will wake this session: the host's PR monitor (`mcp__ccd_pr__bind_pr`, `get_status`) when it exists, `subscribe_pr_activity` on the pull request, or a background watcher from [waiting.md](references/waiting.md), which exits on merged, closed, conflicting, or failed. A scheduled check-in alone is not armed, because the session can be archived before it fires, and the closeout then never runs. Never poll in the foreground.

When woken, resume at the step you were on, not at the top. When a step finishes, start the next in the same turn: a green run is a reason to enqueue, not to stop and report.

**A state that only needs time is a wait, never a question to the user.** Pending checks after a push or re-run, a running queue or release, a review not yet given, and an unresolved thread all resolve on their own, so never end a turn asking the user to say when to continue or to approve the next step. In the same turn as every push, re-run, or enqueue, start the [waiting.md](references/waiting.md) watcher in the background (`WATCH_GREEN=1` until the pull request is queued) and keep `subscribe_pr_activity` armed beside it, since a subscription alone can miss an event. Add a `send_later` check-in about 50 minutes out as a safety net on top of both, never in place of them. On every wake, re-read the pull request and carry on to the next step.

Every wait is bounded. After **3 failed attempts at the same failure**, or when a step runs twice its workflow's `timeout-minutes`, stop and report.

Where `gh` is unavailable, the GitHub MCP tools cover the same calls: `pull_request_read`, `update_pull_request`, `enable_pr_auto_merge`, `update_pull_request_branch`, and `get_job_logs`.

## Preflight

Completion: each item below holds, or is fixed and noted. Read the pull request through [repo-scoped REST](../../../documentation/agents/issue-tracker.md#repo-scoped-rest-instead-of-graphql), never `gh pr view`, which runs GraphQL: `gh api repos/{owner}/{repo}/pulls/<n>` for `draft`, `title`, `body`, `labels`, `assignees` and `mergeable_state`, `…/pulls/<n>/commits` for its commits, and `…/pulls/<n>/reviews` for reviews.

- **Ready for review**: `draft` is false. Continuous Integration skips drafts, so a draft shows no failures and no passes. Fix with `gh api -X POST repos/{owner}/{repo}/pulls/<n>/ccr/ready_for_review` in a Claude Code session, or `gh pr ready <n>` elsewhere.
- **Metadata**: all four description headings (🌰 Summary, 📝 Details, 🧪 Testing, 🔗 Related) carry real content; one `type:*` label matching the title's type; `scope:*` labels exactly matching the title's scopes; one `source:*` label; an assignee. Fix with `gh api -X PATCH repos/{owner}/{repo}/pulls/<n>` for the title and body, and `gh api -X POST repos/{owner}/{repo}/issues/<n>/labels` or `…/assignees` for labels and assignees.
- **Title significance**: the title's type is at least as significant as the highest commit on the branch, because the squashed title alone decides the release.
- **Signatures**: every commit reads `verified: true` from the API (`gh api repos/<owner>/<repo>/pulls/<n>/commits --jq '.[].commit.verification.verified'`), since `required_signatures` is a repository rule. Local `git log %G?` is unreliable without the signer's public key. Read every page of `commits`: one unsigned merge deep in a long branch keeps `mergeable_state` at `blocked` with every check green. Unsigned commits go through [sign-commits](../sign-commits/SKILL.md).
- **Downtime**: when the change reaches the cluster, work out what restarts, for how long, and which other applications share it, then tell the user before enqueueing. A Postgres chart, setting, or image change is the usual one: see "Expect a restart" in [infrastructure/AGENTS.md](../../../infrastructure/AGENTS.md#postgres-runbooks). Run any manual step the pull request's rollout lists, such as a grant, only with the user's go-ahead. Before a migration ships, look for a long job writing the same database, such as a cluster draw: the migration waits for its locks, or fails at its own `lock_timeout` and is retried by each new pod until the job ends. Time a migration that rewrites rows on a scratch database holding production's row count, which the live site's own totals give, since a small local copy hides a slow one.
- **Schema order**: a pull request that removes, renames, or newly requires a GraphQL field a web project reads follows [Schema Changes Ship in Two Steps](../write-nestjs/references/graphql.md#schema-changes-ship-in-two-steps). The API and the web roll out minutes apart in no fixed order, so doing both in one release breaks that part of the live page until both are up. A filter or value only the new API accepts does the same. If it was not split, tell the user what will break before enqueueing.
- **Review**: [CODEOWNERS](../../../.github/CODEOWNERS) names `@JimmyPaolini` as sole owner, and GitHub asks no one to approve a pull request its sole owner authored, so an empty `reviewDecision` is fine for their own. For another author, an approval from `@JimmyPaolini` must be on record, or [wait](#watching) for it. Never request, dismiss, or route around a review.

## 1. Green CI

Completion: `gh api repos/{owner}/{repo}/pulls/<n> --jq '[.mergeable, .mergeable_state]'` prints `[true,"clean"]`, and every required context has passed. Read the list from the ruleset, because it grows and gets renamed (19 on 2026-11-23): `gh api repos/{owner}/{repo}/rules/branches/main --jq '.[] | select(.type=="required_status_checks") | .parameters.required_status_checks[].context'`.

A check **count** proves nothing: a conflicting pull request runs no `pull_request` workflows, so a short green list means unvalidated. Confirm `MERGEABLE` first, then match the check **names** against that list.

For each red check, diagnose with [triage-integration](../triage-integration/SKILL.md), then choose a tier:

| Tier                  | Examples                                                                                                                                                                                                                             | Action                                                                                                                        |
| --------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------- |
| **Fix and push**      | format/lint autofix; type error in a touched file; test or snapshot the change itself broke; stale generated report (callidescope, codependix, codometer); a file or function split within one project to meet a size or depth limit | [triage-integration](../triage-integration/SKILL.md), commit with [commit-code](../commit-code/SKILL.md), push, keep watching |
| **Raise to the user** | moving, renaming, or adding modules; edits reaching a second project; dependency, lockfile, tsconfig, or limit changes; deleting or weakening a test; architectural or interface changes; a failure with no clear root cause         | Stop. Report the failing check, root cause, and a recommended fix                                                             |
| **Re-run**            | a flaky cause listed in [known-failures.md](references/known-failures.md), or a runner timeout or cancellation with no code cause                                                                                                    | `gh run rerun <id> --failed`, once                                                                                            |

- **Red that is not yours**: before choosing a tier, reproduce the failing check on `origin/main` (a scratch checkout, deleted after). If it fails there too, the pull request did not cause it: a project that was never gated, or a gate that just became required, is the usual source. When the fix is mechanical (shortening over-budget comments, splitting an over-full folder, regenerating a stale report) and stays inside one project, do not ask. Open a separate fix pull request from `main` with [submit-changes](../submit-changes/SKILL.md), ship it through this skill first, then merge `main` into the original and resume step 1. Raise it only when the fix needs a design choice, or touches limits, dependencies, or interfaces, and include the `origin/main` reproduction.
- A failing metadata check (`Comply`) needs a fresh event, not a re-run, which replays the frozen payload.
- Fix root causes only. Suppression comments, loosened compiler options, lint ignores, raised limits, and `--no-verify` are all off the table.
- Every pushed fix gets a Conventional Commit and a signature. Mention each fix in the pull request thread so the reviewer sees what moved after approval; if a fix changes what the pull request does or its title's type, update it with [create-pull-request](../create-pull-request/SKILL.md#update-an-existing-pull-request).

## 2. Conflicts

Completion: `mergeable` is `MERGEABLE` after a push, and step 1's completion holds again.

Check `mergeable` after every push and whenever `main` moves. On `CONFLICTING`:

1. Merge `origin/main` into the branch (in a worktree session, the `mcp__ccd_host__sync_with_base_branch` tool), then run `pnpm exec nx sync`. Merge rather than rebase: a rebase flattens merge commits and breaks signatures. A stack is the exception: it needs linear history, so follow [stacked-pull-requests.md](references/stacked-pull-requests.md).
2. Resolve by intent. Generated blocks (README codometer badges, callidescope and codependix reports) take either side, then regenerate with the matching `nx run <project>:<tool>:write`; codometer's are `<project>:codometer-measure-build:write`, and `configuration:codometer-measure:write` for the whole repository. For hand-written text both sides changed, read both sides' commit messages and keep both intents; this covers prose, skills, docs, and configuration, and code whose two edits are independent lines or whose intents are both stated. Verify with the affected tests. It is a **raise to the user** only when the intents contradict, are not recoverable from the history, or the checks fail after resolving.
   When `main` landed a refactor of the same projects the branch is also changing, take `main`'s tree for those projects wholesale (`git checkout FETCH_HEAD -- <project>`), then redo the branch's intent on top with the repository's own scripts; resolving hundreds of files one by one leaves a hybrid that fails every gate.
   When the branch is itself a wide rename, script it as a list of old and new names. Apply the script to both the last merged `main` and the new `main`, wrap each result with `git commit-tree`, then `git merge-tree --write-tree --merge-base=<renamed old main> <branch> <renamed new main>`: only real overlaps still conflict. Read every renamed word in the lines `main` added, since a script cannot tell two meanings of one word apart. Run it against the end of the queue too, so the next conflict is ready before it lands.
3. `pnpm-lock.yaml`: never initialize the `projects/identity` submodule; revert its lockfile entry, then `pnpm install --frozen-lockfile`.
4. Merges that apply cleanly can still contradict: search `AGENTS.md`, `CLAUDE.md`, `CONTRIBUTING.md`, and the skills for statements about the rule the pull request changes, and align them in the same pull request. When the branch moved or deleted code, `main` may have added new files that use the old copy, and they merge without a conflict: search for each old name and path, point what is left at the new one, and delete the old folders if the merge left them empty, since conformetry reports an empty one as an unmatched instance.
5. Run ESLint on each file you resolved, since a rename from `main` can leave sorted keys and imports out of order, which `typecheck`, the tests and the commit hook all pass. Format only those files: a whole `src` folder includes generated ones that `main` keeps as generated. Then run `typecheck` and the tests of each project you resolved, then `git add` every file you edited while resolving, including edits made after the conflicts. The pre-commit hook checks the staged index and stashes unstaged changes, so a working-tree typecheck that passes does not prove the merge commit will; `git status --short` must show no `M` in its second column. Commit, push, return to step 1.

**A Dependabot branch** is rebased by Dependabot itself only when it conflicts, so one that is red for a reason since fixed on `main` stays red. A Claude Code session cannot ask it to rebase, because a filter defuses bot commands in what a session posts. With the user's go-ahead, merge `main` in with `gh api -X PUT repos/{owner}/{repo}/pulls/<n>/update-branch -f expected_head_sha=<head sha>`. The push dismisses any approval, so [wait](#watching) for a new one before enqueueing.

Preview a merge without touching the worktree with `git merge-tree --write-tree --name-only HEAD origin/main`: it prints the result tree, then any conflicted paths, and exits non-zero on a conflict. GitHub can keep reporting `mergeable_state` `dirty` after that preview comes back clean, typically when `main` moved or deleted files the branch edits; treat it as a conflict, merge `origin/main`, and push.

A clean merge can still break when `main` changed a package the branch imports. Before enqueueing, run `git merge --no-commit --no-ff origin/main`, install, run the affected `typecheck` and tests, then `git merge --abort`. When the tree `git merge-tree --write-tree HEAD origin/main` prints equals `git rev-parse <merge commit>^{tree}` after the merge, those results are step 5's evidence too.

## 3. Merge queue

Completion: the pull request's state is `MERGED`.

First list what is already queued with `gh api "repos/{owner}/{repo}/actions/runs?event=merge_group&per_page=10" --jq '.workflow_runs[] | select(.status != "completed") | .head_branch'`. When a queued pull request changes files yours changes, wait for it to merge and take step 2 first, since the conflict would eject yours after a full queue run.

Enqueue once step 1 holds, the Preflight review condition holds, no `do-not-merge` label is present, and review threads are resolved. Finish every fix first: any push after enqueueing ejects the pull request. Once queued, the branch is locked: `disable_pr_auto_merge` does not dequeue, REST and MCP have no dequeue call, and a push is rejected (GH006). A fix that turns up after enqueueing therefore ships as a follow-up pull request once this one merges, without asking.

```bash
gh api -X PUT repos/{owner}/{repo}/pulls/<n>/ccr/auto_merge -f merge_method=squash   # standalone pull request, Claude Code session
gh pr merge <n> --squash --auto          # standalone pull request, anywhere else
gh pr merge <n> --auto                   # when the endpoint above answers 404: the queue picks the strategy, so pass none
gh stack merge <top-pr> --yes --squash   # stack: gh pr merge cannot merge one
```

"Auto-merge is not supported for stacked pull requests" means the pull request still belongs to a stack, even as its last layer with `main` as its base: use [`merge-async`](references/stacked-pull-requests.md#without-the-gh-stack-extension).

A missing required review or an unresolved thread is a **wait**, not a stop: say once on the pull request's thread what it is waiting on, arm the [Watching](#watching) wait, and enqueue on the wake that finds it cleared. An unresolved thread blocks the queue even when every check is green (`mergeable_state: blocked`); resolve threads your commits answered with the GraphQL `resolveReviewThread` mutation, since REST has no call. Never route around it, and never pass `--admin`. Stop and report only when the wait hits its bound.

The queue re-runs the check workflows on a merge commit built from `main` plus the queued pull requests (`merge_group` events; minimum wait 6 minutes, response timeout 32). Watch with `gh run list --event merge_group` and `gh api repos/{owner}/{repo}/pulls/<n> --jq '[.state, .merged]'`. A queued pull request reports no `auto_merge`, so judge it by that state and the queue run, not by `auto_merge`. A pull request ejected from the queue returns to step 1 with the failing run's logs; usually `main` moved, so step 2 applies. If the failing project is one the pull request never touched, see "Red that is not yours" in step 1. Re-enqueue after the fix. For a flaky cause, re-enqueue once instead of re-running the failed jobs: the pull request has already left the queue, so a re-run cannot merge it.

## 4. Deploy and release

Completion: every artifact the pull request's type entitles it to exists, or the run shows why none was expected.

Merge to `main` starts 🦸 Continuous Deployment (`push-releases`, timeout 128 minutes, up to 32 of them waiting for the merge queue to empty) and 🧑‍🎤 Continuous Integration. Compute the **expected release** from the squashed title with the Release Significance table in [CONTRIBUTING.md](../../../.github/CONTRIBUTING.md#release-process): `docs`, `style`, `test`, `chore`, and `no-release` expect none.

A green run does not prove a release; read the `Releases` job's log and the artifacts. When a release is expected, confirm each of these:

| Artifact                      | Check                                                                                                              |
| ----------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| Codebase tag + GitHub release | `gh api repos/{owner}/{repo}/releases/latest --jq .tag_name`; a `chore(release): 🔖 tag codebase` commit on `main` |
| Package tags                  | `git fetch --tags`, then `<project>@<version>` for each IC-suite package the pull request touched                  |
| npm and GitHub Packages       | `npm view <package> version` matches the tag; the GitHub Packages copy exists                                      |
| Container images              | `image.tag` in each application's `infrastructure/helm-values.yaml` on `main`, and pods running that tag           |

A superseded or timed-out `Releases` job has a known read and action under "Merge and release" in [known-failures.md](references/known-failures.md). Any other failure is a **raise to the user** with the failing step, root cause, and a fix-forward versus revert recommendation. Never revert, force-push, hand-edit versions or changelogs, or tag by hand.

## 5. Validate on main

Completion: evidence, recorded in the report, that the change behaves as intended **on `main`'s merge commit**, not the branch.

Check out the merge commit (or install the published version) and run every check that applies:

- **Repro**: the scenario from the pull request's 🧪 Testing section or linked issue, which failed before and must pass now.
- **Published artifacts**: install each new version from a scratch directory _outside_ the workspace and import or run it. A workspace install proves nothing about the tarball.
- **Deployed environment**: when the change's scope deploys (`infrastructure/`, an application with a chart), read [infrastructure/AGENTS.md](../../../infrastructure/AGENTS.md) and confirm the rollout and the service's behavior through the cluster. Then open the page and check that it shows real data: probes stay green while every query fails. Open the public page yourself with the installed Playwright browser before asking the user to run `kubectl`: text only the new version shows proves the rollout, and counts with known answers prove the data. The page changes minutes after the release tag and the bumped `image.tag`, so wait for that text before judging it. Each web and API changes on its own, up to ten minutes apart: before merging a pull request that removes what the last release stopped using, ask every API for a field only the new version has. One good answer is not enough, since old and new copies both answer during a rollout: enqueue only after a minute of requests all succeed. Production refuses introspection, so name a type instead: `query Probe($value: NewInput) { __typename }` answers `Unknown type` until the new version is up. When a change adds no visible text, search the scripts the page loads for code only it adds, after checking that the search finds it in a local build. When the host answers with a Cloudflare challenge (403) instead, that says nothing about the rollout and must not be worked around. When a shared package such as `presentation` changed, open every site that uses it, and look for a mark that each one draws: an icon or a filter only one site has makes the others look out of date. Before blaming this release for an error the live page shows, serve the previous release against the same API and look for it there.
- **Docs, skills, and other non-code changes**: every added or changed file exists on the merge commit with its merged content (`git fetch origin main`, then `git show origin/main:<path>`), and a skill is listed under `.agents/skills/`. With the check below, this is their evidence.
- **Post-release `main`**: the CI run on the release commit, or on the merge commit when none was made, is green. A `chore(documentation)` reports commit on top has no run.

A check that cannot be run is reported as skipped with the reason, never as passed. A failed validation is a **raise to the user** with the evidence, and a proposed follow-up pull request.

## Closeout

Completion: nothing is left claiming the work is in flight, and nothing the run created is left on the machine. Run only after step 5 passes.

- **Issues**: Close each issue the pull request finished with `gh api -X POST repos/{owner}/{repo}/issues/<n>/comments -f body="<pull request and release>"`, then `gh api -X PATCH repos/{owner}/{repo}/issues/<n> -f state=closed -f state_reason=completed` (a closed issue is the done signal, and the board marks it Done by itself). An issue the pull request only advances stays In Progress. Close a parent spec only when every pull request under it is merged.

### Local cleanup

Remove only what the shipped pull requests made or used, and only once each is `MERGED`. A pull request that was left undone, ejected, or raised to the user keeps its worktree, branch, and stash for the next attempt; say so in the report.

- **Stack**: `gh stack sync --prune`.
- **Worktrees**: `git worktree list`, then `git worktree remove <path>` for each shipped branch; `--force` only after `git status` there shows nothing left to push. In a host-managed worktree session use `mcp__ccd_host__clean_up_worktrees` instead, since the session cannot delete the directory it runs in. Then `git worktree prune`. First remove any container this run started that mounts a file from the worktree (`docker inspect <name> --format '{{json .Mounts}}'`): it cannot start again once the file is gone.
- **Branches**: after `git fetch --prune`, `git branch -d <branch>` for each shipped local branch. A refusal means the branch holds commits `main` lacks (a squash merge hides this): compare `git diff origin/main <branch>` and report, using `-D` only on an empty diff. Delete the remote branch (`git push origin --delete <branch>`) only when GitHub's auto-delete did not.
- **Stashes**: the stack is shared with every other worktree and session. Drop only entries this run tagged: find them with `git stash list --format='%H %gs'`, then `git stash drop stash@{n}` re-found by tag. Report untagged entries; never drop them.
- **Local files**: delete scratch files, downloaded tarballs, and step 5's outside-the-workspace install directory; stop the background watchers and local servers the run started. Revert spurious tracked diffs a verification left behind (the lockfile entry) but never the committed codometer badges. Keep gitignored files the tooling needs (`node_modules`, the emitted conformetry plugin, `.nx` cache).
- **Main**: last, `git fetch origin main`, even when step 5 already did, since a release commit may have landed since. Fast-forward a checked-out local `main` with `git merge --ff-only origin/main` (never a plain pull or a rebase); report rather than force it if that refuses or the checkout has uncommitted work.
- **Check**: `git worktree list`, `git branch --list`, `git stash list`, and `git status --short` in the main checkout show only what predates the run.

## Report

End with one table row per pull request: number, outcome, release (or "none expected"), validation evidence. Then list anything left undone and why, including any worktree, branch, or stash kept on purpose.
