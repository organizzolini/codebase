# Issue tracker: GitHub

Issues and specs for this repository live as GitHub issues in [Organizzolini/codebase](https://github.com/Organizzolini/codebase). Use the `gh` CLI for all operations.

## This repository's conventions

Two repository rules override the generic guidance below.

- **Issue and spec titles follow the commit convention** — `<type>(<scope>): <gitmoji> <subject>`, with `type` and `scope` taken from the Conventional Naming tables in [AGENTS.md](../../AGENTS.md). A pull request opened against an issue is validated against the same commitlint configuration, so matching the format on the issue keeps the two aligned. Unlike a pull request title, this is not enforced — a quick backlog-idea title is a normal, intentional shape for an issue.
- **Apply the `type:*` and `scope:*` labels** that correspond to the title, and one `source:*` label (`source:agent` for an issue an agent files, `source:human` for one a person files through the template).

The single issue template lives at `.github/ISSUE_TEMPLATE/issue.yml`, with required Type and Scope dropdowns kept in sync with `configuration/repository/conventional.config.cjs` by `nx run integration:conventional-config:write`. `blank_issues_enabled: false` in `.github/ISSUE_TEMPLATE/config.yml` means every human-filed issue goes through it — `gh issue create --template issue.yml` fills it in from the terminal. An agent creating an issue directly through `gh issue create --title ... --body ...` bypasses the form entirely, which is expected: this is the human path, and an agent applies its own `source:agent`, `type:*`, and `scope:*` labels by hand as described above.

- **Set the GitHub Issue Type by position in the hierarchy.** A root issue — one with no parent, whether a spec or a standalone report — is a **Feature**, a **Bug**, or a standalone **Task**. Every sub-issue, at any depth, is a **Task**. So a spec is a Feature, and the pull request issues and commit sub-issues beneath it are Tasks. Set it when creating (`gh issue create --type Feature`) or afterwards (`gh issue edit <n> --type Task`). The `compliance issue` check below enforces it, and it is independent of the `type:*` label, which still names the commit type.

This is enforced two ways. First, the template's required dropdowns and disabled blank issues stop most drift at the source. Second, the 🦹 Continuous Compliance GitHub Actions workflow runs on an issue's events as well as on a daily scheduled cron (8:18 AM New York time): the `compliance issue` command (`compliance`) validates issue labels, GitHub Issue Types (roots are Feature or Bug, sub-issues are Task), parent-child hierarchy depths (maximum 3 tiers: Spec → PR → Commit), a Priority issue field on every root issue, and release significance constraints across open issues. In addition, the scheduled matrix job runs `audit-files` (`compliance`) to enforce `.github/CODEOWNERS` validity and GitHub Actions workflow security policies. The same command also fails any pull request (Dependabot's, GitHub Actions', and drafts excepted) whose `closingIssuesReferences` is empty or names a non-compliant issue, on pull requests and in the merge queue. On `opened` the same command reconciles the labels a submitted form implies onto the issue first, so a freshly filed template issue already carries them before the check runs.

The README's Continuous Compliance badge is this workflow's own status badge. It validates both issue metadata and repository governance policies across open issues and workflow configurations.

### The project board

The organization project [codebase](https://github.com/orgs/organizzolini/projects/1) mirrors the tracker. Built-in workflows add every issue and sub-issue, link a pull request to its issue, and mark an issue Done when it closes; its views are one per project area, filtered on `scope:*` labels. The fields an agent fills — **Status**, **Priority**, **Effort** — and how to set them are in [manage-project](../../.agents/skills/manage-project/SKILL.md).

All three are set on the issue through repo-scoped REST, so no token needs the `project` scope for them.

**Milestones are not used.** The spec, a root Feature or Bug issue, is the unit of planning; see [manage-project](../../.agents/skills/manage-project/SKILL.md#milestones).

## Repo-scoped REST instead of GraphQL

**Read and write GitHub through repo-scoped REST, `gh api repos/{owner}/{repo}/…`, rather than the `gh` subcommands that run GraphQL.** `gh pr view`, `gh pr list`, `gh pr create`, `gh pr edit`, `gh pr checks`, `gh issue view`, `gh issue list`, `gh issue create`, `gh issue edit`, `gh issue close`, `gh issue comment`, `gh label list`, `gh release list` and `gh project` all call GraphQL's single global endpoint. Claude Code sessions block it, so each fails there with `GitHub GraphQL is not available`. A repo-scoped REST endpoint reaches only this repository and works the same in CI, a devcontainer and a Claude Code session. `gh api` fills `{owner}` and `{repo}` from the checkout, in a query string too, so the command needs no editing.

| Instead of                                                                             | Use                                                                                                                                                                                                                                                           |
| -------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `gh pr view <n> --json title,body,labels,assignees,isDraft,mergeable,mergeStateStatus` | `gh api repos/{owner}/{repo}/pulls/<n>` and read `.title`, `.body`, `.labels[].name`, `.assignees[].login`, `.draft`, `.mergeable` and `.mergeable_state` (`clean` is `CLEAN`)                                                                                |
| `gh pr view <n> --json commits`                                                        | `gh api --paginate repos/{owner}/{repo}/pulls/<n>/commits`                                                                                                                                                                                                    |
| `gh pr view <n> --json reviewDecision`                                                 | `gh api repos/{owner}/{repo}/pulls/<n>/reviews`                                                                                                                                                                                                               |
| `gh pr view`, for the current branch                                                   | `gh api "repos/{owner}/{repo}/pulls?head={owner}:$(git branch --show-current)&state=open"`                                                                                                                                                                    |
| `gh pr list`                                                                           | `gh api "repos/{owner}/{repo}/pulls?state=open"`                                                                                                                                                                                                              |
| `gh pr view <n> --json closingIssuesReferences`                                        | The closing keywords in the body (`Closes #N`), which is how `compliance pull-request` reads them                                                                                                                                                             |
| `gh pr create`                                                                         | `gh api repos/{owner}/{repo}/pulls -f title=… -f head=<branch> -f base=main -f body=…`, with `-F draft=true` for a draft                                                                                                                                      |
| `gh pr edit --title --body`                                                            | `gh api -X PATCH repos/{owner}/{repo}/pulls/<n> -f title=… -f body=…`                                                                                                                                                                                         |
| `gh pr edit --add-label --add-assignee`                                                | `gh api -X POST repos/{owner}/{repo}/issues/<n>/labels -f 'labels[]=…'` and `…/issues/<n>/assignees -f 'assignees[]=…'`                                                                                                                                       |
| `gh pr ready`, `gh pr merge --auto`                                                    | In a Claude Code session, `gh api -X POST repos/{owner}/{repo}/pulls/<n>/ccr/ready_for_review` and `gh api -X PUT repos/{owner}/{repo}/pulls/<n>/ccr/auto_merge -f merge_method=squash` (`DELETE` turns auto-merge off). Elsewhere the `gh pr` commands work. |
| `gh pr checks`                                                                         | `gh api repos/{owner}/{repo}/commits/<sha>/check-runs`                                                                                                                                                                                                        |
| `gh issue view <n> --json …`                                                           | `gh api repos/{owner}/{repo}/issues/<n>`, where `.type.name` is the Issue Type and `.parent_issue_url` the parent, and `…/issues/<n>/issue-field-values` for Priority and Effort                                                                              |
| `gh issue list --search`                                                               | `gh api -X GET search/issues -f q='repo:organizzolini/codebase is:issue <keywords>'`                                                                                                                                                                          |
| `gh issue create`                                                                      | `gh api repos/{owner}/{repo}/issues -f title=… -f body=… -f type=<Feature\|Bug\|Task> -f 'labels[]=…'`                                                                                                                                                        |
| `gh issue close <n> --comment`                                                         | `gh api -X POST repos/{owner}/{repo}/issues/<n>/comments -f body=…`, then `gh api -X PATCH repos/{owner}/{repo}/issues/<n> -f state=closed -f state_reason=completed`                                                                                         |
| `gh label list`                                                                        | `gh api --paginate repos/{owner}/{repo}/labels`                                                                                                                                                                                                               |
| `gh release list`                                                                      | `gh api repos/{owner}/{repo}/releases`, or `…/releases/latest` for the newest                                                                                                                                                                                 |
| `gh project item-edit`, for Status                                                     | `gh api -X PATCH repos/{owner}/{repo}/issues/<n> -f status="In progress"`                                                                                                                                                                                     |

`gh run`, `gh workflow` and `gh api` itself are already REST. `compliance pull-request` reads GitHub only through these REST endpoints, so it gives the same verdict in every environment.

## Planning shape: a spec, its pull requests, and their commits

When planning work — publishing a spec, turning a `writing-plans` plan into
tickets, or any breakdown that lands in this tracker — file **one parent issue per pull request**, and **one sub-issue
per commit** that pull request is expected to contain. A spec has as many
parent issues as the pull requests it splits into: see
[Pull Request Size](../../AGENTS.md#pull-request-size). Where
the breakdown came from a spec, that spec is the third layer above both:

```text
spec issue                  the approved design         (Issue Type: Feature or Bug)
└── parent issue            one per pull request        (Issue Type: Task)
    └── sub-issue           one per planned commit      (Issue Type: Task)
```

- **The parent issue is the pull request.** Its title is the title that pull
  request will carry, in the commit convention above, naming at most three
  scopes, the ones that carry most of its commits. Split into a
  second parent only where a part stands on its own, never into atomic bits.
- **Each sub-issue is one commit.** Title it the way that commit message will
  read, so the branch's history can be written straight off the sub-issue list,
  and scope it to one project or module — the bound
  [Work Scope](../../AGENTS.md#work-scope) puts on a unit of work.
  Link it with GitHub's native sub-issue relationship rather than a task list,
  the same mechanism the wayfinder map uses below.
- **Order the commits so each one passes the pre-commit hook**, which
  typechecks every project the commit affects. A dependency bump that breaks
  its consumers cannot land first: move each consumer to an API the old and
  new versions share, one commit each, and bump last with only what needs the
  new version.
- **Keep every sub-issue at or below the parent's release significance.** A
  squash merge shows semantic-release only the pull request title, and the
  [release-significance check](../../compliance/src/modules/pull-request/pull-request-release-significance.service.ts)
  of `compliance pull-request` fails a pull request whose branch carries a commit more significant than
  its title, or a scope the title does not name. Planning the commits as
  sub-issues is where that is cheapest to get right: a `feat` sub-issue under a
  `chore` parent is a retitle now, or a failed check later. See
  [Release Significance](../../.github/CONTRIBUTING.md#release-significance).
- **The spec issue is the parent of every parent issue.** When a brainstorming
  session produced a spec, link each pull request issue to it with the same
  native sub-issue relationship, so the spec carries a progress bar over the
  work and each pull request shows what it implements. The spec is never the
  parent of a commit sub-issue — those hang off the pull request they belong to,
  and an issue has exactly one parent.
- **The handoff is a comment on the spec issue**, headed `# Handoff`, written
  with [write-handoff](../../.agents/skills/write-handoff/SKILL.md). A fresh
  session should need only the spec URL to pick the work up.

**Approximate, deliberately.** The sub-issues are a plan for the commits, not a
contract. Implementation turns up work nobody could see from the outside — a
commit splits in two, two collapse into one, a fourth appears. That is the
expected outcome, not a planning failure. Aim for the right shape and count,
then let the branch correct it: add, close, or retitle sub-issues as the work
resolves, so the issue list still describes the pull request by the time it
opens. Do not stall planning trying to predict commits exactly, and do not
force the implementation to match a plan the code has already disagreed with.

```bash
# Parent issue — one per pull request
# (a spec is the root: --type Feature or --type Bug; everything beneath it is a Task)
gh issue create --type Task --title "feat(lexico): ✨ add user profile page" --body "..."

# Child issue — one per planned commit, then linked as a native sub-issue
gh issue create --type Task --title "feat(lexico): ✨ add profile route" --body "..."
gh api repos/Organizzolini/codebase/issues/<parent>/sub_issues \
  --method POST -F sub_issue_id="$(gh api repos/Organizzolini/codebase/issues/<child> --jq .id)"
```

`sub_issue_id` takes the child's numeric **database id** (`gh api ... --jq .id`),
not its `#number` — the same distinction the dependency edges below draw. Where
sub-issues are unavailable, fall back to a task list in the parent body with
`Part of #<parent>` at the top of each child.

**Sequencing is a separate relationship, and it composes.** An issue has one
parent but any number of blockers, so use native dependencies — described under
[Wayfinder operations](#wayfinder-operations) — along a parent's sub-issues so
they chain in landing order, and between parent issues in a spec that has
more than one. Publish blockers first, so each edge can reference an identifier
that already exists.

**Do not look for a "relates to" endpoint.** The GitHub web UI offers one under
Relationships (shortcut `B R`), but it is exposed through **no public API** —
not REST, not GraphQL. Sub-issues and dependencies are the only relationships
that can be created programmatically.

## Every pull request closes an issue

A pull request must close or reference an issue through GitHub's own link: a closing keyword in its body (`Closes #N`, conventionally the first `🔗 Related` bullet) or the Development sidebar. A plain `Related to #N` records no link and does not count. For a planned pull request the issue is its parent Task; for a standalone change it is a root Bug (`fix`), Feature (anything else), or Task.

Continuous Compliance enforces this with `compliance pull-request`, which reads `gh pr view --json closingIssuesReferences` and then judges every issue it names:

- **Every closed issue passes the issue audit**: its `type:*`, `scope:*`, and single `source:*` labels, and the Issue Type its place in the hierarchy calls for.
- **The issue the pull request is built for has an Effort** — the parent Task, or the standalone root. A commit sub-issue closed beside its parent owes no fields of its own.
- **The root of that issue's hierarchy has a Priority** — the spec above a parent Task, or the standalone issue itself.

The failure lists the `gh api` command that sets each missing field; see [manage-project](../../.agents/skills/manage-project/SKILL.md) for the field values. Agents use the [link-issue](../../.agents/skills/link-issue/SKILL.md) skill to find the planned ticket, to file one before ad-hoc work starts, or to backfill one when the work is already done.

What belongs in the issue versus the pull request description is set out in [link-issue](../../.agents/skills/link-issue/SKILL.md#issue-vs-pull-request-content).

## Marking work in progress

**Setting Status to In progress is the first write of an implementation
session**, before the first failing test and before any code. Set it on the
sub-issue for the commit being written, or on the issue the pull request closes
when it has no sub-issues, and again as each later sub-issue starts:

```bash
gh api -X PATCH repos/{owner}/{repo}/issues/<number> -f status="In progress"
```

There is no `status:in-progress` label: the field is the one place that state
lives. [manage-project](../../.agents/skills/manage-project/SKILL.md) covers the
other fields.

- **A layer moves when work under it starts**, so the spec goes in progress
  with its first parent issue and a parent goes in progress with its first
  sub-issue. Sub-issues that are planned but not yet started stay Todo — the
  field marks what is moving, not what is scoped.
- **Drop `status:ready-for-agent` and `status:ready-for-human` in the same
  step.** Those say the ticket is waiting to be picked up, which stops being
  true the moment it is.
- **An open pull request moves its issues by itself.** Continuous Compliance sets
  each open issue it closes to In progress, then to In review once every check
  passes and nothing conflicts. A later push, edit or failed check moves them
  back. Closing the pull request without merging moves them back to Todo, and
  leaves their parents as they are. A pull request with a conflict starts no
  workflow of its own, so Pull Request Status catches up on it, after each push
  to `main` and every 15 minutes.
- **Open sub-issues follow the issue a pull request closes**, at any depth. In
  progress starts those still waiting, In review takes those waiting or in
  progress, and Todo takes those in progress or in review. One already in review
  stays there when its parent goes back to In progress.
- **Ancestors catch up by themselves.** When an issue moves to In progress,
  Continuous Compliance moves its open ancestors out of Draft, Backlog and Todo.
  One in review stays there, and a closed one is never reopened.
- **Closing a parent closes everything open beneath it**, with a comment on
  each: as completed when the parent was, otherwise as not planned. The daily
  run does the same, so an issue reopened under a closed parent closes again.
  Reopen the parent first, or move the issue out from under it.
- **Closing the issue is the whole of finishing.** The board's built-in
  workflow marks a closed issue Done, so there is nothing to clear. Each layer
  closes at its own moment:

  - **Commit sub-issue**: close it right after its commit lands, quoting the
    sha. A commit trailer cannot do it, because a squash merge keeps only the
    pull request's title and body. If review sends the commit back, reopen it.

    ```bash
    gh issue close <child> --comment "<sha>"
    ```

  - **Pull request issue**: the pull request's `Closes #N` closes it on merge,
    so no agent closes it by hand. Stacked on another branch, the link only
    registers once the pull request's base is `main`.
  - **Spec**: leave it open until every parent issue is merged and every
    acceptance item in the spec holds. Then close it with a comment listing the
    pull requests.

The 🦹 Continuous Compliance workflow reads only the `type:*`, `scope:*`, and `source:*`
families, so a `status:*` label neither satisfies nor fails it.

## Conventions

These `gh` subcommands run GraphQL. In a Claude Code session use the [REST equivalents](#repo-scoped-rest-instead-of-graphql) instead.

- **Create an issue**: `gh issue create --type <Feature|Bug|Task> --title "..." --body "..."`. Use a heredoc for multi-line bodies. **Always pass `--type`**: a root issue (a spec or a standalone report) is a `Feature` or `Bug`, and an issue about to be linked as a sub-issue is a `Task`. The `github-issues` skill says `gh issue create` has no type flag; that is out of date, since `--type` and `gh issue edit --type` both exist.
- **Change an issue's type**: `gh issue edit <number> --type <Feature|Bug|Task>`. Re-check the type whenever an issue is linked as a sub-issue (it becomes a `Task`) or unlinked from its parent (it becomes a `Feature` or `Bug`).
- **Read an issue**: `gh issue view <number> --comments`, filtering comments by `jq` and also fetching labels.
- **List issues**: `gh issue list --state open --json number,title,body,labels,comments --jq '[.[] | {number, title, body, labels: [.labels[].name], comments: [.comments[].body]}]'` with appropriate `--label` and `--state` filters.
- **Comment on an issue**: `gh issue comment <number> --body "..."`
- **Apply / remove labels**: `gh issue edit <number> --add-label "..."` / `--remove-label "..."`
- **Close**: `gh issue close <number> --comment "..."`

Infer the repo from `git remote -v` — `gh` does this automatically when run inside a clone.

## When a skill says "publish to the issue tracker"

Create a GitHub issue, with its Issue Type set: a spec is a `Feature` (or a `Bug` for a defect), and every ticket from a `writing-plans` plan is a `Task` once linked beneath it. Set `--type` at creation rather than correcting it later.

## When a skill says "fetch the relevant ticket"

Run `gh issue view <number> --comments`.

## Wayfinder operations

Used by `/wayfinder`. The **map** is a single issue with **child** issues as tickets.

This repository has no `domain-modeling` skill. Where wayfinder says to call it alongside `grilling`, call `grilling` alone, and record any decision worth keeping in the README or `AGENTS.md` of the project it shapes.

- **Map**: a single issue labelled `wayfinder:map`, holding the Notes / Decisions-so-far / Fog body. `gh issue create --type Feature --label wayfinder:map`.
- **Child ticket**: an issue linked to the map as a GitHub sub-issue (`gh api` on the sub-issues endpoint). Where sub-issues aren't enabled, add the child to a task list in the map body and put `Part of #<map>` at the top of the child body. Issue Type: `Task`. Labels: `wayfinder:<type>` (`research`/`prototype`/`grilling`/`task`). Once claimed, the ticket is assigned to the driving dev.
- **Blocking**: GitHub's **native issue dependencies** — the canonical, UI-visible representation. Add an edge with `gh api --method POST repos/<owner>/<repo>/issues/<child>/dependencies/blocked_by -F issue_id=<blocker-database-id>`, where `<blocker-database-id>` is the blocker's numeric **database id** (`gh api repos/<owner>/<repo>/issues/<n> --jq .id`, _not_ the `#number` or `node_id`). GitHub reports `issue_dependencies_summary.blocked_by` (open blockers only — the live gate). Where dependencies aren't available, fall back to a `Blocked by: #<n>, #<n>` line at the top of the child body. A ticket is unblocked when every blocker is closed.
- **Frontier query**: list the map's open children (`gh issue list --state open`, scoped to the map's sub-issues / task list), drop any with an open blocker (`issue_dependencies_summary.blocked_by > 0`, or an open issue in the `Blocked by` line) or an assignee; first in map order wins.
- **Claim**: `gh issue edit <n> --add-assignee @me` — the session's first write.
- **Resolve**: `gh issue comment <n> --body "<answer>"`, then `gh issue close <n>`, then append a context pointer (gist + link) to the map's Decisions-so-far.
