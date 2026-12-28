# codometer-nx

Nx plugin that infers codometer-measure and codometer-measure-build targets for every project with a codometer configuration. With `configurationPath` set it also infers codometer-compare, and the project holding that file gets the whole-repository one. It runs `@codometer/core` in-process, never through `@codometer/cli`.

## Modules

- `compare-task/` — Reads one `compare` run's flags, reports the change, and emits it or says why not (`CompareTaskService`).
- `measure-task/` — Turns the tasks Nx hands the `measure` executor into runs, and each run into its task's result (`MeasureTaskService`).
- `options/` — Narrows the unvalidated options object Nx hands a plugin from `nx.json` (`OptionsService`).
- `plugin/` — Everything this plugin does, behind one injectable (`PluginService`). `WorkspaceProjectService` of the private `@codebase/processes`, bundled into this package's build, finds the project holding `configurationPath`. Its `modules/targets` builds the targets (`TargetsService`). `modules/written-files` reads from each configuration, afresh since the daemon outlives edits, which files a build measurement writes and whether Nx can restore them (`WrittenFilesService`, with `TaskOutputsService` of the same package). `modules/hashed-files` asks Nx whether the target's inputs already cover the markdown (`HashedFilesService`); where they do not, it becomes an input, or a cached run would undo an edit.
- `executors/compare/` — The `compare` executor, which opens a context for `CompareTaskService` and closes it after the run.
- `executors/measure/` — The `measure` executor and its batch form, each opening a context for `MeasureTaskService` and closing it after the run, even a failed one.
