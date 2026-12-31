# callidescope-core

TypeScript AST graph builder and depth and breadth measurement engine for
callables and React component trees in Callidescope. It depends on
`@callidescope/interface`, `@callidescope/input`, and `@callidescope/output`, and owns the whole run that `callidescope-cli` and `callidescope-nx` wrap. It bundles `@codebase/processes`, and `src/side.ts` (the `./side` export) measures one side of a comparison in a process of its own.

## Modules

- `callidescope/` — Runs a trace from each project's tsconfig to findings (`CallidescopeService`), with `report-builder/` (`ReportBuilderService`, which scopes a run's graph and measurements to one report per traced project), `address-lookup/` (`AddressLookupService`, which locates a workspace and renders `depth` and `breadth` reports), `run/` (`RunService`, which prepares a command line, renders a traced run's report and syncs its destinations, and plans a plugin's trace) `limits/` (`LimitsService`), `call-stacks/` (`CallStacksService`, which reads a measurement into named callables and paths) and `graph/` (below) beneath it. The run takes the working directory as an argument and leaves user-visible log lines to its host. A refusal of the command line, the configuration file, or a declared address comes back as a `RunRejection` (`kind` and `reasons`) instead of a throw, as does `LimitsService.list`'s `ListResult`. Still thrown: the tool's own faults, the program and project configuration errors found while tracing (`ProgramConfigurationError`, `ProjectConfiguration*Error`), and the required `--config` path the commander option parses.
  - `graph/` — Orchestrates graph assembly and measurement (`GraphService`) over its submodules: `edges/` finds the calls one callable makes (`CallSitesService`, `SymbolResolutionService`), `callable-graph/`, `callable-breadth/`, and `callable-depth/` (with `callable-paths/` and `documentation/` below it) measure callables, `component-templates/` extracts JSX templates, `react-graph/` (`ReactGraphService`, with `component-*/` and `react-tree/` below it) measures components and DOM, and `graph-depth/` and `strongly-connected-components/` share generic depth measurement and cycle condensation.
- `callables/` — Discovers every callable in the workspace and names each one (`CallablesService`, `CallableIdentityService`); its `callable-address/` submodule resolves a human-typed callable address to the callable it names (`CallableAddressService`).
- `classes/` — Resolves an interface or abstract member to the classes that implement it (`ClassesService`); its `external/` submodule decides whether a declaration lives outside the traced code (`ExternalService`).
- `comparison/` — Compares the call stacks of two measurements (`ComparisonService`, pure), with `side-measurement/` (one side, in a process of its own) and `branch-comparison/` (two refs, following moved projects and files with `ProjectMovesService` and `FileMovesService` of `@codebase/processes`) below it, and `NOTHING_CHANGED`, which hosts give to the `ComparisonDeliveryService` they import from `@codebase/processes`. It depends on `callidescope/`, never the reverse.
- `entries/` — Decides which callables are the roots of a call stack (`EntriesService`).
- `program/` — Builds compiler hosts that share parsed source files across programs (`CompilerHostService`).
- `signatures/` — Reads what a callable takes and what it gives back (`SignaturesService`).
- `workspace/` — Decides which files a run leaves out of the graph (`FileFilterService`) and finds the workspace's projects (`WorkspaceService`); its `traced-projects/` submodule decides which of them a run traces, the root included (`TracedProjectsService`).

## Test

```bash
nx run callidescope-core:vitest
```

## 👔 Conformetry

Generated from the `nestjs-service-project` template in `configuration/ic-suite/conformetry-templates/`.
