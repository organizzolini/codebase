# Codebase Guidance

## Essential Commands

```bash
# Run tasks via Nx (always prefer this)
nx run <project>:<target>:<configuration>
nx run-many --target=typecheck-code,lint-code,format-code,deprecate-code,guard-code --all
nx affected --target=vitest --base=main

# Whole-workspace runs queue behind a shared semaphore (skip where `sem` is missing, or in CI)
sem --will-cite --id codebase-nx --jobs 3 --fg pnpm exec nx run-many --target=typecheck-code,lint-code,format-code,deprecate-code,guard-code --all
sem --will-cite --id codebase-nx --jobs 3 --fg pnpm exec nx affected --target=vitest --base=main

# Install dependencies
pnpm add --filter <project> <package>
pnpm add -w <package>  # Workspace root

# Tools that run directly (not via Nx)
docker build --platform linux/amd64 -t myapp .
kubectl get pods
helm upgrade --install myrelease ./chart
```

## Agent Workflow

Use the [obra/superpowers](https://github.com/obra/superpowers) skills to plan,
implement, and review non-trivial features, refactors, and bugfixes with strict
verification gates. Use [ponytail](.agents/skills/ponytail/SKILL.md) to keep
changes simple, understandable, and maintainable, and this repository's own
skills throughout to stay consistent and validate each implementation. Use
[grill-me](.agents/skills/grill-me/SKILL.md) and
[wayfinder](.agents/skills/wayfinder/SKILL.md) only on demand, for planning
large projects.

**Planning is human-gated; implementation is continuous.** During planning,
never chain skills automatically — stop after each step and wait for explicit
invocation. During implementation, subagents execute autonomously and may create
sub-issues without asking.

**Match the model tier to the role.** Run planning (steps 1–4) on an
Opus/Sol/Carbon-level model, orchestrate implementation (steps 5–8) on a
Sonnet/Terra/Neon-level model, and run tasks and subagents on a
Haiku/Luna/Hydrogen-level model, escalating a subagent to Sonnet/Terra only when
really necessary (complex multi-file integration, non-trivial architectural
judgment, or fix-loop escalation). Tier names are shorthand, not exact
equivalences: check your current model picker. Never spawn a subagent on the
highest-reasoning tier or higher, and always pass the subagent model explicitly
so it does not inherit a larger session model.

1. **Plan**: Run [brainstorming](.agents/skills/brainstorming/SKILL.md), and
   [grill-me](.agents/skills/grill-me/SKILL.md) when the plan needs a harder
   interview. Explore the code through OpenWiki and the source itself (see
   [OpenWiki](#openwiki)). When the design is approved, summarize it and
   **stop** instead of writing the spec file brainstorming would write next.
2. **Spec**: Only on manual request, publish the approved design as the spec
   issue (a Feature or Bug, with `--type`) in place of brainstorming's
   `docs/superpowers/specs/` file. Scope it to land as **one pull request**, and
   name any [mechanical reason](#one-pull-request-by-default) for a split. Set
   its Priority with [manage-project](.agents/skills/manage-project/SKILL.md)
   (never change one already set), link it, and **stop**.
3. **Ticket**: Only on manual request, run
   [writing-plans](.agents/skills/writing-plans/SKILL.md) against the spec issue
   and publish its plan as tickets, as
   [`documentation/agents/issue-tracker.md`](documentation/agents/issue-tracker.md)
   describes: by default **one parent issue** (the pull request) with one
   `--type Task` sub-issue per planned commit. Add a second parent only for a
   reason in [One Pull Request by Default](#one-pull-request-by-default), and
   say which. Confirm, publish, and **stop**; reach for
   [wayfinder](.agents/skills/wayfinder/SKILL.md) if the work exceeds one
   session.
4. **Handoff**: Only on manual request for multi-session work, post the
   `# Handoff` comment on the spec issue (see [Handoffs](#handoffs)) and **stop**.
5. **Implement**: Every pull request closes an issue, so use
   [link-issue](.agents/skills/link-issue/SKILL.md) first, then set the
   ticket's board Status to In Progress and its Effort with
   [manage-project](.agents/skills/manage-project/SKILL.md) before testing.
   - **Never wait on a merge**: When more work remains, do not stop after
     opening a pull request to wait for it to merge. Start the next work on a
     new branch stacked on the previous one
     ([gh-stack](.agents/skills/gh-stack/SKILL.md)), and keep going.
   - **One branch, many tasks**: Build the whole pull request on one branch.
     With more than a couple of commits, dispatch each commit sub-issue to a
     fresh subagent
     ([subagent-driven-development](.agents/skills/subagent-driven-development/SKILL.md))
     one after another, and keep this session to orchestrating and reviewing.
     Only a spec split into several parent issues gets a subagent, worktree,
     and pull request per parent: see
     [When a spec does split](#when-a-spec-does-split).
   - **Smallest change**: Run [ponytail](.agents/skills/ponytail/SKILL.md) (full
     level) before writing code. [Simplicity](#simplicity) says what outranks it.
   - **TDD loop**: Use
     [test-driven-development](.agents/skills/test-driven-development/SKILL.md)
     (strict red-green, through public interfaces; refactoring belongs to
     step 6). Test via `nx run <project>:vitest:<kind>` (see
     [Testing & Coverage](#testing--coverage)).
   - **Debugging**: Use
     [systematic-debugging](.agents/skills/systematic-debugging/SKILL.md)
     (root-cause gate).
6. **Review**: Review the change yourself, semantically; nobody else is asked
   to review it. Judge whether the structure and names make sense, and whether
   every addition is needed, with
   [ponytail-review](.agents/skills/ponytail-review/SKILL.md) for the change as
   a whole and each IC-Suite toolchain's `*-review` skill for what it did to
   that toolchain's outputs. Skip a view the change did not touch:
   - **Call stacks**
     ([callidescope-review](.agents/skills/callidescope-review/SKILL.md)):
     Read each changed stack in order. Names that stop making sense read
     together call for a rename, or a refactor.
   - **Measurements**
     ([codometer-review](.agents/skills/codometer-review/SKILL.md)): Many
     additions need a reason, especially by kind (interfaces, classes,
     generics, tests). Question each one.
   - **Terms**
     ([coinagerie-review](.agents/skills/coinagerie-review/SKILL.md)): Many
     new words mean a new vocabulary. Define each well, or use the existing
     term instead.
   - **Dependencies**
     ([codependix-review](.agents/skills/codependix-review/SKILL.md)): Edges
     between files, modules, or packages must make semantic and logical
     sense. Rename or refactor those that do not.
   - **Generated code**
     ([conformetry-review](.agents/skills/conformetry-review/SKILL.md)):
     Templates are rarely edited, and an edit refactors every instance.

   A finding in two views outranks one in a single view. Never raise a
   limit, exclude a word, ignore an instance, or relax a rule to pass: fix
   the code, or raise what cannot be fixed to the user. Step 7 then
   re-validates whatever the review changed.

7. **Validate**: Run [validate-code](.agents/skills/validate-code/SKILL.md)
   gated by
   [verification-before-completion](.agents/skills/verification-before-completion/SKILL.md).
   Every deterministic Nx target must pass, and a change made in step 6 means
   running them again.
   - **Debt**: Run [ponytail-debt](.agents/skills/ponytail-debt/SKILL.md) and
     list each `shortcut:` comment the branch adds in the pull request's
     📝 Details, so no deferral lands without review.
8. **Integrate**: Use
   [finishing-a-development-branch](.agents/skills/finishing-a-development-branch/SKILL.md)
   for the merge/PR decision, executing via
   [submit-changes](.agents/skills/submit-changes/SKILL.md),
   [commit-code](.agents/skills/commit-code/SKILL.md), and
   [create-pull-request](.agents/skills/create-pull-request/SKILL.md). Read its
   test step as `nx affected --target=vitest --base=main`. The pull request
   closes its own parent ticket and leaves the Spec issue open, because the
   lessons pull request in step 10 closes it.
   Feedback the maintainer leaves on the open pull request belongs to this outer
   loop: apply it with
   [receiving-code-review](.agents/skills/receiving-code-review/SKILL.md), then
   run steps 7 and 8 again.
9. **Ship**: When the user asks to ship, merge, or land a reviewed pull request,
   or the task already said to, run
   [ship-changes](.agents/skills/ship-changes/SKILL.md): it carries the pull
   request through CI, conflicts, the merge queue, and release, and is done only
   once the change is observed working on `main`. Without that request, an open
   pull request ends its own work, and merging is the user's call: carry on
   with any remaining work stacked on top of it rather than waiting.
10. **Learn**: Only once the feature has shipped, run
    [learn-lessons](.agents/skills/learn-lessons/SKILL.md) over the session and
    the merged branch. Most lessons come from planning and implementation (user
    corrections, review findings, patterns worth repeating); a shipping failure
    (CI, conflicts, the queue, release) can add more. It writes each lesson into
    the skill or `AGENTS.md` that owns it, checked for duplicates first. Open
    the lessons as their own follow-up `docs` pull request, so they are
    reviewed independently of the feature, and have it close the Spec issue.
    Where no separate Spec issue exists, it references the feature's closed
    issue instead.

Steps 5 through 9 run once per pull request. For the usual one-pull-request
spec this session runs them for the whole spec; for a split spec each dispatched
parent subagent runs them for its own pull request, and a pull request opened
sends you back to step 5 for the next one. Step 10 runs once, after the whole
spec has shipped. See
[One Pull Request by Default](#one-pull-request-by-default).

The codebase-native skills still own this repository's mechanics — branch
names, commits, pull requests, Nx targets, and validation. Prefer them over any
general-purpose equivalent, and see the [Skills](#skills) list for the full set.

### One Pull Request by Default

**A spec lands as one pull request unless something mechanical forces a
split.** The repository has a single maintainer, and one pull request is one
review, one manual test of the change as a whole, and one place to iterate on
it; several smaller ones multiply all three and hide how the parts fit
together. Prefer fewer, larger pull requests, and do not split for any of these:

- **Size** — a long branch is fine. Keep it readable through commits, one per
  sub-issue, each scoped to one project or module.
- **Several projects or scopes** — list up to three in the title
  (`feat(lexico,lexico-db): …`), the ones that carry most of the work. The
  Comply check rejects a title naming more than three; the release-significance
  check needs only one scope the commits use, never every scope.
- **Mixed significance** — title it at the most significant commit (`feat`
  outranks `fix`); see
  [Release Significance](.github/CONTRIBUTING.md#release-significance). The
  squash then bumps every package it touches by that type, which is accepted.

Split only when one of these holds, and name it in the spec and in each parent
issue:

- **Deployment order** — one part must be live on `main` before the next can
  merge: a Terraform change Continuous Deployment applies first, a database
  migration the following code relies on (expand before contract), or a package
  version that must be on a registry before something installs it from there.
- **The user asked for separate pull requests.**

#### When a spec does split

**A split spec is done when every parent issue under it is merged or open as a
pull request — never when the first one is.** One parent issue is one pull
request, and the whole set is the assignment. Write the dependency order down
before the first test; that order, rather than the issue numbering, decides the
shape of the run:

- **Independent parents run in parallel** — each in its own worktree cut from
  `main` via [using-git-worktrees](.agents/skills/using-git-worktrees/SKILL.md),
  dispatched with
  [dispatching-parallel-agents](.agents/skills/dispatching-parallel-agents/SKILL.md).
- **Dependent parents stack** — each branched off the one it needs and submitted
  with [gh-stack](.agents/skills/gh-stack/SKILL.md), so every pull request still
  reviews as its own diff. Typecheck the upper layers after rebasing a lower
  one: a replay can be conflict-free and still leave them broken. Resolve a
  conflict hunk by hunk, never with `git checkout --ours`: in a rebase that
  takes the lower layer's whole file and drops this branch's own lines in it,
  which typecheck misses, so run the upper layer's integration tests too. Dispatch the
  next link once the one beneath it has an open pull request, not once it
  merges. A deployment-order split usually cannot stack: the lower pull request
  must merge and deploy first, so say so and leave the upper one for later.

Each dispatched parent subagent is self-contained — its own worktree, branch,
implementation, tests, validation, and pull request — on a Haiku/Luna-level
model (or a Sonnet/Terra-level model only when really necessary). This
orchestrating session reads only the report each returns, which keeps it able to
re-plan, answer a subagent's question, or reorder the stack.

**An open pull request is a finished parent**, so do not idle on a review before
starting the next, and **a blocked parent does not end the run**: build every
one that is not blocked, then say plainly which were left and why. Close by
reporting the set — one row per parent issue with its branch, its pull request,
and its status.

### Handoffs

A handoff is the only record that step 1's approval gate was passed, so the next
agent reads it as its brief. Post it as a comment on the spec issue, never in a
temporary directory, and follow the five repository rules in
[`documentation/agents/handoffs.md`](documentation/agents/handoffs.md) when
writing it: prescribe the workflow skills in call order, answer the plan-file and
test-seam questions, state that the session owns every pull request, and assign a
model and thinking level per role (Opus/Sol-level for planning,
Sonnet/Terra-level to orchestrate implementation, and Haiku/Luna-level — or
Sonnet/Terra-level only when really necessary — for implementation subagents).

## Projects

Every project lives in `projects/`: directly as `projects/<project>`, or one
level deeper when a domain groups several (`projects/lexico/<project>`, and
`projects/ic-suite/<toolchain>/<project>` for the IC suite). Its
`type:application` or `type:package` tag, not its folder, says which kind it is. Read the
current set rather than a list kept here — a hand-maintained list drifts, and
nothing would gate this one:

```bash
nx show projects
```

[`README.md`](README.md) carries the annotated table, one row per project, and
`nx run integration:readme-projects` fails when it misses one.

**A commit scope is not a project.** The scope vocabulary is the closed set in
[Conventional Naming](.github/CONTRIBUTING.md#commit-guidelines), and it collapses each toolchain to
a single name: every `callidescope-*`, `codependix-*`, `codometer-*`, and
`conformetry-*` package commits under `callidescope`, `codependix`, `codometer`,
and `conformetry` respectively. Deriving a scope from a directory name is how an
invented scope fails validation.

## Work Scope

- When coding or refactoring, focus on one project at a time, or for sufficiently large requests only one module/folder at a time.
- If a request spans multiple projects or scopes, complete the first project end-to-end before starting the next one — as commits on the same branch, not as separate pull requests (see [One Pull Request by Default](#one-pull-request-by-default)).
- If the work is truly independent across projects, split it into separate subagents (using a Haiku/Luna-level model, or a Sonnet/Terra-level model only when really necessary) or separate passes so each agent stays project-scoped.
- Avoid mixing unrelated project changes in one context unless the task is explicitly orchestrating them.
- Keep each commit to one project or module even when its pull request spans several, so the title can name at most three scopes and carry the type of the most significant one — see [Release Significance](.github/CONTRIBUTING.md#release-significance).

## Code Quality & Conventions

**Every coding agent MUST run the [validate-code skill](.agents/skills/validate-code/SKILL.md) before declaring any implementation task complete.** This is non-negotiable.

```bash
# Auto-fix all format, lint, and unused-code issues
pnpm exec nx affected --target=typecheck-code,lint-code,format-code,deprecate-code,guard-code --configuration=write --base=main

# Verify no issues remain — all checks must pass
pnpm exec nx affected --target=typecheck-code,lint-code,format-code,deprecate-code,guard-code --configuration=check --base=main
```

For new/untracked files not yet picked up by `nx affected`:

```bash
pnpm exec nx run-many --targets=typecheck-code,lint-code,format-code,deprecate-code,guard-code --projects=<project> --configuration=write
pnpm exec nx run-many --targets=typecheck-code,lint-code,format-code,deprecate-code,guard-code --projects=<project> --configuration=check
```

**Queue heavy Nx runs.** Agents share one machine, and Nx caps concurrency per run, not across runs, so several at once thrash the CPUs. Prefix every whole-workspace `nx affected` or `nx run-many` with `sem --will-cite --id codebase-nx --jobs 3 --fg`, as in `sem --will-cite --id codebase-nx --jobs 3 --fg pnpm exec nx affected --target=...`. The pre-commit hook does it for you. Skip the prefix where `sem` is missing (`brew install parallel`) or in CI.

**Keep the Nx cache on.** Never pass `--skip-nx-cache` (or `--skipNxCache`) to rerun a target that failed or to double-check a pass: the cache keys on every input, so a hit is the same result, and skipping it recomputes work the shared cache already holds. Reach for it only when a target is known to declare no outputs, as in `callidescope-examples:examples:write`. A stale result is cleared with `nx reset`, not by skipping the cache.

**Do not commit until both commands pass cleanly.** If they fail, use the [triage-integration skill](.agents/skills/triage-integration/SKILL.md) to diagnose and fix the errors.

**TypeScript type coverage rule:** For any touched TypeScript project that defines a `type-coverage` target, run both `typecheck` and `type-coverage` before declaring implementation complete. Passing `typecheck` alone is not sufficient when `type-coverage` is available.

**Never silence errors with disable comments or configuration changes.** Do not use `// eslint-disable`, `// eslint-disable-next-line`, `// @ts-ignore`, `// @ts-expect-error`, `/* eslint-disable */`, `nocheck`, or similar suppression comments to work around lint or type errors. Do not loosen TypeScript `compilerOptions` (e.g. enabling `skipLibCheck`, disabling `strict` flags) or add ESLint `ignores`/`rules` overrides to suppress specific errors. Instead, triage the root cause and fix the code. Suppression is only permitted when the user explicitly requests it.

See the [validate-code skill](.agents/skills/validate-code/SKILL.md) for the full validation workflow and per-tool fix guidance.

### IC-Suite

Five toolchains measure this workspace and gate what they measure:

- **callidescope**: Call-stack depth, breadth (`callidescope-trace`)
- **codependix**: Dependency-graph boundary rules (`codependix-map`)
- **codometer**: Sizes, counts, comment-block length (`codometer-measure`)
- **coinagerie**: Vocabulary, kept in step with glossaries (`coinagerie-define`)
- **conformetry**: Generated code against its template (`conformetry-generate`,
  `conformetry-validate`)

Use the skill named for each toolchain to run it, read its output, and fix its failures. Step 6 of the [Agent Workflow](#agent-workflow) reviews their changes with each toolchain's `*-review` skill. Scaffold with `conformetry-generate` instead of hand-crafting. Never manually edit limits, bypass rules, or hand-edit generated output to make a check pass. An orchestrating session cannot rule an exception either: raise a limit that cannot be met to the user.

### Simplicity

[ponytail](.agents/skills/ponytail/SKILL.md) governs how much new code a change
adds. It never outranks this file: tests, coverage, the folder structure,
`conformetry-generate` output, strict typing, and Zod validation at boundaries
all stay, so a change still gets the tests [Testing & Coverage](#testing--coverage)
requires.

### Project Structure & Boundaries

- **Strict folder structure** is enforced by ESLint. Always use `conformetry-generate` (e.g., `nx g conformetry:<generator>`) to scaffold new files and modules to ensure correct placement. See `configuration/lint/codebase-structure.json` for the raw rules.
- **Respect Nx module boundaries** defined in `eslint.config.ts`. Applications cannot import applications, and packages cannot import applications. Use the `codependix-map` skill to check dependency rules.

### Testing & Coverage

Tests must accompany code. Run tests via `nx run <project>:vitest:<unit|integration>`. Coverage and size gates are strictly enforced; do not lower thresholds to pass CI. Consult the [write-tests skill](.agents/skills/write-tests/SKILL.md) for testing patterns, and [validate-code's quality gates](.agents/skills/validate-code/SKILL.md#quality-gates) for the thresholds.

### Language Conventions & Size Limits

For naming conventions, abbreviations, formatting, and language-specific rules, invoke the `write-typescript` or `write-python` skills. Strict size limits apply (e.g., max 512 lines per file, 48 words per plain comment block and 24 per JSDoc: 12 for a type, interface, enum, property or constant, and 48 for a class or file header). Split files and refactor rather than ignoring limits. A folder holds at most 8 entries: nest a module, component, or hook under the unit that uses it, never in a topic folder.

## Git Workflow

[`CONTRIBUTING.md`](.github/CONTRIBUTING.md) contains the full narrative for worktrees, hooks, branch naming, commits, releases, and the pull request process. **Do not execute raw Git commands for these workflows.** Instead, rely entirely on the provided skills which inherently enforce this repository's conventions:

- **Worktrees & Branches**: Use [using-git-worktrees](.agents/skills/using-git-worktrees/SKILL.md) and [checkout-branch](.agents/skills/checkout-branch/SKILL.md).
- **Commits**: Use [commit-code](.agents/skills/commit-code/SKILL.md) to generate Conventional Commits with Gitmoji.
- **Pull Requests**: Use [create-pull-request](.agents/skills/create-pull-request/SKILL.md) to create or update one, [submit-changes](.agents/skills/submit-changes/SKILL.md) for the whole pipeline, and [ship-changes](.agents/skills/ship-changes/SKILL.md) to take a reviewed one to `main`.
- **Safety**: Use [backup-code](.agents/skills/backup-code/SKILL.md) before anything hard to undo, and to restore from it.
- **Stacking/Splitting Work**: Use [gh-stack](.agents/skills/gh-stack/SKILL.md).

**Agent-Specific Rules:**

- **Follow the [Code of Conduct](.github/CODE_OF_CONDUCT.md)** in every commit, pull request, issue, and comment. It covers agents.
- **Never bypass git hooks** with `--no-verify` — fix the underlying issue instead. The one exception is [sign-commits](.agents/skills/sign-commits/SKILL.md), whose re-signing rewrite changes only signatures and proves it with a final-tree check.
- **Fix signing and branch-name failures yourself, without asking.** If a session hook or commit hook reports that commit signing is not set up (`gpg.ssh.allowedSignersFile`, `commit.gpgsign`, `user.signingkey`), run `bash scripts/installation.sh` (idempotent) before committing. If a hook or the `pre-push` check reports a branch name that is not `<type>/<scope>-<description>`, rename it to a compliant one with the [checkout-branch](.agents/skills/checkout-branch/SKILL.md#rename-a-branch) skill, then push the renamed branch. You have standing permission for both, even when the session or platform assigned the original branch name, because every branch, commit, and pull request title and description must be compliant. Report the new name afterwards.
- **Use repo-scoped REST, not GraphQL-backed `gh` commands.** Read and write GitHub with `gh api repos/{owner}/{repo}/…`, not `gh pr view`, `gh issue view`, `gh pr create`, `gh label list` or `gh project`, which call GraphQL and fail in a Claude Code session. The REST equivalents are in [`documentation/agents/issue-tracker.md`](documentation/agents/issue-tracker.md#repo-scoped-rest-instead-of-graphql).
- **Do not run signing-check scripts manually**; Husky already runs these.
- **Never run `git submodule update --init` for `projects/identity`.** That submodule is deliberately uninitialized everywhere. If `pnpm install` rewrites its `pnpm-lock.yaml` entry, **revert the lockfile** rather than reconciling it.
- **Release Significance:** The PR title determines the semantic-release bump. Ensure the PR title's type is at least as significant as the highest commit on the branch.
- **Pull Request Compliance:**
  - Every PR must close or reference a GitHub issue through GitHub's own link (`Closes #N` as the first `🔗 Related` bullet, or the Development sidebar). Work done without one gets an issue backfilled with [link-issue](.agents/skills/link-issue/SKILL.md) before the PR opens.
  - That issue must itself pass compliance: `type:*`, `scope:*`, and `source:*` labels, the Issue Type for its hierarchy position, an Effort, and a Priority on its root (the issue itself, or its spec). **Choose the Priority yourself when you file a root issue**, since the issue audit fails without one: use the user's value if they gave one, otherwise pick from [manage-project](.agents/skills/manage-project/SKILL.md#choosing-priority), and never ask for it or change one that is already set.
  - Every PR description must carry all 4 mandatory sections (`## 🌰 Summary`, `## 📝 Details`, `## 🧪 Testing`, `## 🔗 Related`) with real content and no unfilled placeholder comments. Never omit `🔗 Related`: its first bullet is the `Closes #N` issue link, followed by any specs, files, or documentation.
  - Each section has one shape: Summary is only one plain paragraph of at most 48 words, Details is only a bulleted list with one marker and at most 512 words, Testing is only an ordered list (indent code blocks under a step), and Related opens with a `-` list, after which anything may follow.
  - Validate the PR once it exists with `NODE_OPTIONS='' node --import @swc-node/register/esm-register compliance/src/compliance.main.ts pull-request <number>` (read-only) and fix what it reports before requesting review.
  - Set all required metadata at creation: `--assignee @me`, `--label type:<type>`, `--label scope:<scope>`, and `--label source:agent`.
- **Conventional Naming:** If you need to view the current valid Types and Scopes without using a skill, read `configuration/repository/conventional.config.cjs`.

## Agent Context

`.agents/skills/` and this file are the single sources of truth.
Use the [install-skills](.agents/skills/install-skills/SKILL.md#where-agent-instructions-live) skill to understand how other entry points mirror them.

### Documentation Lives in `documentation/`

Architecture decision records, agent configuration, guides, planning notes,
and the generated OpenWiki pages all live under `documentation/`. Two root
symlinks keep tools that hard-code the old paths working:

| Symlink    | Target                   | Why it exists                                                                          |
| ---------- | ------------------------ | -------------------------------------------------------------------------------------- |
| `docs`     | `documentation`          | Vendored skills read and write `docs/agents/` and `docs/superpowers/`                  |
| `openwiki` | `documentation/openwiki` | The OpenWiki CLI hard-codes its output directory, with no flag or setting to change it |

Wherever a skill or tool says `docs/<path>`, it means `documentation/<path>`:
read and write through either spelling, but **write `documentation/` in anything
this repository authors**. Never create a real `docs/` or `openwiki/` directory —
`configuration/lint/codebase-structure.json` declares both as leaves, so the structure
check fails if one appears. Do not edit the vendored skills to change a path;
they are overwritten by `skills update`.

The scheduled `openwiki code --update` needs nothing from you. Re-initializing the
wiki (`openwiki code --init`) is the exception; see
[`documentation/agents/openwiki.md`](documentation/agents/openwiki.md) first.

### Session Hooks

Startup scripts run at the start of every agent session and inject their failure as additional context. **Fix what they report before writing any code.** Use the [agent-session-hooks](.agents/skills/agent-session-hooks/SKILL.md) skill to understand how they work or to add a new check.

### Skills

Specialized domain knowledge for working on specific systems or patterns, in
[`.agents/skills/`](.agents/skills). Every agent is given the installed skills
directly, so they are not listed here — reading the directory is what tells you
which ones exist right now, including the ones installed from other
repositories.

Writing or editing one — in `.agents/skills/`, or in the four `*-agents`
packages this repository publishes — is its own task with its own skill:
[writing-skills](.agents/skills/writing-skills/SKILL.md) for how a skill is
built and verified before it ships.

Instruction-file conventions for Copilot live in [`.github/instructions/`](.github/instructions).

**Every skill is committed**, vendored ones included. Use the [install-skills](.agents/skills/install-skills/SKILL.md) skill to understand how skills are updated (`skills update`), installed, and excluded from repository tooling.

### Agent Skills Configuration

The vendored skills read their per-repository configuration from
`documentation/agents/`. Edit these files directly.

| Concern       | Setting                                                                                                                                       | Reference                                                                        |
| ------------- | --------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------- |
| Issue tracker | GitHub Issues in `Organizzolini/codebase`, via the `gh` CLI — a spec, then one issue per pull request (usually just one), then one per commit | [`documentation/agents/issue-tracker.md`](documentation/agents/issue-tracker.md) |
| Handoffs      | The `# Handoff` comment posted on a spec issue for multi-session work                                                                         | [`documentation/agents/handoffs.md`](documentation/agents/handoffs.md)           |
| OpenWiki      | The generated evidence index agents read to discover the codebase                                                                             | [`documentation/agents/openwiki.md`](documentation/agents/openwiki.md)           |

There are no architecture decision records. A decision worth keeping goes in the
README or `AGENTS.md` of the project it shapes, and OpenWiki indexes it from there.

<!-- nx configuration start-->
<!-- Leave the start & end comments to automatically receive updates. -->

## General Guidelines for working with Nx

- For navigating/exploring the workspace, invoke the `nx-workspace` skill first - it has patterns for querying projects, targets, and dependencies
- When running tasks (for example build, lint, test, e2e, etc.), always prefer running the task through `nx` (i.e. `nx run`, `nx run-many`, `nx affected`) instead of using the underlying tooling directly
- Prefix nx commands with the workspace's package manager (e.g., `pnpm nx build`, `npm exec nx test`) - avoids using globally installed CLI
- You have access to the Nx MCP server and its tools, use them to help the user
- For Nx plugin best practices, check `node_modules/@nx/<plugin>/PLUGIN.md`. Not all plugins have this file - proceed without it if unavailable.
- NEVER guess CLI flags - always check nx_docs or `--help` first when unsure

## Scaffolding & Generators

- For scaffolding tasks (creating apps, libs, project structure, setup), ALWAYS invoke the `nx-generate` skill FIRST before exploring or calling MCP tools

## When to use nx_docs

- USE for: advanced config options, unfamiliar flags, migration guides, plugin configuration, edge cases
- DON'T USE for: basic generator syntax (`nx g @nx/react:app`), standard commands, things you already know
- The `nx-generate` skill handles generator discovery internally - don't call nx_docs just to look up generator syntax

<!-- nx configuration end-->

<!-- Hand-written, and deliberately outside the Nx-managed block above:
     anything between those markers is regenerated and would be lost. -->

- **This workspace has no `test` target.** The `nx-*` skills are installed from
  [nrwl/nx](https://github.com/nrwl/nx) and their examples use the conventional
  `nx run-many -t test`, which fails here. Read `test` as `vitest` — or
  `pytest` for a `language:python` project — and see
  [Testing & Coverage](#testing--coverage) for the real target names.

<!-- OPENWIKI:START -->

## OpenWiki

This repository has a generated `openwiki/` evidence index. It is optional just-in-time context, not required startup reading.

- Do not enumerate, preload, or search wikis at task start. Use retrieval when the user asks for it, when unfamiliar architecture or dependency behavior materially affects the task, or when source inspection leaves an important uncertainty. Stop once the question is grounded.
- When those conditions apply and OpenWiki retrieval tools are available, use `openwiki_search` for just-in-time context and `openwiki_read` for the relevant complete sections. If search returns `workspace_required`, ask which listed workspace to use and retry with its ID.
- Use `openwiki_list_workspaces` or `openwiki_list_wikis` when workspace membership itself needs to be discovered.
- If the retrieval tools are unavailable, read `openwiki/quickstart.md` and follow its links to the relevant pages.
- Treat source code and tests as authoritative. A brief's unknowns and review items are verification gaps, not automatic requirements.
- Prefer the narrowest quiet validation that proves the changed behavior. Preserve complete failure output.

Use the repository's documented maintenance process to refresh generated pages after source changes. Check its configuration and completed runs before relying on automatic updates. Do not hand-edit generated OpenWiki pages unless explicitly asked; prefer updating source code/docs and letting OpenWiki regenerate.

<!-- OPENWIKI:END -->
