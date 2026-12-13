# 🔬 Callidescope Trace

[![npm](https://img.shields.io/npm/v/@callidescope/trace?logo=npm&label=npm)](https://www.npmjs.com/package/@callidescope/trace)

**Builds the call graph from traced TypeScript source and measures its depth and breadth.**

This package is the leaf of the
[`@callidescope/cli`](../callidescope-cli/README.md) package graph: it depends
only on [`@callidescope/configuration`](../callidescope-configuration/README.md)
and `@codebase/observability`, and nothing here reaches into
[`@callidescope/output`](../callidescope-output/README.md).

```bash
npm install --save-dev @callidescope/trace
```

## What This Package Owns

- **`program`** — compiles the traced TypeScript projects
- **`workspace`** — resolves which projects and files are in scope
- **`callables`** — discovers the callable declarations and resolves a typed address to one (`address` submodule)
- **`entries`** — resolves configured entry points
- **`classes`** — resolves interface members to concrete implementations, capped by `MAXIMUM_IMPLEMENTATION_CANDIDATES`, and decides which declarations are external (`external` submodule)
- **`signatures`** — reads callable signatures
- **`graph`** — orchestrates graph assembly and measurement across its submodules: `edges` resolves call sites to callee declarations, `callable-depth` and `callable-paths` read each stack (with `documentation` for a callable's comment), `component-templates` classifies JSX tags through `tags`, and `graph-depth` and `strongly-connected-components` share the cycle condensation and depth algorithms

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
nx run callidescope-trace:vitest
```

## 👔 Conformetry

This project was generated from the [nestjs-service-project](../../../configuration/conformetry-templates/nestjs-service-project) conformetry template.
