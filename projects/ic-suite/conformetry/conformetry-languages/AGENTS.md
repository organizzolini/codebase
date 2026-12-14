# conformetry-languages

Multi-language file comparison and syntax validators for Conformetry. It depends on `@conformetry/configuration`, `@conformetry/core`.

## Modules

- `differences/` — Builds and narrows structured conformance differences (`DifferencesService`).
- `files/` — Provides file and directory existence checking (`FilesModule`).
- `languages/` — Answers which Languages a run needs, and applies the Fallback (`LanguagesService`). Its submodules are the Languages: `json/` (with `json-comparison/`, the structural JSON walk, `JsonComparisonService`), `jupyter/` (with `jupyter-notebook/`, which reads the `.ipynb` format into something comparable, `JupyterNotebookService`), `markdown/` (with `markdown-nodes/`, which decides whether two markdown nodes are the same node, `MarkdownNodesService`, and `markdown-tree/`), `python/` (with `python-bridge/`, which runs the Python conformance checks through the interpreter, `PythonBridgeService`), `text/` and `typescript/` (with `typescript-comments/`, which checks that a file carries the comments its template requires, in order, `TypescriptCommentsService`, and `typescript-tree/` over `typescript-nodes/`). `jupyter/` calls both through the published `JsonModule` and `PythonModule`.
- `scoring/` — Turns weights into conformance scores (`ScoringService`).
