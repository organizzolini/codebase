# 🔬 Callidescope Core

[![npm](https://img.shields.io/npm/v/@callidescope/core?logo=npm&label=npm)](https://www.npmjs.com/package/@callidescope/core)

**Builds the call graph from traced TypeScript source and measures its depth and breadth.**

This package is the analysis layer of the
[`@callidescope/cli`](../callidescope-cli/README.md) package graph: it depends
on [`@callidescope/interface`](../callidescope-interface/README.md), the graph's
leaf, [`@callidescope/input`](../callidescope-input/README.md) and
[`@callidescope/output`](../callidescope-output/README.md), and
`@codebase/observability`. It owns the whole run; the `cli` and `nx` hosts only
wrap it.

```bash
npm install --save-dev @callidescope/core
```

## What This Package Owns

- **`program`** — compiles the traced TypeScript projects
- **`workspace`** — resolves which projects and files are in scope
- **`callables`** — discovers the callable declarations
- **`entry-points`** — resolves configured entry points
- **`class-hierarchy`** — resolves interface members to implementations among the calling program's files, capped by `MAXIMUM_IMPLEMENTATION_CANDIDATES`
- **`signatures`** — reads callable signatures
- **`documentation`** — reads a callable's documentation comment
- **`edges`** — resolves call sites to callee declarations
- **`tags`** — classifies JSX tags into components, vendored components, DOM elements, and fragments
- **`graph`** — shares directed-graph cycle condensation and depth algorithms across its `callables`, `components`, and `dom` submodules
- **`callidescope`** — runs a trace from each project's tsconfig to findings (`CallidescopeService`), with `report-builder` (scopes the graph and measurements to one report per traced project), `address-lookup` (resolves a callable address against a traced workspace and renders its `depth` and `breadth` reports), `run` (prepares a command line, renders a traced run's report and syncs its destinations, plans a plugin's trace) and `limits` (lists every project's resolved limits) beneath it; `callidescope-cli` and `callidescope-nx` only wrap this run

## React tree measurements

Callidescope measures static JSX component trees below explicitly configured
`entryPoints.addresses`. Decorator, export, and orphan rules still root call
stacks but do not add component-tree roots; an inferred root also starts a
component-tree measurement when explicitly addressed. React measurements run
only when at least one React limit is configured.

The four limits measure component and DOM nodes separately. Each depth is the
deepest path of that node kind; each breadth is the largest number of that kind
present among siblings at one level. The other node kind and fragments do not
add to these counts.

| Limit | Measures |
| --- | --- |
| `maximumComponentDepth` | Component layers on the deepest component path, including the addressed root |
| `maximumComponentBreadth` | Component occurrences among siblings at one level |
| `maximumDomDepth` | DOM element layers on the deepest DOM path |
| `maximumDomBreadth` | DOM element occurrences among siblings at one level |

A threshold finding is emitted only when its configured limit is exceeded.
Mutually exclusive JSX alternatives are examined separately; their breadths
are not added together. Vendored components are opaque leaves: they count as
components, but their implementations are not expanded. Their unresolved DOM
paths are reported even below the configured limit and do not fail a gate on
their own. A metric path through one is a lower bound, printed as `≥ n`.
Each result carries its owning Nx project and root callable, so scoped gates
select findings by explicit project ownership rather than source-path prefixes.

## Test

```bash
nx run callidescope-core:vitest
```

## 👔 Conformetry

This project was generated from the [nestjs-service-project](../../../configuration/conformetry-templates/nestjs-service-project) conformetry template.
