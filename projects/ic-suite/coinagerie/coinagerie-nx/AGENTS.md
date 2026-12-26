# coinagerie-nx

Nx plugin that infers a coinagerie check target for every project with a coinagerie configuration. It depends on `@coinagerie/input`.

## Modules

- `check/` — Turns the tasks Nx hands the `check` executor into runs, and each run's verdicts into task results (`CheckService`).
- `options/` — Narrows the unvalidated options object Nx hands a plugin from `nx.json` (`OptionsService`).
- `plugin/` — Everything this plugin does, behind one injectable (`PluginService`).
