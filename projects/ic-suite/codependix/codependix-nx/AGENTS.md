# codependix-nx

**Type**: Nx plugin — two inferred targets and their executors, built on a
NestJS application context

**Purpose**: Infers `codependix-measure` and `codependix-compare` onto every
project but the workspace root, whichever of `project.json` and `package.json`
declares it, and onto the project holding the
workspace configuration when one does. `nx affected -t
codependix-measure` checks codependix boundaries per project and fails the task
named after the project whose boundary broke.

The measure executor runs `@codependix/core`'s `RunService.measureWorkspace` **in the Nx
process**, over a NestJS application context it opens for the run and closes
in `finally`, a failed run included. Nothing spawns: findings come back as a
`MeasureRun` value, judged by `GateService`. The run imports each NestJS project's
TypeScript, and constructor injection there needs decorator metadata, which
Nx's own transpiler hook no longer provides once the plugin is loaded. So
`openRunContext` (`plugin-context.utilities.ts`) registers the
`@swc-node/register` hooks (`gate-transpiler.utilities.ts`). The ESM loader
(`module.register`) is registered once per process, flagged on `globalThis`, and
cannot be undone: it stays for the rest of that Nx process, also applies to
other `.ts` imports in it, and Node prints one DEP0205 warning per process. The
CommonJS hook is reference-counted, so overlapping contexts share one
registration and the last to close unregisters it. `tsx` and esbuild
silently break the metadata.

The run builds over the project's Nx dependency closure and fails
only on a finding charged to the project; this plugin adds selection and
caching, not judgment. It deliberately ships **no CLI of its own**, and it
depends on `@codependix/core`, `-input`, `-interface` and `-output`, never on
`@codependix/cli` — the `codependix-nx-layer` rule in
`configuration/ic-suite/codependix.config.ts` holds it to that.

The measure executor is also a **batch executor**: `executors.json` names a
`batchImplementation` and sets `preferBatch`, so `nx affected -t codependix-measure`
hands Nx's whole batch to `BatchService` in one process, with one context for
the batch, closed once even when a project fails. Configuration groups run
sequentially in that one context. `planRuns` groups the tasks
that judge only their own project by configuration and dependencies, so each
group is one `measureWorkspace` run; a task judging other projects or tags runs on
its own, as every `write` task does. A task fails only when a finding is charged to its own project — one
charged to another project of the batch is that project's, and one in a
dependency is a note. Nx never prints a batch task's output, so the batch
executor prints each failure under its task id. A run that failed or made no
boundary pass fails every task it judged. A `write` is judged by its exports.
`--batch=false` turns batching off. Each task is still hashed, cached and
replayed on its own.

The compare executor is a thin wrapper over `CompareTaskService`, which calls
what `codependix compare` does: `BranchComparisonService`, `ComparisonReportService` and
`ComparisonDeliveryService` of `@codebase/processes`. Without `projectDirectory`, the workspace
project's case, `AffectedProjectsService` lists what to cover: **affected**
projects, since a dependent's NestJS graph can move when a dependency's file
does, plus the folders a `project.json` or `package.json` was deleted from. `@codebase/processes`
is bundled into the published build.

## Modules

- **Framework**: NestJS application context (`NestFactory.createApplicationContext`),
  cached on `globalThis` for plugin inference, and opened afresh for each executor run
- **Nx**: `@nx/devkit` — `createNodes`, two executors, and
  Nx's `logger` for warnings
- **Transpiler**: `@swc-node/register`, ESM loader once per process, CommonJS hook per run
- **Language**: Strict TypeScript

This plugin departs from the other NestJS packages in one way: it has no environment schema, no bootstrap file, and no logger module. Nx calls plugins from bare module-level functions, which bootstrap the context and hand back a service.

```text
src/index.ts — createNodes → PluginService.inferTargets
  ├─ TargetsService.buildTargets                 ← each project's two targets
  ├─ ToolInputsService.resolveToolInputs         ← the run's cache inputs
  └─ TsconfigInputsService.resolveTsconfigInputs ← the hooks' tsconfig chain

src/executors/measure/executor.ts → RunService.measureWorkspace → GateService.judgeRun

src/executors/compare/executor.ts → CompareTaskService.runExecutor

src/executors/measure/batch-executor.ts → BatchService.planRuns
  └─ RunService.measureWorkspace once per planned run → BatchService.settleRun
```

