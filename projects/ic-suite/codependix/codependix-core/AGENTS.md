# codependix-core

Boundary rule validation, cycle detection, and the file-import, NestJS module, and Nx project graphs for Codependix. It depends on `@codependix/input`, `@codependix/interface`, and `@codependix/output`.

## Modules

- `boundaries/` — Judges a built graph against the rules declared for its level (`BoundariesService`). Its `modules/boundary-check/` judges every level's graph against its declared rules (`BoundaryCheckService`).
- `file-imports-workspace-graph/` — Builds the whole-workspace file-level import graph (`FileImportsWorkspaceGraphService`).
- `module-graph/` — Reduces an explored NestJS container into a graph and renders it (`ModuleGraphService`).
- `neighborhood/` — Builds each project's one-hop Nx dependency neighborhood (`NeighborhoodService`).
- `nestjs-modules-workspace-graph/` — Builds the whole-workspace NestJS module graph (`NestjsModulesWorkspaceGraphService`).
- `nestjs-project/` — Discovers the workspace's `framework:nestjs` projects and explores each one's container (`NestjsProjectService`).
- `python/` — Discovers the workspace's Python projects and lists each one's source files (`PythonProjectService`).
- `run/` — The whole run behind `map` and `path`: resolves, builds, renders, writes, and hands its host what to log and print (`RunService`). A refusal raised while resolving the mode or format or building the context is returned as a `rejection` (`RunRejection`, from `@codependix/interface`), never thrown; `failure` is only a fault in the tool. A refusal raised before any run starts, such as the commander `--config` parser's, stays the host's. Holds `graph-run/` (every configured graph export, one pass per graph type, and path queries) and `run-context/` (everything one run reads, resolved once).
- `typescript/` — Discovers the workspace's TypeScript projects and builds a `ts.Program` for each one (`TypescriptProjectService`).
- `workspace-graph/` — Builds the whole-repository Nx dependency graph, with every project and edge (`WorkspaceGraphService`).
