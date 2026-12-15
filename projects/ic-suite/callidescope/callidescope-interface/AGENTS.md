# callidescope-interface

The contracts leaf of the callidescope package graph: the types every other package speaks, covering call graphs, stacks, frames, findings, entry points, the configuration shape and hook types a user writes, the resolved configuration and limits every renderer is handed, the `--check` and format names, and the configuration errors. Keep it to types, constants, and error classes; logic belongs in the package that owns the behavior. A type is here when a user meets it, and also when the output layer's signatures name it: the `Resolved*` configuration shapes, `RunMode`, and the call-address types, since `callidescope-output` may import only this package. The service and module beside the types are the generator's unused placeholder, with a `TODO` for their JSDoc. It depends on no other workspace package.

## Modules

- `callidescope-interface/` — `callidescope-interface.types.ts` declares the call-graph, stack, finding, configuration, and hook contracts, `resolved-configuration.types.ts` declares the resolved configuration, project limits, and `RunMode`, `callidescope-interface.constants.ts` holds `CHECK_NAMES`, `CALLIDESCOPE_OUTPUT_FORMATS`, `DEFAULT_JSON_INDENTATION`, and the configuration error classes, and `src/index.ts` re-exports them.
