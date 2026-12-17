# codometer-output

Markdown badge rendering and JSON report formatting for Codometer measurements. It depends only on `@codometer/interface`, and is handed everything it renders as arguments.

## Modules

- `changes/` — Joins each project's current metrics to the baseline from `main` (`ChangesService`).
- `delivery/` — Produces every resolved output, and says which written ones are stale (`DeliveryService`); its `json/` submodule writes the report to a JSON file (`JsonService`) and its `markdown/` submodule writes generated code statistics badges into a markdown file (`MarkdownService`, with `markdown-badge/` and `markdown-groups/` below it).
- `documents/` — Puts a rendered report body where it was asked for (`DocumentsService`).
- `render/` — Renders codometer's measured changes as the body of the report (`RenderService`).
- `render-configuration/` — Renders a configuration listing as markdown or JSON (`RenderConfigurationService`).
