# 🕸️ Codependix Output

[![npm](https://img.shields.io/npm/v/@codependix/output?logo=npm&label=npm)](https://www.npmjs.com/package/@codependix/output)

**Mermaid diagram rendering, Markdown anchor splicing, and JSON export for Codependix dependency graphs.**

## Comparison report

`ComparisonReportService.render` turns a `CodependixComparison` into markdown:
the counts, the new, changed and gone cycles, then the added and removed
dependencies of each graph, file imports by project. It returns an empty string
when nothing changed, and shortens to `maximumCharacters` by leaving whole rows
out.

## Test

```bash
nx run codependix-output:vitest
```

## 👔 Conformetry

This project was generated from the [nestjs-service-project](../../../configuration/conformetry-templates/nestjs-service-project) conformetry template.
