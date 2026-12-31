# codometer-output

Markdown badge rendering and JSON report formatting for Codometer measurements. It depends only on `@codometer/interface`, and is handed everything it renders as arguments.

## Modules

- `delivery/` — Produces every resolved output, and says which written ones are stale (`DeliveryService`); its `json/` submodule writes the report to a JSON file (`JsonService`) and its `markdown/` submodule writes generated code statistics badges into a markdown file (`MarkdownService`, with `markdown-badge/` and `markdown-groups/` below it).
- `documents/` — Puts a rendered report body where it was asked for (`DocumentsService`).
- `render/` — Renders what a branch changed as the body of the report (`RenderService.renderChanges`), with `change-problems/` (`ChangeProblemsService`), `change-table/` (`ChangeTableService`), `metric-tables/` (`MetricTablesService`: metric tables and bundle sizes, over its `comparison/`, where `ComparisonService` joins two reports of one project) and `section-fit/` (`SectionFitService`: fits the section within a character limit) below it.
- `render-format/` — Formats and groups what a report shows (`RenderFormatService`), imported by every module that renders.
- `render-configuration/` — Renders a configuration listing as markdown or JSON (`RenderConfigurationService`).
- `reports/` — Reads and validates the reports on disk (`ReportsService`).

## Test

```bash
nx run codometer-output:vitest
```

## 👔 Conformetry

Generated from the `nestjs-service-project` template in `configuration/ic-suite/conformetry-templates/`.
