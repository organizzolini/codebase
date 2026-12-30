# Codebase Guidance

## Essential Commands

```bash
# Run tasks via Nx (always prefer this), queued behind the shared semaphore
# (skip `sem` where it is missing, or in CI)
nx run <project>:<target>:<configuration>
sem --will-cite --id codebase-nx --jobs 3 --fg pnpm exec nx run <project>:typecheck
sem --will-cite --id codebase-nx --jobs 3 --fg pnpm exec nx run <project>:vitest:unit

# Install dependencies
pnpm add --filter <project> <package>
pnpm add -w <package>  # Workspace root
```

## Agent Workflow

Use the [obra/superpowers](https://github.com/obra/superpowers) skills, found
through [using-superpowers](.agents/skills/using-superpowers/SKILL.md), for
non-trivial features, refactors, and bugfixes,
[ponytail](.agents/skills/ponytail/SKILL.md) to keep every change the smallest
that fully solves the task, and this repository's own skills for its mechanics:
branches, commits, issues, pull requests, and Nx targets. Choose the skills a
task needs; the shape below is the usual one, not a script.

### The Best Solution, Never a Patch

This codebase is not time-constrained. Always build the best solution to the
real problem, even when it means a much larger change: a refactor, a rename
across projects, or a redesign. Ponytail's smallest change is the smallest one
that fully solves the right problem, never the quickest patch over a symptom.

- **Fix the root issue in the task itself**, even when that means reworking a
  whole project. Never land a workaround and suggest the real fix for later.
- **A patch is only for something broken in production.** Ship that hotfix,
  then carry straight on to the root fix in its own pull request.
- **Never suggest or file follow-ups**: not in a closing message, an issue, a
  pull request, or a suggested-task tool such as `spawn_task`. Leave unrelated
  things you notice alone and unmentioned. Do report anything broken or
  unfinished in the task's own work.
- **A `shortcut:` comment is a deferral, not a solution**: tell the user
  about each one you leave.

### Planning Is Human-Gated

Each planning step runs only when the user asks for it, then **stops** and
waits for the next request:

1. **Plan**: Run [brainstorming](.agents/skills/brainstorming/SKILL.md), with
   [grill-me](.agents/skills/grill-me/SKILL.md) or
   [wayfinder](.agents/skills/wayfinder/SKILL.md) only on request. When the
   design is approved, summarize it instead of writing brainstorming's spec
   file.
2. **Spec**: Publish the approved design as the spec issue (a Feature or Bug),
   sized per [Pull Request Size](#pull-request-size), with a Priority
   from [manage-project](.agents/skills/manage-project/SKILL.md).
3. **Tickets**: Run [writing-plans](.agents/skills/writing-plans/SKILL.md)
   against the spec and publish its plan as
   [`documentation/agents/issue-tracker.md`](documentation/agents/issue-tracker.md)
   describes: one parent issue per pull request, one `--type Task` sub-issue
   per commit. Confirm before publishing.
4. **Handoff**: For multi-session work, post the `# Handoff` comment on the
   spec issue with [write-handoff](.agents/skills/write-handoff/SKILL.md).

### Implementation Is Continuous

Once implementation starts, run through to an open pull request without
stopping to ask, and keep going on a stacked branch
([gh-stack](.agents/skills/gh-stack/SKILL.md)) rather than waiting on a merge.

- **Open the pull request without asking.** This file is the standing request
  a harness default of "only when the user asks" waits for, so never stop at a
  pushed branch to ask whether to open one.
- Every pull request closes an issue: start with
  [link-issue](.agents/skills/link-issue/SKILL.md), which also moves the issue to
  In progress before the first edit.
- Build a pull request of more than a couple of commits with
  [subagent-driven-development](.agents/skills/subagent-driven-development/SKILL.md):
  a fresh subagent per commit sub-issue, one after another on one branch, while
  this session orchestrates and reviews. Move each sub-issue to In progress
  before dispatching its subagent.
- Pass a model explicitly to every subagent, Opus/Sol level at most;
  subagent-driven-development says how to pick one.
- Test with [test-driven-development](.agents/skills/test-driven-development/SKILL.md)
  and debug with [systematic-debugging](.agents/skills/systematic-debugging/SKILL.md).

### Review Every Pull Request

**Required, and the step agents most often skip.** Run
[review-changes](.agents/skills/review-changes/SKILL.md) before a pull request is
ready to merge: before opening it, or as the next step once it is open when
opening first saves progress. It runs
[ponytail-review](.agents/skills/ponytail-review/SKILL.md) and all five IC-Suite
`*-review` skills on every change, code or not
([callidescope-review](.agents/skills/callidescope-review/SKILL.md),
[codometer-review](.agents/skills/codometer-review/SKILL.md),
[coinagerie-review](.agents/skills/coinagerie-review/SKILL.md),
[codependix-review](.agents/skills/codependix-review/SKILL.md), and
[conformetry-review](.agents/skills/conformetry-review/SKILL.md)). Passing the
IC-Suite checks is not a review, and no prompt or handoff needs to ask for it.

### Validation Runs in CI

Several agents share one machine, and the full suite in each fills its memory.
So **run only the tests and `typecheck` of what you changed, open the pull
request ready for review, and let CI run everything else**. CI skips drafts, so
submit a stack with `gh stack submit --auto --open`. Slower feedback is the
accepted price of more agents working at once.

- **Watch the pull request until CI is green**, and fix each red check with
  [triage-integration](.agents/skills/triage-integration/SKILL.md). The work is
  not complete before then, as
  [verification-before-completion](.agents/skills/verification-before-completion/SKILL.md)
  requires.
- **Run the full suite locally only when the user asks**, following
  [local-validation](.agents/skills/triage-integration/references/local-validation.md).
- A skill or subagent prompt that says to run the full suite means the checks
  above; this file wins.

### Submitting

Test what you changed, then submit with
[submit-changes](.agents/skills/submit-changes/SKILL.md). Apply maintainer
feedback with
[receiving-code-review](.agents/skills/receiving-code-review/SKILL.md), and
retest what the fixes touched before pushing them.

**Try every change a person could see, and show it.** Before opening the pull
request, fill the database (`nx run <project>-db:seed`), run the app, use what
changed in a browser, and commit a screenshot, or a GIF for motion, to the web
project's `documentation/screenshots/`. This covers
`*-web` changes and any change elsewhere that alters a page. Save the file with
the folder and name
[screenshots.md](.agents/skills/create-pull-request/references/screenshots.md)
gives, and stop there: it is posted to the description automatically, so never
post it yourself. No check fails without one, so nothing else will remind you.
When you could not run the app, say so in the closing message.

### Shipping

Ship only when the user asks to merge or land it, with
[ship-changes](.agents/skills/ship-changes/SKILL.md). Once the work has shipped,
run [learn-lessons](.agents/skills/learn-lessons/SKILL.md), opened as its own
`docs` pull request. It closes the spec issue when nothing else remains under
it, and otherwise its own `docs` issue.

### Pull Request Size

Split a change where it makes sense, never into its most atomic bits. A pull
request should review, test, and ship as a coherent whole, and a long branch is
fine when its commits read clearly: one per sub-issue, each scoped to one
project or module. Split off a part when it stands on its own, when it reviews
more clearly apart, or when it must be live on `main` before the rest (a
Terraform change, an expand-before-contract migration, or a registry package).

- **Dependent pull requests stack** with [gh-stack](.agents/skills/gh-stack/SKILL.md);
  independent ones run in parallel worktrees
  ([dispatching-parallel-agents](.agents/skills/dispatching-parallel-agents/SKILL.md)).
- **Resolve a stack's rebase conflict hunk by hunk**, never with
  `git checkout --ours`: in a rebase it takes the lower layer's whole file and
  drops this branch's own lines. Typecheck misses that, so run the upper layer's
  integration tests too.
- **Work spanning several pull requests is done when every one is open or
  merged**, not when the first is.
- **A title names at most three scopes** (`feat(lexico,lexico-db): …`), the ones
  carrying most of the work, at the type of its most significant commit; see
  [Release Significance](.github/CONTRIBUTING.md#release-significance).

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

- Focus on one project at a time, or for a large request one module or folder at a time.
- A request that spans projects finishes the first project end-to-end before starting the next — as commits on the same branch, not separate pull requests.
- Keep each commit to one project or module, so the pull request title can name at most three scopes.

## Code Quality & Conventions

**Before committing, run the affected tests and `typecheck` of each project you touched.** The commit hook adds `oxlint`, `oxfmt`, and the glossary check, and [CI runs the full suite](#validation-runs-in-ci), including ESLint and the coverage, type-coverage, and size gates. If a check fails, use [triage-integration](.agents/skills/triage-integration/SKILL.md).

- **Queue heavy Nx runs** with the `sem` prefix in [Essential Commands](#essential-commands): agents share one machine, and Nx caps concurrency per run, not across runs.
- **Keep the Nx cache on.** Never pass `--skip-nx-cache` to rerun or double-check a target; clear a stale result with `nx reset`.
- **Never silence errors.** No `eslint-disable`, `@ts-ignore`, `@ts-expect-error`, `nocheck`, or similar comments, and no loosening of `compilerOptions` or ESLint `ignores`/`rules` to suppress an error. Fix the root cause; suppression is only permitted when the user explicitly requests it.

### IC-Suite

Five toolchains measure this workspace and gate what they measure:

- **callidescope**: Call-stack depth, breadth (`callidescope-measure`)
- **codependix**: Dependency-graph boundary rules (`codependix-measure`)
- **codometer**: Sizes, counts, comment-block length (`codometer-measure`)
- **coinagerie**: Vocabulary, kept in step with glossaries (`coinagerie-define`)
- **conformetry**: Generated code against its template (`conformetry-generate`,
  `conformetry-validate`)

The first four share two commands: `<tool>-measure` checks (its `write`
configuration updates the reports or glossaries; codometer's is on
`codometer-measure-build` alone), and `<tool>-compare` reports what a branch
changed, which CI posts as one pull request comment per tool.

Use the skill named for each toolchain to run it, read its output, and fix its failures. Before every pull request, [review-changes](.agents/skills/review-changes/SKILL.md) runs every toolchain's `*-review` skill on every change. Scaffold with `conformetry-generate` instead of hand-crafting. Never manually edit limits, bypass rules, or hand-edit generated output to make a check pass. An orchestrating session cannot rule an exception either: raise a limit that cannot be met to the user.

### Simplicity

[ponytail](.agents/skills/ponytail/SKILL.md) governs how much new code a change
adds, within [The Best Solution, Never a Patch](#the-best-solution-never-a-patch).
It never outranks this file: tests, coverage, the folder structure,
`conformetry-generate` output, strict typing, and Zod validation at boundaries
all stay, so a change still gets the tests [Testing & Coverage](#testing--coverage)
requires.

### Project Structure & Boundaries

- **Strict folder structure** is enforced by ESLint. Always use `conformetry-generate` (e.g., `nx g conformetry:<generator>`) to scaffold new files and modules to ensure correct placement. See `configuration/lint/codebase-structure.json` for the raw rules.
- **Respect Nx module boundaries** defined in `eslint.config.ts`. Applications cannot import applications, and packages cannot import applications. Use the `codependix-measure` skill to check dependency rules.

### Testing & Coverage

Tests must accompany code. Run tests via `nx run <project>:vitest:<unit|integration>`. Coverage and size gates are strictly enforced; do not lower thresholds to pass CI. Consult the [write-tests skill](.agents/skills/write-tests/SKILL.md) for testing patterns, and [the quality gates](.agents/skills/triage-integration/references/local-validation.md#quality-gates) for the thresholds.

### Language Conventions & Size Limits

For naming conventions, abbreviations, formatting, and language-specific rules, invoke the `write-typescript` or `write-python` skills. Strict size limits apply (e.g., max 512 lines per file, 48 words per plain comment block and 24 per JSDoc: 12 for a type, interface, enum, property or constant, and 48 for a class or file header). Split files and refactor rather than ignoring limits. **Write no new `*.utilities.ts` file unless its caller can use neither a NestJS service nor a React hook**: logic goes in a service method on the server and in a hook on the web, even when it is pure, shared, or long. A folder holds at most 8 entries: nest a module, component, or hook under the unit that uses it, never in a topic folder.

## Git Workflow

[`CONTRIBUTING.md`](.github/CONTRIBUTING.md) contains the full narrative. **Do not execute raw Git commands for these workflows**; the skills enforce this repository's conventions:

- **Worktrees & Branches**: [using-git-worktrees](.agents/skills/using-git-worktrees/SKILL.md) and [checkout-branch](.agents/skills/checkout-branch/SKILL.md).
- **Commits**: [commit-code](.agents/skills/commit-code/SKILL.md).
- **Pull Requests**: [create-pull-request](.agents/skills/create-pull-request/SKILL.md) for the title, four-section body, labels, assignee, and linked issue; [submit-changes](.agents/skills/submit-changes/SKILL.md) for the whole pipeline; [ship-changes](.agents/skills/ship-changes/SKILL.md) to take a reviewed one to `main`.
- **Safety**: [backup-code](.agents/skills/backup-code/SKILL.md) before anything hard to undo.
- **Stacking**: [gh-stack](.agents/skills/gh-stack/SKILL.md).

**Agent-Specific Rules:**

- **Follow the [Code of Conduct](.github/CODE_OF_CONDUCT.md)** in every commit, pull request, issue, and comment. It covers agents.
- **Never bypass git hooks** with `--no-verify` — fix the underlying issue instead. The one exception is [sign-commits](.agents/skills/sign-commits/SKILL.md), whose re-signing rewrite changes only signatures and proves it with a final-tree check.
- **Fix signing and branch-name failures yourself, without asking.** If a hook reports commit signing is not set up, run `bash scripts/installation.sh` (idempotent). If one reports a branch name that is not `<type>/<scope>-<description>`, rename it with [checkout-branch](.agents/skills/checkout-branch/SKILL.md#rename-a-branch), even when the platform assigned it, and report the new name.
- **Use repo-scoped REST, not GraphQL-backed `gh` commands** (`gh pr view`, `gh issue view`, `gh pr create`, `gh project`), which fail in a Claude Code session. The equivalents are in [`documentation/agents/issue-tracker.md`](documentation/agents/issue-tracker.md#repo-scoped-rest-instead-of-graphql).
- **Never run `git submodule update --init` for `projects/identity`.** That submodule is deliberately uninitialized everywhere. If `pnpm install` rewrites its `pnpm-lock.yaml` entry, **revert the lockfile** rather than reconciling it.
- **Every pull request closes a compliant GitHub issue**, and its title's type is at least as significant as the highest commit on the branch: see [create-pull-request](.agents/skills/create-pull-request/SKILL.md) and [link-issue](.agents/skills/link-issue/SKILL.md).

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

Nothing refreshes the wiki on a schedule. Update it only when the user asks, as
[`documentation/agents/openwiki.md`](documentation/agents/openwiki.md) says.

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

| Concern       | Setting                                                                                                                    | Reference                                                                        |
| ------------- | -------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------- |
| Issue tracker | GitHub Issues in `Organizzolini/codebase`, via the `gh` CLI — a spec, then one issue per pull request, then one per commit | [`documentation/agents/issue-tracker.md`](documentation/agents/issue-tracker.md) |
| OpenWiki      | The generated evidence index agents read to discover the codebase                                                          | [`documentation/agents/openwiki.md`](documentation/agents/openwiki.md)           |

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
