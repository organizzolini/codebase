# callidescope-core

TypeScript AST graph builder and depth and breadth measurement engine for
callables and React component trees in Callidescope. It depends on
`@callidescope/interface`, `@callidescope/input`, and `@callidescope/output`, and owns the whole run that `callidescope-cli` and `callidescope-nx` wrap.

## Modules

- `callidescope/` — Runs a trace from each project's tsconfig to findings (`CallidescopeService`), with `report-builder/` (`ReportBuilderService`, which scopes a run's graph and measurements to one report per traced project), `address-lookup/` (`AddressLookupService`, which locates a workspace and renders `depth` and `breadth` reports), `run/` (`RunService`, which prepares a command line, renders a traced run's report and syncs its destinations, and plans a plugin's trace) and `limits/` (`LimitsService`) beneath it. The run takes the working directory as an argument and leaves user-visible log lines to its host. A refusal of the command line, the configuration file, or a declared address comes back as a `RunRejection` (`kind` and `reasons`) instead of a throw, as does `LimitsService.list`'s `ListResult`. Still thrown: the tool's own faults, the program and project configuration errors found while tracing (`ProgramConfigurationError`, `ProjectConfiguration*Error`), and the required `--config` path the commander option parses.
- `callables/` — Resolves a human-typed callable address to the callable it names (`AddressService`).
- `classes/` — Resolves an interface or abstract member to the classes that implement it (`ClassesService`).
- `documentation/` — Reads what a callable's documentation comment says about it (`DocumentationService`).
- `edges/` — Finds the calls one callable makes, skipping nested bodies (`CallSitesService`).
- `entries/` — Decides which callables are the roots of a call stack (`EntriesService`).
- `graph/` — Shares generic cycle condensation and depth measurement (`GraphService`, `StronglyConnectedComponentsService`, `GraphDepthService`) across its `callables/`, `components/`, and `dom/` submodules.
- `program/` — Builds compiler hosts that share parsed source files across programs (`CompilerHostService`).
- `signatures/` — Reads what a callable takes and what it gives back (`SignaturesService`).
- `tags/` — Classifies JSX tags with the owning program's TypeScript checker (`TagsService`).
- `workspace/` — Decides which files a run leaves out of the graph (`FileFilterService`).
