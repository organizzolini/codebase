# 🕸️ Codependix Output

[![npm](https://img.shields.io/npm/v/@codependix/output?logo=npm&label=npm)](https://www.npmjs.com/package/@codependix/output)

**Mermaid diagram rendering, Markdown anchor splicing, and JSON export for Codependix dependency graphs.**

## Comparison report

`ComparisonReportService.render` turns a `CodependixComparison` into markdown:
the counts, the new, changed and gone cycles, the Nx project dependencies, then
a section for each project with its NestJS modules and its files that gained or
lost a dependency. Files are named within their project, and the imports test
files make are counted rather than listed: last in the project's section, or in
one closing line for projects where nothing else changed. A line past 300
characters becomes a nested list, and a list past ten lines is folded.

It returns an empty string when nothing changed, and shortens to
`maximumCharacters` by leaving out each whole row that does not fit, saying how
many. Modules one project declares twice by one name are told apart by file.

## Test

```bash
nx run codependix-output:vitest
```

## 👔 Conformetry

This project was generated from the [nestjs-service-project](../../../configuration/conformetry-templates/nestjs-service-project) conformetry template.
