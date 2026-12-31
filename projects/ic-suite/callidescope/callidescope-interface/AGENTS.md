# callidescope-interface

The contracts leaf of the callidescope package graph: the types every other package speaks, covering call graphs, stacks, frames, findings, the configuration shape and hook types a user writes, the `--check` and format names, and the configuration errors. Keep it to types, constants, and error classes; logic belongs in the package that owns the behavior. A type is here when a user meets it. The resolved settings (`Resolved*`, `ProjectLimits`, `RunMode`) live in `callidescope-input`. The service and module beside the types carry no behavior; the conformetry template requires them. It depends on no other workspace package.

## Modules

- `callidescope-interface/` — `callidescope-interface.types.ts` declares the call-graph, stack, finding, configuration, and hook contracts, `callidescope-interface.constants.ts` holds `CHECK_NAMES`, `CALLIDESCOPE_OUTPUT_FORMATS`, `DEFAULT_JSON_INDENTATION`, and the configuration error classes, and `src/index.ts` re-exports them.

## Test

```bash
nx run callidescope-interface:vitest
```

## 👔 Conformetry

Generated from the `nestjs-service-project` template in `configuration/ic-suite/conformetry-templates/`.