```text
src/
  index.ts                          # Plugin entry: createNodes, public exports
  codependix-nx.module.ts  # Root module
  executors/compare/
    executor.ts                     # Nx executor → CompareTaskService
    schema.json
  executors/measure/
    batch-executor.ts               # Nx batch executor → BatchService.planRuns, settleRun
    executor.ts                     # Nx executor → RunService.measureWorkspace, GateService.judgeRun
    schema.json                     # Executor options; shipped as-is in the tarball
  modules/
    compare-task/                   # CompareTaskService: one compare run
      modules/affected-projects/    # AffectedProjectsService: the workspace comparison's projects
    batch/                          # BatchService: judges many gate tasks from a few runs
    gate/                           # GateService: run options, selection, verdict; the swc hooks
    plugin/                         # PluginService: options and inference
      plugin-context.utilities.ts   # Caches the plugin context; opens a run context
      modules/
        targets/                    # TargetsService: the inferred targets
        tool-inputs/                # ToolInputsService: the run's inputs
        tsconfig-inputs/            # TsconfigInputsService: the root tsconfig's extends chain
testing/                            # Shared test setup
```

`executors.json` names each executor by package specifier
(`@codependix/nx/src/executors/<name>/*`), which Nx resolves through this
package's exports — the TypeScript sources here, `dist/` in an installed copy.
The schema is named by path and listed in `files`, so the tarball ships it.

## Caching rules

- **Tool inputs** (`resolveToolInputs`): inside this workspace, a
  `package.json` and `src/**/!(*.test.*|*.spec.*)` glob per package in
  `@codependix/core`'s `workspace:` closure. Each package is located
  through its entry and the manifest that names it; one that cannot be
  located is named in an Nx `logger.warn` and skipped. An installed
  core yields one `externalDependencies` input instead. Never throws.
- **Tsconfig inputs** (`resolveTsconfigInputs`): `@swc-node/register` reads
  its options from `tsconfig.json` in the gate's working directory (the
  workspace root) and every base it `extends`, never from a package's own
  tsconfig. Each workspace file in that chain is a `{workspaceRoot}` input,
  missing or unparsable ones included; a base under `node_modules`, named by
  package or by path, is an `externalDependencies` entry only when the root
  `package.json` declares its package from a registry, since Nx fails a task naming an
  external dependency outside its graph.
  Resolved apart from the tool inputs, so either failing keeps the other.
  What it cannot name, it warns about. Never throws.
- **Test exclusion lives inside the positive glob.** Nx's affected
  computation reads only positive `{workspaceRoot}` inputs and ignores a
  `!`-prefixed one, so a negated input would not stop a test-only edit from
  selecting every gate.
- **Selection runs are never cached.** `GateService.prepareRun` throws when a cached
  target's effective `projects` or `tags` select any project but its own; such
  a target must set `cache: false`.

Fixtures live under this package's gitignored `tmp/`, never `os.tmpdir()`:
the swc hooks resolve their helpers from the importing file's directory, so a
fixture outside the workspace passes on macOS and fails on Linux. The tool
input tests write a fixture closure with real `node_modules` links rather than
reading this repository's, whose size changes with every new dependency.

A consumer rehearsal needs a directory **outside** this repository: Node
resolves bare specifiers by climbing parent directories, so a consumer under
`tmp/` silently borrows this workspace's `node_modules`.

- [src/index.ts](src/index.ts): Plugin entry Nx loads
- [src/modules/gate/gate.service.ts](src/modules/gate/gate.service.ts): The run's options and verdict
- [src/modules/batch/batch.service.ts](src/modules/batch/batch.service.ts): The batched gate run
- [src/modules/plugin/modules/tool-inputs/tool-inputs.service.ts](src/modules/plugin/modules/tool-inputs/tool-inputs.service.ts): Tool inputs
- [src/modules/plugin/modules/tsconfig-inputs/tsconfig-inputs.service.ts](src/modules/plugin/modules/tsconfig-inputs/tsconfig-inputs.service.ts): Tsconfig inputs
- [src/modules/gate/gate-transpiler.utilities.ts](src/modules/gate/gate-transpiler.utilities.ts): The swc hooks for a run
- [executors.json](executors.json): Executor and schema
- [project.json](project.json): Nx targets
