# codependix-input

Configuration reader, glob resolution, and boundary constraint definitions for Codependix. It depends on `@codependix/interface`.

## Modules

- `configuration/` — Resolves a run's configuration (`ConfigurationService`) through its submodules `modules/configuration-loader/` (reads and parses configuration files from disk, `ConfigurationLoaderService`) and `modules/flag-resolution/` (turns command-line flags into a run mode, `FlagResolutionService`).
- `input/` — Parses CLI option values and asks for the ones a command still needs (`InputService`).
- `nestjs-source/` — Tells which projects are NestJS ones and which files declare their modules, importing none of them (`NestjsSourceService`).
- `override-resolution/` — Applies strict, per-field CLI overrides to a resolved configuration (`OverrideResolutionService`).
- `project-files/` — Lists a project's files and joins the imports between them into a graph, whatever their language (`ProjectFilesService`). Only the project at the workspace root (`.`) has `nestedRoots`, the folders of every other project: their files are never its own.
- `python/` — Discovers the workspace's Python projects, by tag or by what they contain, and lists each one's source files (`PythonProjectService`).
- `typescript/` — Discovers the workspace's TypeScript projects and builds a `ts.Program` for each one (`TypescriptProjectService`).

## Test

```bash
nx run codependix-input:vitest
```

## 👔 Conformetry

Generated from the `nestjs-service-project` template in `configuration/ic-suite/conformetry-templates/`.
