# callidescope-output

Mermaid diagram generation, Markdown reports, and JSON export for Callidescope call graphs. It depends on `@callidescope/interface` alone: it renders and writes what it is handed, and never calls into the packages that compute it.

## Modules

- `address-report/` — Renders `depth` and `breadth`'s findings for a terminal (`AddressReportService`).
- `output-json/` — Writes the traced findings to a JSON report file (`OutputJsonService`).
- `output-markdown/` — Splices a generated block into a markdown file, between two anchors (`OutputMarkdownService`).
- `project-reports/` — Picks the findings each project owns, judged against its own limits (`ProjectReportsService`).
- `report/` — Renders a run, or one project's slice of it, as markdown (`MarkdownReportService`). Its children `report/modules/mermaid-report/` (`MermaidReportService`) and `report/modules/workspace-report/` (`WorkspaceReportService`) draw the diagram and the per-project index.
- `report-findings/` — Weighs every finding a run produces, failing on the ones it gates (`ReportFindingsService`).
- `write-destinations/` — Writes a finished run to every destination it was configured with (`WriteDestinationsService`).

## Test

```bash
nx run callidescope-output:vitest
```

## 👔 Conformetry

Generated from the `nestjs-service-project` template in `configuration/ic-suite/conformetry-templates/`.
