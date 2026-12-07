# 🔬 Callidescope Core

[![npm](https://img.shields.io/npm/v/@callidescope/core?logo=npm&label=npm)](https://www.npmjs.com/package/@callidescope/core)

**The domain vocabulary every other Callidescope package speaks.**

This package is the contracts leaf of the Callidescope spine: it declares what a
run produces — call graphs, stacks, frames, findings — and depends on nothing.
It holds no service and no NestJS module, so importing a result type never drags
a configuration loader or a TypeScript program behind it.

```bash
npm install --save-dev @callidescope/core
```

## What This Package Owns

- **`call-graph`** — the result and finding vocabulary: `CallGraphResult`,
  `ProjectReport`, `CallStack`, `StackFrame`, `CallableNode`, `CallEdge`,
  `DeepStackFinding`, `WideCallableFinding`, and the identifiers and locations
  they are built from
- **`react`** — component and DOM findings; each `ReactResult` carries the Nx
  project that owns its root, so a scoped gate need not infer ownership from a
  source path

The sharp test for what belongs here: a type describing **what the tool
produced** is core; a type describing **what the user wrote in
`callidescope.config.ts`** belongs in
[`@callidescope/configuration`](../callidescope-configuration/README.md).

## Test

```bash
nx run callidescope-core:vitest
```

## 👔 Conformetry

This project was generated from the [nestjs-service-project](../../../configuration/conformetry-templates/nestjs-service-project) conformetry template.
