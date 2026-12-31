# callidescope-nx

An Nx plugin. It infers `callidescope-measure`, `callidescope-compare`,
`callidescope-depth`, and `callidescope-breadth` targets onto every Nx project
holding a tsconfig at `projectTsconfigPath`, each backed by an executor that runs
callidescope. A project the workspace configuration **excludes** gets only the
two lookups: its own code is never traced. A root above other projects gets
targets only with a callidescope configuration of its own, which
`TracedProjectsService` of `@callidescope/core` decides for every host. `measure` traces a project **and its
Nx dependencies**, and **judges** only the projects it was scoped to, so a
dependency's breach fails the dependency's own task. Its `check` is the one a
pipeline reads an exit code from, and it fails a project none of whose own files
were read; its `write` prints the same finding and passes on it. `compare`
compares a project alone.

The project holding the workspace configuration, when one does (a `project.json`
or a `package.json` Nx takes for a project), stands for the workspace: its
`measure:write` writes every report, and its `compare` covers every affected
project in one run. No aggregator may depend on a `measure` target, since it
would forward `write` to it.

This is the only package in the callidescope toolchain that depends on `@nx/devkit`:
`@callidescope/cli` and `@callidescope/core` are deliberately Nx-free and take
plain `--directories`. This plugin runs the trace in-process over `@callidescope/core`, never importing `@callidescope/cli`, and writes the same `Tracing a workspace` and `Finished an analysis` log lines the command does. `ComparisonDeliveryService` of the private `@codebase/processes`, bundled into the build, checks a comparison's report destination and writes or prints it.

It deliberately ships **no CLI of its own**. Selecting projects is the task
runner's job — `nx affected`, `nx run-many --projects=tag:…` — so a second
binary would only duplicate it with flags that drift.

## Modules

- `address/` — Answers `depth` and `breadth` about the callables it is named, inside a resolved selection of Nx projects (`AddressService`). `runExecutor` is the whole of its two executors.
- `compare-task/` — One `compare` run: selects the project or every affected one, and delivers the comparison (`CompareTaskService`). `modules/affected-projects/` lists the projects Nx calls affected, and those git says were deleted (`AffectedProjectsService`).
- `measure-task/` — Reads which projects a `measure` task names, and writes its reports (`MeasureTaskService`).
- `options/` — Narrows the untyped options object Nx hands a plugin (`OptionsService`).
- `plugin/` — Everything this plugin does, behind one injectable: inference and the check (`PluginService`), over `@callidescope/core`'s `RunService` for the configuration a run reads and the report it renders.
- `projects/` — Resolves Nx project names to the directories a callidescope run traces (`ProjectsService`). It takes the Nx graph as an argument everywhere but `readProjectGraph`, so every resolution rule is testable without a workspace.
- `scope/` — Decides which projects one executor invocation covers, and refuses a name or tag the workspace lacks (`ScopeService`).

`plugin/` nests the modules under it, in `plugin/modules/`:

- `inferred-projects/` — Decides which projects get targets, and what each may be asked of (`InferredProjectsService`).
- `publish/` — Traces and writes report files (`PublishService`).
- `report-outputs/` — Names the files each project's configuration writes, which are a `measure` target's outputs (`ReportOutputsService`).
- `verdict/` — Decides whether a traced result passes, for every target that reads one (`VerdictService`).

`src/index.ts` is the plugin entry Nx loads. `src/plugin-context.utilities.ts` resolves the services for it and for the executors, which is why it sits beside it rather than inside `plugin/`.

## Test

```bash
nx run callidescope-nx:vitest
```

## 👔 Conformetry

Generated from the `nestjs-service-project` template in `configuration/ic-suite/conformetry-templates/`.
