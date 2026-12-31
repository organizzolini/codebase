# codependix-interface

The contracts leaf of the codependix package graph: the configuration and boundary-rule shapes a user writes, the types for a run's mode and outcome and for stale exports and anchor checks, the `--check` names, and the configuration errors. Keep it to types, constants, and error classes; logic belongs in the package that owns the behavior. A type is here when a user meets it. The service and module beside the types carry no behavior; the conformetry template requires them. It depends on no other workspace package.

## Modules

- `codependix-interface/` — `codependix-interface.types.ts` declares `CodependixConfiguration`, the boundary rule types, `MeasureCommandOptions`, `RunMode`, `GraphRunOutcome`, `StaleExport`, `AnchorCheckResult`, and the per-project run results, and `codependix-interface.constants.ts` holds `CODEPENDIX_GRAPH_TYPES`, `CODEPENDIX_EXPORT_TARGETS`, `CHECK_NAMES`, and the configuration error classes.

## Test

```bash
nx run codependix-interface:vitest
```

## 👔 Conformetry

Generated from the `nestjs-service-project` template in `configuration/ic-suite/conformetry-templates/`.
