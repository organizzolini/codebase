# codependix-input

Configuration reader, glob resolution, and boundary constraint definitions for Codependix. It depends on `@codependix/interface`.

## Modules

- `configuration/` — Resolves a run's configuration (`ConfigurationService`) through its submodules `modules/configuration-loader/` (reads and parses configuration files from disk, `ConfigurationLoaderService`) and `modules/flag-resolution/` (turns command-line flags into a run mode, `FlagResolutionService`).
- `input/` — Parses CLI option values and asks for the ones a command still needs (`InputService`).
- `override-resolution/` — Applies strict, per-field CLI overrides to a resolved configuration (`OverrideResolutionService`).
- `project-files/` — Lists a project's files and joins the imports between them into a graph, whatever their language (`ProjectFilesService`). Only the project at the workspace root (`.`) has `nestedRoots`, the folders of every other project: their files are never its own.
- `python/` — Discovers the workspace's Python projects and lists each one's source files (`PythonProjectService`).
- `typescript/` — Discovers the workspace's TypeScript projects and builds a `ts.Program` for each one (`TypescriptProjectService`).
