# codometer-nx

Nx plugin that infers codometer-measure and codometer-measure-build targets for every project with a codometer configuration. With `configurationPath` set it also infers codometer-compare, and the project holding that file gets the whole-repository one. It runs `@codometer/core` in-process, never through `@codometer/cli`.

## Modules

- `options/` — Narrows the unvalidated options object Nx hands a plugin from `nx.json` (`OptionsService`).
- `plugin/` — Everything this plugin does, behind one injectable (`PluginService`).
- `executors/compare/` — The `compare` executor, a thin wrapper over `ChangesService.report` and `RunService.emitChanges`.
- `executors/measure/` — The `measure` executor and its batch form, each opening a context over `RunService` and closing it after the run, even a failed one.
