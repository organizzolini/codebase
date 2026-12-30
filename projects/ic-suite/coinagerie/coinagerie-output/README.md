# @coinagerie/output

[![npm](https://img.shields.io/npm/v/@coinagerie/output?logo=npm&label=npm)](https://www.npmjs.com/package/@coinagerie/output)

Renders and parses the markdown and JSON glossaries coinagerie writes, and compares them with the vocabulary of the codebase to name the words that are missing or stale.

```bash
npm install @coinagerie/output
```

## Comparison report

`ComparisonReportService.render` writes a `CoinagerieComparison` as markdown:
the counts, then the words that moved, were redefined, were created and were
deleted. A new word with no definition stands first, marked undefined, since
someone has to write it. A definition keeps its code spans; the rest of its
markup is escaped. An empty comparison renders as nothing.

## Test

```bash
nx run coinagerie-output:vitest
```

## 👔 Conformetry

This project was generated from the [nestjs-service-project](../../configuration/conformetry-templates/nestjs-service-project) conformetry template.
