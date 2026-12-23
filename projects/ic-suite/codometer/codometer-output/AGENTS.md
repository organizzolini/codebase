# codometer-output

Markdown badge rendering and JSON report formatting for Codometer measurements. It depends only on `@codometer/interface`, and is handed everything it renders as arguments.

## Modules

- `comparison/` — Joins two reports of one project, its current metrics to the baseline from `main` (`ComparisonService`).
- `delivery/` — Produces every resolved output, and says which written ones are stale (`DeliveryService`); its `json/` submodule writes the report to a JSON file (`JsonService`) and its `markdown/` submodule writes generated code statistics badges into a markdown file (`MarkdownService`, with `markdown-badge/` and `markdown-groups/` below it).
- `documents/` — Puts a rendered report body where it was asked for (`DocumentsService`).
- `render/` — Renders codometer's measured changes as the body of the report (`RenderService`); `renderChanges` renders what a branch changed, with `change-problems/` (`ChangeProblemsService`), `change-table/` (`ChangeTableService`), `metric-tables/` (`MetricTablesService`: metric tables and bundle sizes) and `section-fit/` (`SectionFitService`: fits the section within a character limit) below it.
- `render-format/` — Formats and groups what a report shows (`RenderFormatService`), imported by every module that renders.
- `render-configuration/` — Renders a configuration listing as markdown or JSON (`RenderConfigurationService`).
- `reports/` — Finds, reads and validates the reports on disk (`ReportsService`).
