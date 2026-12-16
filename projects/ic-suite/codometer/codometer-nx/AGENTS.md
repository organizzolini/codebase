# codometer-nx

Nx plugin that infers a codometer-limit and a codometer-weigh target for every project with a codometer configuration. It runs `@codometer/core` in-process, never through `@codometer/cli`.

## Modules

- `options/` — Narrows the unvalidated options object Nx hands a plugin from `nx.json` (`OptionsService`).
- `plugin/` — Everything this plugin does, behind one injectable (`PluginService`).
- `executors/measure/` — The `measure` executor and its batch form, each opening a context over `RunService` and closing it after the run, even a failed one.
