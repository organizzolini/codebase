# 🔬 Callidescope Output

[![npm](https://img.shields.io/npm/v/@callidescope/output?logo=npm&label=npm)](https://www.npmjs.com/package/@callidescope/output)

**Renders call-graph findings into markdown, mermaid, and JSON output formats.**

This package depends only on
[`@callidescope/interface`](../callidescope-interface/README.md), which holds
the shapes it renders, and receives everything else as arguments from
[`@callidescope/cli`](../callidescope-cli/README.md), which orchestrates a run
and hands this package the findings.

```bash
npm install --save-dev @callidescope/output
```

## What This Package Owns

- **`output-markdown`** — anchored-block splicing into markdown files
- **`output-json`** — JSON file output
- **`report`** — assembles findings, as markdown or a mermaid diagram, into the reportable shape
- **`project-reports`** — picks the findings each project owns, judged against its own limits
- **`comparison-report`** — renders what two refs' call stacks differ in as markdown (`ComparisonReportService`): nothing for an empty comparison and `undefined` when a limit leaves no room, else a Callidescope heading, counts, then each project's tables and the stacks to read, deepest first, those equal but for their entry point on one line. Projects are named by folder. It also names the declared entry points not found, ambiguous or invalid. It never exceeds a `maximumCharacters`: it leaves out entry points that only changed role first, then stacks, then entry points not found, then created and deleted rows, then depth and breadth rows

## Test

```bash
nx run callidescope-output:vitest
```

## 👔 Conformetry

This project was generated from the [nestjs-service-project](../../../configuration/conformetry-templates/nestjs-service-project) conformetry template.
