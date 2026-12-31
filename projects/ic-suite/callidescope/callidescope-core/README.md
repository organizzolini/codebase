# 🔬 Callidescope Core

[![npm](https://img.shields.io/npm/v/@callidescope/core?logo=npm&label=npm)](https://www.npmjs.com/package/@callidescope/core)

**Builds the call graph from traced TypeScript source and measures its depth and breadth.**

This package is the analysis layer of the
[`@callidescope/cli`](https://github.com/Organizzolini/codebase/blob/main/projects/ic-suite/callidescope/callidescope-cli/README.md) package graph: it depends
on [`@callidescope/interface`](https://github.com/Organizzolini/codebase/blob/main/projects/ic-suite/callidescope/callidescope-interface/README.md), the graph's
leaf, [`@callidescope/input`](https://github.com/Organizzolini/codebase/blob/main/projects/ic-suite/callidescope/callidescope-input/README.md) and
[`@callidescope/output`](https://github.com/Organizzolini/codebase/blob/main/projects/ic-suite/callidescope/callidescope-output/README.md). It owns the whole run; the `cli` and `nx` hosts only
wrap it.

```bash
npm install --save-dev @callidescope/core
```

It needs TypeScript 5 (5.0.2 or later) or 6 (6.0.2 or later).
TypeScript 7 does not work: its package has no JavaScript compiler API.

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
- **`callidescope`** — runs a trace from each project's tsconfig to findings (`CallidescopeService`), with `report-builder` (scopes the graph and measurements to one report per traced project), `address-lookup` (resolves a callable address against a traced workspace and renders its `depth` and `breadth` reports), `run` (prepares a command line, renders a traced run's report and syncs its destinations, plans a plugin's trace) `limits` (lists every project's resolved limits) and `call-stacks` (reads a run into named callables and their deepest paths) beneath it; `callidescope-cli` and `callidescope-nx` only wrap this run
- **`comparison`** — compares two measurements, and two refs, over the run above; it exports the `NOTHING_CHANGED` sentence, which `callidescope-cli` and `callidescope-nx` give to `ComparisonDeliveryService`, the service that checks a report's destination and writes or prints it

## Comparing the call stacks of two refs

`BranchComparisonService.compareReferences` writes out both refs, measures each in a
process of its own (the `./side` export) and compares the two measurements:

```ts
const comparison = await branchComparisonService.compareReferences({
  base: "main",
  configurationPath: "callidescope.config.ts",
  directories: [],
  workingDirectory: process.cwd(),
});
```

Without a `head`, the after side is the working tree. Both sides are measured
with the after side's configuration and ignore files, so only the code differs.
A stack is named by its entry point's `<file>#<name>`, and a renamed file is
followed, in declared entry-point addresses too. A project that moved is
followed as well, with files too rewritten for git to call renamed: it is the
one that kept its name, or the one over half its files moved to. Naming either
of its folders compares it. A stack that moved is reported
as its cause: the last callable on its path, there on both sides, whose depth
moved the same way. A cycle of calls names one of its members. A project that
cannot be read fails the comparison, naming the project and the side. A declared
entry point that names no single callable on a side does not, and the comparison
lists it with why.

Unnamed callbacks get no row, so a compared breadth counts what a callable and
the callbacks inside it call, which can differ from the number a gate reports.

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

| Limit                     | Measures                                                                     |
| ------------------------- | ---------------------------------------------------------------------------- |
| `maximumComponentDepth`   | Component layers on the deepest component path, including the addressed root |
| `maximumComponentBreadth` | Component occurrences among siblings at one level                            |
| `maximumDomDepth`         | DOM element layers on the deepest DOM path                                   |
| `maximumDomBreadth`       | DOM element occurrences among siblings at one level                          |

A threshold finding is emitted only when its configured limit is exceeded.
Mutually exclusive JSX alternatives are examined separately; their breadths
are not added together. Vendored components are opaque leaves: they count as
components, but their implementations are not expanded. Their unresolved DOM
paths are reported even below the configured limit and do not fail a gate on
their own. A metric path through one is a lower bound, printed as `≥ n`.
Each result carries its owning Nx project and root callable, so scoped gates
select findings by explicit project ownership rather than source-path prefixes.
