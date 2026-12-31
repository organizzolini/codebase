# codependix-output

Mermaid diagram rendering, Markdown anchor splicing, and JSON export for Codependix dependency graphs. It depends only on `@codependix/interface`.

## Modules

- `anchors/` — Reads and rewrites codependix's named anchor blocks in a Markdown file (`AnchorsService`).
- `boundary-report/` — Renders boundary findings for the log, the Markdown report, and the JSON report (`BoundaryReportService`, `BoundaryOutcomeReportService`).
- `combined-output/` — Prints and writes the combined output of a run: every active graph type's whole-workspace data, plus any boundary findings (`CombinedOutputService`).
- `delivery/` — Delivers a resolved graph export to whichever destinations it names (`DeliveryService`).
- `mermaid/` — Renders graphs as Mermaid diagrams (`MermaidService`).
- `path-report/` — Renders the connecting paths a query found (`PathReportService`).
- `reporting/` — Logs what `MeasureCommand`'s passes found, and decides whether each pass should fail the run (`ReportingService`). Its `modules/comparison-report/` renders what two refs' dependencies differ in (`ComparisonReportService`), a section for each project, and its `modules/comparison-layout/` nests long lines, folds long lists and fits a character limit (`ComparisonLayoutService`).

## Test

```bash
nx run codependix-output:vitest
```

## 👔 Conformetry

Generated from the `nestjs-service-project` template in `configuration/ic-suite/conformetry-templates/`.
