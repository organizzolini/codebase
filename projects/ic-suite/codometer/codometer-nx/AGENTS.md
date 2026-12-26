# codometer-nx

Nx plugin that infers a codometer-limit and a codometer-weigh target for every project with a codometer configuration. It runs `@codometer/core` in-process, never through `@codometer/cli`.

## Modules

- `measure-task/` — Turns the tasks Nx hands the `measure` executor into runs, and each run into its task's result (`MeasureTaskService`).
- `options/` — Narrows the unvalidated options object Nx hands a plugin from `nx.json` (`OptionsService`).
- `plugin/` — Everything this plugin does, behind one injectable (`PluginService`).
- `executors/measure/` — The `measure` executor and its batch form, each opening a context for `MeasureTaskService` and closing it after the run, even a failed one.
