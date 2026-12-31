# codometer-nx

Nx plugin that infers codometer-measure and codometer-measure-build targets for every project with a codometer configuration. With `configurationPath` set it also infers codometer-compare, and the project holding that file gets the whole-repository one. It runs `@codometer/core` in-process, never through `@codometer/cli`.

## Modules

- `compare-task/` — Reads one `compare` run's flags, reports the change, and emits it or says why not (`CompareTaskService`).
- `measure-task/` — Turns the tasks Nx hands the `measure` executor into runs, and each run into its task's result (`MeasureTaskService`).
- `options/` — Narrows the unvalidated options object Nx hands a plugin from `nx.json` (`OptionsService`).
- `plugin/` — Everything this plugin does, behind one injectable (`PluginService`). `WorkspaceProjectService` of the private `@codebase/processes`, bundled into this package's build, finds the project holding `configurationPath`. Its `modules/targets` builds the targets (`TargetsService`). `modules/measurement-files` reads from each configuration, afresh since the daemon outlives edits, which files its measurements read and write, and whether Nx can see and restore them (`MeasurementFilesService`, with `TaskOutputsService` of the same package). `modules/hashed-files` asks Nx which of those the target's inputs leave out (`HashedFilesService`); each becomes an input, or a cached run would miss a change to it. `modules/compared-projects` finds the projects the change report's marker matches (`ComparedProjectsService`), since comparing any other can only fail.
- `weighed-files/` — Says what a configuration weighs beside its source, and refuses a run that weighs what no task before it wrote (`WeighedFilesService`), which the measure executor and target inference share.
- `executors/compare/` — The `compare` executor, which opens a context for `CompareTaskService` and closes it after the run.
- `executors/measure/` — The `measure` executor and its batch form, each opening a context for `MeasureTaskService` and closing it after the run, even a failed one.

## Test

```bash
nx run codometer-nx:vitest
```

## 👔 Conformetry

Generated from the `nestjs-service-project` template in `configuration/ic-suite/conformetry-templates/`.
