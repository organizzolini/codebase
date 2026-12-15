# codometer-output

Markdown badge rendering and JSON report formatting for Codometer measurements. It depends only on `@codometer/interface`, and is handed everything it renders as arguments.

## Modules

- `changes/` — Joins each project's current metrics to the baseline from `main` (`ChangesService`).
- `delivery/` — Produces every resolved output, and says which written ones are stale (`DeliveryService`).
- `documents/` — Puts a rendered report body where it was asked for (`DocumentsService`).
- `json/` — Writes the report to a JSON file (`JsonService`).
- `markdown/` — Writes generated code statistics badges into a markdown file (`MarkdownService`).
- `render/` — Renders codometer's measured changes as the body of the report (`RenderService`).
- `render-configuration/` — Renders a configuration listing as markdown or JSON (`RenderConfigurationService`).
