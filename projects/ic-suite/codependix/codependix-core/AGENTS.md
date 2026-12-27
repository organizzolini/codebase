# codependix-core

Boundary rule validation, cycle detection, and the file-import, NestJS module, and Nx project graphs for Codependix. It depends on `@codependix/input`, `@codependix/interface`, and `@codependix/output`.

## Modules

- `boundaries/` — Judges a built graph against the rules declared for its level (`BoundariesService`). Its `modules/boundary-check/` judges every level's graph against its declared rules (`BoundaryCheckService`).
- `module-graph/` — Reduces an explored NestJS container into a graph and renders it (`ModuleGraphService`).
- `neighborhood/` — Builds each project's one-hop Nx dependency neighborhood (`NeighborhoodService`).
- `nestjs-project/` — Discovers the workspace's `framework:nestjs` projects and explores each one's container (`NestjsProjectService`).
- `project-files/` — Lists a project's files and joins the imports between them into a graph, whatever their language (`ProjectFilesService`). A project's `nestedRoots` are the projects beneath its folder, as every other is beneath one at the workspace root (`.`): their files are never its own.
- `python/` — Discovers the workspace's Python projects and lists each one's source files (`PythonProjectService`).
- `run/` — The whole run behind `measure` and `path`: resolves, builds, renders, writes, and hands its host what to log and print (`RunService`). A refusal raised while resolving the mode or format or building the context is returned as a `rejection` (`RunRejection`, from `@codependix/interface`), never thrown; `failure` is only a fault in the tool. A refusal raised before any run starts, such as the commander `--config` parser's, stays the host's. Holds `measurement/` (the one place graphs are built, each when first read and once per run, for every reader below, `MeasurementService`; its `file-imports-workspace-graph/` and `nestjs-modules-workspace-graph/` join the projects' graphs into one, and its `workspace-graph/` builds the Nx dependency graph of the whole workspace, `WorkspaceGraphService`), `comparison/` (measures two refs and compares their dependencies and cycles, `BranchComparisonService`; `src/side.ts` is each side's process, started with its own `NX_` variables, since `@nx/devkit` fixes its workspace root when first loaded), `graph-run/` (every configured graph export, one pass per graph type, and path queries), and `run-context/` (the workspace, its projects and which are selected, resolved once).
- `typescript/` — Discovers the workspace's TypeScript projects and builds a `ts.Program` for each one (`TypescriptProjectService`).
