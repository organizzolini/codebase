# coinagerie-nx

Nx plugin that infers `coinagerie-measure` and `coinagerie-compare` for every project with a coinagerie configuration. It depends on `@coinagerie/core`, `-input`, `-interface` and `-output`, never on the CLI.

## Modules

- `compare-task/` — One run of the `compare` executor (`CompareTaskService`); its `modules/affected-projects` lists what a workspace comparison covers (`AffectedProjectsService`).
- `measure-task/` — Turns the tasks Nx hands the `measure` executor into runs, and each run's verdicts into task results (`MeasureTaskService`).
- `options/` — Narrows the unvalidated options object Nx hands a plugin from `nx.json` (`OptionsService`).
- `plugin/` — Target inference behind one injectable (`PluginService`), its targets built by `modules/targets` (`TargetsService`), which leaves a measure uncached when `TaskOutputsService` of the private `@codebase/processes`, bundled into this package's build, finds that git or Nx ignores its glossary.

## Test

```bash
nx run coinagerie-nx:vitest
```

## 👔 Conformetry

Generated from the `nestjs-service-project` template in `configuration/ic-suite/conformetry-templates/`.
