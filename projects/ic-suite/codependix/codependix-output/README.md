# 🕸️ Codependix Output

[![npm](https://img.shields.io/npm/v/@codependix/output?logo=npm&label=npm)](https://www.npmjs.com/package/@codependix/output)

**Mermaid diagram rendering, Markdown anchor splicing, and JSON export for Codependix dependency graphs.**

## Comparison report

`ComparisonReportService.render` turns a `CodependixComparison` into markdown:
the counts, the new, changed and gone cycles, then one line for each Nx project,
NestJS module and file that gained or lost a dependency. Files are named within
their project, and the imports test files make are counted rather than listed.
It returns an empty string when nothing changed, and shortens to
`maximumCharacters` by leaving out each whole row that does not fit, saying how
many. Modules one project declares twice by one name are told apart by file.

## Test

```bash
nx run codependix-output:vitest
```

## 👔 Conformetry

This project was generated from the [nestjs-service-project](../../../configuration/conformetry-templates/nestjs-service-project) conformetry template.
