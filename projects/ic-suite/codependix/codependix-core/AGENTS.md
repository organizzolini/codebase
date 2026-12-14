# codependix-core

Boundary rule validation, cycle detection, and the file-import, NestJS module, and Nx project graphs for Codependix. It depends on `@codependix/input` and `@codependix/interface`.

## Modules

- `boundaries/` — Judges a built graph against the rules declared for its level (`BoundariesService`).
- `boundary-check/` — Judges every level's graph against its declared rules (`BoundaryCheckService`).
- `file-imports-workspace-graph/` — Builds the whole-workspace file-level import graph (`FileImportsWorkspaceGraphService`).
- `module-graph/` — Reduces an explored NestJS container into a graph and renders it (`ModuleGraphService`).
- `neighborhood/` — Builds each project's one-hop Nx dependency neighborhood (`NeighborhoodService`).
- `nestjs-modules-workspace-graph/` — Builds the whole-workspace NestJS module graph (`NestjsModulesWorkspaceGraphService`).
- `nestjs-project/` — Discovers the workspace's `framework:nestjs` projects and explores each one's container (`NestjsProjectService`).
- `python/` — Discovers the workspace's Python projects and lists each one's source files (`PythonProjectService`).
- `run-context/` — Resolves everything one run reads, once, before any pass runs (`RunContextService`).
- `typescript/` — Discovers the workspace's TypeScript projects and builds a `ts.Program` for each one (`TypescriptProjectService`).
- `workspace-graph/` — Builds the whole-repository Nx dependency graph, with every project and edge (`WorkspaceGraphService`).
