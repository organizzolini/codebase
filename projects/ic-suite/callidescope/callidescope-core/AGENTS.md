# callidescope-core

TypeScript AST graph builder and depth and breadth measurement engine for
callables and React component trees in Callidescope. It depends on
`@callidescope/interface`.

## Modules

- `callables/` — Resolves a human-typed callable address to the callable it names (`AddressService`).
- `classes/` — Resolves an interface or abstract member to the classes that implement it (`ClassesService`).
- `documentation/` — Reads what a callable's documentation comment says about it (`DocumentationService`).
- `edges/` — Finds the calls one callable makes, skipping nested bodies (`CallSitesService`).
- `entries/` — Decides which callables are the roots of a call stack (`EntriesService`).
- `graph/` — Shares generic cycle condensation and depth measurement (`GraphService`, `StronglyConnectedComponentsService`, `GraphDepthService`) across its `callables/`, `components/`, and `dom/` submodules.
- `program/` — Builds compiler hosts that share parsed source files across programs (`CompilerHostService`).
- `report-builder/` — Scopes a run's graph and measurements to one report per traced project (`ReportBuilderService`).
- `signatures/` — Reads what a callable takes and what it gives back (`SignaturesService`).
- `tags/` — Classifies JSX tags with the owning program's TypeScript checker (`TagsService`).
- `workspace/` — Decides which files a run leaves out of the graph (`FileFilterService`).
