# 🔬 Callidescope Interface

[![npm](https://img.shields.io/npm/v/@callidescope/interface?logo=npm&label=npm)](https://www.npmjs.com/package/@callidescope/interface)

**The domain vocabulary every other Callidescope package speaks.**

This package is the contracts leaf of the Callidescope spine: it declares what a
run produces — call graphs, stacks, frames, findings — and what a user writes and
reads, and depends on nothing.
Its placeholder `CallidescopeInterfaceService` and module carry no behavior, so
importing a result type never drags a configuration loader or a TypeScript
program behind it.

```bash
npm install --save-dev @callidescope/interface
```

## What This Package Owns

- **`call-graph`** — the result and finding vocabulary: `CallGraphResult`,
  `ProjectReport`, `CallStack`, `StackFrame`, `CallableNode`, `CallEdge`,
  `DeepStackFinding`, `WideCallableFinding`, and the identifiers and locations
  they are built from
- **`react`** — component and DOM findings; each `ReactResult` carries the Nx
  project that owns its root, so a scoped gate need not infer ownership from a
  source path
- **`configuration`** — what a user writes: `CallidescopeConfiguration`, its
  project and write shapes, and the `render` and `writeBlock` hook types with
  their arguments, and the resolved shapes every renderer is handed
  (`ResolvedCallidescopeConfiguration`, `ProjectLimits`, `RunMode`)
- **`constants`** — the `--check` names, the output format names, the JSON indentation, and the errors
  a configuration or command line can raise

**What belongs here.** A type or value goes in this package only if a user meets it: what they write (the config shape, hook signatures), what they are handed (hook arguments, the JSON result shape, verdicts), or what they see (anchor markers, check names, format names, error classes). It also holds the resolved settings the output layer is handed (the `Resolved*` configuration shapes, `RunMode`, and the call-address types), because `callidescope-output` may import only this package. Every other type lives in the lowest package that uses it.

## Test

```bash
nx run callidescope-interface:vitest
```

## 👔 Conformetry

This project was generated from the [nestjs-service-project](../../../configuration/conformetry-templates/nestjs-service-project) conformetry template.
