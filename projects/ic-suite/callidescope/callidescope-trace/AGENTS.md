# callidescope-trace

TypeScript AST graph builder and depth and breadth measurement engine for
callables and React component trees in Callidescope. It depends on
`@callidescope/configuration`, `@callidescope/core`.

## Modules

- `callables/` — Discovers every callable in the workspace and names each one (`CallablesService`, `CallableIdentityService`); its `address/` submodule resolves a human-typed callable address to the callable it names (`AddressService`).
- `classes/` — Resolves an interface or abstract member to the classes that implement it (`ClassesService`); its `external/` submodule decides whether a declaration lives outside the traced code (`ExternalService`).
- `entries/` — Decides which callables are the roots of a call stack (`EntriesService`).
- `graph/` — Orchestrates graph assembly and measurement (`GraphService`) over its submodules: `edges/` finds the calls one callable makes (`CallSitesService`, `SymbolResolutionService`), `callable-graph/`, `callable-breadth/`, `callable-depth/` (with `callable-paths/` and `documentation/` below it), `component-*/`, and `dom-*/` measure callables, components, and DOM, and `graph-depth/` and `strongly-connected-components/` share generic depth measurement and cycle condensation.
- `program/` — Builds compiler hosts that share parsed source files across programs (`CompilerHostService`).
- `signatures/` — Reads what a callable takes and what it gives back (`SignaturesService`).
- `workspace/` — Decides which files a run leaves out of the graph (`FileFilterService`).
