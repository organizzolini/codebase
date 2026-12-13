# codependix-file-imports

TypeScript and JavaScript file-level import graph extraction and circularity detection for Codependix. It depends on nothing else in the toolchain.

## Modules

- `file-imports-workspace-graph/` — Builds the whole-workspace file-level import graph, combining every TypeScript and Python project's import graph into one (`FileImportsWorkspaceGraphService`).
- `python/` — The Python facade (`PythonService`); its `python-project/` submodule discovers the workspace's Python projects and lists each one's source files (`PythonProjectService`), and its `python-import-graph/` submodule builds each one's import graph (`PythonImportGraphService`, with `python-import-parser/` below it).
- `typescript/` — The TypeScript facade (`TypescriptService`); its `typescript-project/` submodule discovers the workspace's TypeScript projects and builds a `ts.Program` for each one (`TypescriptProjectService`), and its `typescript-import-graph/` submodule builds each one's import graph (`TypescriptImportGraphService`).
