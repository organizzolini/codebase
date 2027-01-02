# integration

**Purpose**: Everything that guards a change on its way to `main`, as tested commands. That is the local branch into its remote branch at commit and push, and a pull request into `main`. It holds the checks (catalog pins, the lockfile, the README's project rows), the derivations that keep generated files in step with their sources, and the Continuous Integration plumbing: the affected run, the Nx base and task-cache steps, codometer's baseline and pull-request report. "Integration" in this project means that path, never the `vitest:integration` test kind. Commands only compute and print and set an exit code; services hold the logic behind injected file-system and process wrappers.

## Checks, derivations, and the aggregate

`src/modules/synchronization` holds what every check and derivation shares:
`SynchronizableCommand` (a `synchronizationLabel` and `synchronize(mode)`, which
reports success), the `check`/`write` mode service, and the `start` aggregate. A
command with no `write` Nx configuration is just a check: `write` mode runs its
check. The aggregate runs every command, collects every failure, and prints the
command that fixes each: the command's own `fixCommand` (such as `pnpm install`),
else its own Nx target, `pnpm exec nx run integration:<label>`; a derivation sets `fixCommand` to its `:write` target.

## Repository-wide linters

The `kubeconform`, `kube-linter`, `pluto`, and `tflint` targets lint the
infrastructure project's rendered charts and Terraform roots, which are CI
checks rather than that project's own work. `nx.json` defines them and the
project's `name:integration` tag applies them; each reads the rendering that
`deployment:helm-render` writes, or the Terraform roots, through its inputs, and
is part of `lint-code`.

Codometer caps a folder at 8 entries, so each check, derivation, and helper
service lives under `src/modules/synchronization/modules/`, nested further into
`modules/` under the unit it depends on (`agent-instructions` and
`catalog-manifests` under `readme-projects`, `skill-exclusions` under
`skill-descriptions`, and `conventional-config`'s I/O and validator services
under `conventional-config`), while `bound-base-to-push` and
`import-pr-task-cache` nest under `setup-codebase`. To put one in the aggregate,
import its module in `synchronization.module.ts` and add it to the
`SYNCHRONIZABLE_COMMANDS` factory's `inject` list; leave out any that must run
only by name. Never raise the limit; group further into `modules/` folders
instead.

### Commands

Commands read their inputs from the environment, as the workflows and composite
actions set them, print what they decide, and set the exit code. Anything that
runs a child process goes through `ExecutionService` from
`@codebase/processes`, so a test replaces one class with its fake.

| Command                                | Module                                                                            | Called from                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| -------------------------------------- | --------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `setup-codebase`                       | `src/modules/setup-codebase`                                                      | the `setup-codebase` composite action, right after `pnpm install`; runs the four steps below it                                                                                                                                                                                                                                                                                                                                                      |
| `bound-base-to-push`                   | `src/modules/setup-codebase/modules/bound-base-to-push`                           | `setup-codebase`, on a push with `nx-base: push-before`                                                                                                                                                                                                                                                                                                                                                                                              |
| `import-pr-task-cache`                 | `src/modules/setup-codebase/modules/import-pr-task-cache`                         | `setup-codebase`, in a merge group                                                                                                                                                                                                                                                                                                                                                                                                                   |
| `verify-task-database`                 | `src/modules/task-database/modules/verify-task-database`                          | `setup-codebase` and `cleanup-codebase`                                                                                                                                                                                                                                                                                                                                                                                                              |
| `adopt-task-database`                  | `src/modules/task-database/modules/adopt-task-database`                           | `setup-codebase`                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| `cleanup-codebase`                     | `src/modules/cleanup-codebase`                                                    | the `cleanup-codebase` composite action, before it saves the caches; runs the two steps below it                                                                                                                                                                                                                                                                                                                                                     |
| `keep-task-database`                   | `src/modules/task-database/modules/keep-task-database`                            | `cleanup-codebase`                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| `merge-task-cache`                     | `src/modules/task-database/modules/merge-task-cache`                              | nothing in CI: `import-pr-task-cache` merges through the same service; run it by hand with a directory                                                                                                                                                                                                                                                                                                                                               |
| `run-affected`                         | `src/modules/run-affected`                                                        | the Continuous Integration matrix legs, for every check but Secure                                                                                                                                                                                                                                                                                                                                                                                   |
| `verify-codeql`                        | `src/modules/verify-codeql`                                                       | the `💂 Guard` leg of Continuous Integration, on same-repository pull requests                                                                                                                                                                                                                                                                                                                                                                       |
| `collect-codometer-baseline`           | `src/modules/comment-comparison/modules/collect-codometer-baseline`               | the `report-integration` composite action, on a green `main` build                                                                                                                                                                                                                                                                                                                                                                                   |
| `pull-request-screenshots`             | `src/modules/pull-request-screenshots`                                            | the 🧑‍⚖️ Comply job, on pull requests: `write` posts the screenshots a pull request adds at the top of its Testing section, before compliance reads it, and `check` fails when they are not posted, or when any `documentation/screenshots/` folder has a file out of place. Reads `PULL_REQUEST`. A fork's token cannot edit, so a maintainer runs `write` for it. Everything comes from the changed files; compliance matches the same block markers |
| `comment-comparison <tool>`            | `src/modules/comment-comparison`                                                  | the `integration:<tool>-comment` target, in the tool's Compare leg of continuous integration, for `codometer`, `callidescope`, `codependix`, `coinagerie` and `normalization`                                                                                                                                                                                                                                                                        |
| `compare-normalization`                | `src/modules/comment-comparison/modules/compare-normalization`                    | `integration:normalization-comparison`, which `comment-comparison normalization` runs: the `normalization-compare` of each affected database project, one at a time because they read production, joined into one report. A project that cannot be compared is a line in the report, a warning and exit 1, after the others have run                                                                                                                 |
| `conventional-config`                  | `src/modules/synchronization/modules/conventional-config`                         | the reporting workflow's `write` step; derives commit types and scopes, commitlint, release configuration. `check` by default, `write` rewrites; it sets `fixCommand` to its `:write` target                                                                                                                                                                                                                                                         |
| `devcontainer-configuration`           | `src/modules/synchronization/modules/devcontainer-configuration`                  | the reporting workflow's `write` step and `test-devcontainer.sh`; derives the cloud devcontainer's shared fields. `check` by default, `write` rewrites; it sets `fixCommand` to its `:write` target                                                                                                                                                                                                                                                  |
| `package-manifests`                    | `src/modules/synchronization/modules/package-manifests`                           | nothing in CI: run it by name; derives publishable package metadata. `check` by default, `write` rewrites; it sets `fixCommand` to its `:write` target                                                                                                                                                                                                                                                                                               |
| `project-ports`                        | `src/modules/synchronization/modules/project-ports`                               | `guard-code`; derives each `*-api` and `*-web` port. `check` by default, `write` rewrites; it sets `fixCommand` to its `:write` target                                                                                                                                                                                                                                                                                                               |
| `skill-exclusions`                     | `src/modules/synchronization/modules/skill-descriptions/modules/skill-exclusions` | the reporting workflow's `write` step; derives installed-skill exclusion lists. `check` by default, `write` rewrites; it sets `fixCommand` to its `:write` target                                                                                                                                                                                                                                                                                    |
| `vscode-extensions`                    | `src/modules/synchronization/modules/vscode-extensions`                           | `guard-code` and `test-devcontainer.sh`; derives both devcontainers' extension lists. `check` by default, `write` rewrites; it sets `fixCommand` to its `:write` target                                                                                                                                                                                                                                                                              |
| `catalog-manifests`                    | `src/modules/synchronization/modules/readme-projects/modules/catalog-manifests`   | `guard-code`; a check, no `write`: every workspace manifest pins externals as `catalog:` and internals as `workspace:*`. Collects every violation; has no `fixCommand`                                                                                                                                                                                                                                                                               |
| `lockfile`                             | `src/modules/synchronization/modules/lockfile`                                    | `guard-code` and lint-staged; a check, no `write`: runs `pnpm install --frozen-lockfile --lockfile-only`. Sets `fixCommand` to `pnpm install`                                                                                                                                                                                                                                                                                                        |
| `readme-projects`                      | `src/modules/synchronization/modules/readme-projects`                             | `guard-code`; a check, no `write`: the root README links every workspace project. Its `fixCommand` says to add a row for each missing project                                                                                                                                                                                                                                                                                                        |
| `skill-descriptions`                   | `src/modules/synchronization/modules/skill-descriptions`                          | `guard-code`; a check, no `write`: every skill this repository authors (a skills folder the lockfile does not name, or a locked skill sourced here or from a local `./projects/` folder, read at its source) keeps its description within 128 words, and all of them within 12,288 characters. Its `fixCommand` says to shorten them                                                                                                                 |
| `agent-instructions`                   | `src/modules/synchronization/modules/readme-projects/modules/agent-instructions`  | `guard-code` and the reporting workflow's `write` step; derives a `CLAUDE.md` symlink beside every project's `AGENTS.md`, because Claude Code loads `CLAUDE.md` and not `AGENTS.md`. `check` by default, `write` creates the links and never replaces a regular file; it sets `fixCommand` to its `:write` target                                                                                                                                    |
| `synchronization` (the `start` target) | `src/modules/synchronization`                                                     | a human at a terminal: `nx run integration:start` runs the eleven checks and derivations above in one process, `check` by default, or `:write`. The CLI name is internal: the conformetry template fixes it, and `conformetry-validate` requires it                                                                                                                                                                                                  |

`comment-comparison <tool>` keeps one comment per tool on a pull request, found
by its `<!-- <tool>-compare -->` line. Each tool is one entry of
`COMPARISON_TOOLS`. Its job checks out GitHub's merge of the branch into its
base, so it runs the target the entry names with `--base=HEAD^1` and
`--head=HEAD`: a stacked pull request shows only its own work, and files the job
created stay out. It refuses a `HEAD` that is no merge, and does nothing without
`PULL_REQUEST`. An empty report means nothing changed: it updates an earlier
comment to say so, and posts none otherwise. The joining target of
`compare-normalization` may not be called `normalization-compare`, or it would
compare `integration` as one of its projects. A read-only token (a fork or
Dependabot) is a warning, with the report in the log. It also removes the section
codometer once wrote into the description.

A tool with a `baseline` entry (an artifact and a folder) compares bundle sizes
with the one stored for `main`, which gives nothing else. When sizes were not
compared, because there is no baseline, it could not be fetched, or the leg's
build failed, one line under the report says so and why. With an empty report, an
earlier comment then says that nothing else the tool measures changed, above that
line, in place of the claim that nothing changes. It alone creates no comment. The build's outcome arrives as `COMPARISON_BUILD_OUTCOME`, the build
step's `outcome`; unset means nothing was built or it succeeded.

A tool's leg is one `continuous-integration` matrix entry with `comparison:
true`, whose `target` is `<tool>-comment`. `comparison-build` names a target to
run over the affected projects first; without it nothing is built. A failed
build does not fail the leg; the comment says so instead. On `main` and in the merge queue the leg passes
without building or comparing, so it can be a required check.

`setup-codebase` and `cleanup-codebase` run the services of the commands above
themselves, in a command of their own rather than a service: one more layer
would put the import's call stack over the depth limit. They read `NX_CACHE`
(and, for `setup-codebase`, `NX_SHAS`, `NX_BASE_SOURCE`, and `GITHUB_EVENT_NAME`)
to skip what the job did not ask for. The cache restores and saves, and the
artifact uploads, stay in the composite actions: they are actions, with no
command to replace them. `cleanup-codebase` packs the merge group's artifact as
a tar, because an artifact drops empty folders: a task that writes no file, as
every check does, has an empty `.nx/cache/<hash>/`, and Nx misses without it.

`run-affected` no longer drops spelling files: Nx's task-based affected
(`NX_LEGACY_AFFECTED=false`, set by `setup-codebase`) selects by each task's own
inputs, so a dictionary edit reaches only `spell-check`. What it still adds is
the conformetry config when a template changed, because `.nxignore` hides
templates from Nx.

Nx selects a target by its own inputs, never by those of its dependencies, so
asking for a group such as `lint-code` misses files only its checks read.
`run-affected` therefore reads the project graph and asks for each group's checks
instead, so a group's own `inputs` do not matter to CI, and each check must name
every file it reads. A project joins a group by declaring it: one that has a
check but none of the requested targets is excluded.

In a merge group, `run-affected` then uploads each cache entry the runs read to
the shared cache, because Nx never uploads a hit and a merge group saves no
Actions cache. A failed upload only warns. A bucket error is not visible in the
job: the local server logs it and still accepts the entry, so "Shared N" means
that server accepted N entries, not that the bucket holds them. All uploads
share a two-minute budget; past it the rest are dropped with a warning and the
process exits with Nx's code, since Nx's uploader cannot be cancelled.

Child processes run through `@codebase/processes`: `execute` captures the output,
`output: "inherit"` streams it, `output: { file }` writes it to a file, and
`ExecutionService.stderrOf` keeps the reason a command never ran in the message
a caller prints.
`src/modules/task-database` holds the service the three
task-database commands share; it reads `NX_WORKSPACE_DATA_DIRECTORY` and
`MACHINE_ID_FILES`, and opens the databases with the built-in `node:sqlite`, so
no `sqlite3` binary is needed.

Run one locally with `nx run integration:start:<command>`, setting the
variables it reads (`TARGET`, `NX_BASE`, `NX_HEAD`, and so on).

### Executors

The project also holds Nx executors, registered in `executors.json` and resolved
by Nx as `integration:<name>`: the one place this repository keeps an executor
for a third-party tool. They exist to be **batched**. Nx only batches an executor
that names a `batchImplementation`, and `nx:run-commands` has none, so a tool run
once per project pays its start-up once per project.

| Executor      | Replaces                                    | Source                      |
| ------------- | ------------------------------------------- | --------------------------- |
| `knip`        | `knip --workspace <root>`, once per project | `src/executors/knip`        |
| `oxlint`      | `oxlint <root>`, once per project           | `src/executors/oxlint`      |
| `spell-check` | `cspell '<root>/**'`, once per project      | `src/executors/spell-check` |

`oxlint` runs once over every batched project's root. It also runs the typed
rules of `typescript-eslint`, through the `oxlint-tsgolint` package, so its Nx
inputs name everything a file can get types from: its dependencies, the lockfile,
and `shared-types`, the packages whose graph edges some projects leave out. The type
checker picks each file's `tsconfig.json` by walking up, then follows the root one's
references. A linted file the root one includes itself fails as a bad reference, so a
folder no project owns has its own, as `infrastructure/` does.
`.oxlintignore` repeats what each project's own ESLint configuration ignores.

`eslint` is not here on purpose. It had an executor, which linted batched projects in
persistent workers and reused each unchanged file's result, because loading types was
slow. Once oxlint took over the typed rules, neither part paid for its 2,200 lines.
On 4 cores, linting every project with nothing cached, then three with one file changed:

| Way of running ESLint                | Every project | Three projects |
| ------------------------------------ | ------------- | -------------- |
| Workers, reusing each file's result  | 202 s         | 17 s           |
| Workers alone                        | 174 s         | 21 s           |
| `eslint .` per project, four at once | 195 s         | 17 s           |

`nx:run-commands` also caches each project as it finishes, where a batch cached
nothing until it ended. ESLint's own `--cache` is off as well: it saved `configuration`
10 s, and it misses a change in another file that a rule reads.

`knip` runs one `knip --reporter json --workspace <root> --workspace <root> …` for
every task Nx batches, reads which workspace each issue's file sits in, and fails
a task only when an issue is in its own workspace. A failed task is run again by
itself to get knip's own report, and the batch executor prints each failure under
its task id, because Nx stores a batch task's output but never prints it. Nothing
is read as a pass it did not earn: output that is not a report, or a failing exit
with no issue in any workspace asked about, fails every task. A task asked to fix
(`-c write`) is run on its own. Each task is still hashed, cached and replayed by
itself, and `--batch=false` turns batching off.

`spell-check` runs one `cspell` over every task's root, reads the file each
finding names, and charges it to every root that holds it — a nested project's
files are also under its parent's, as they are when each is run alone. A clean
exit passes every task; a failing exit with no finding under any root asked about
fails every task. A failed task is run again by itself for cspell's own report,
which the batch executor prints under the task id.

Codometer's executor lives with its Nx plugin, `@codometer/nx`, the way
coinagerie's does; `codometer-measure`, `codometer-measure-build` and
`codometer-compare` are inferred from it.

Each executor here is a service that implements `NxTool` from
`@codebase/processes`: how to build its tool's command, which projects a run's
output charges, and whether its options ask for a fix. `NxExecutorService` there
does the rest for all seven: grouping tasks by command, judging them, rerunning
a charged project alone, and printing failures. To add a tool, write its service
and two entry files, not another batch loop. Nx calls the entry files without a
NestJS container, so `createProjectExecutor` and `createBatchExecutor` construct
the services. `NxExecutorContext` declares only the fields of Nx's context it
reads, so neither project depends on `@nx/devkit`.

Steps that run before `pnpm install` cannot live here, because a command needs
the installed dependencies.
