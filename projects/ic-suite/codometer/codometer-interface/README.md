# @codometer/interface

[![npm](https://img.shields.io/npm/v/@codometer/interface?logo=npm&label=npm)](https://www.npmjs.com/package/@codometer/interface)

The contracts leaf of the codometer toolchain. It holds what a measurement
**produces** — the per-language statistics groups, the report vocabulary a
consumer joins across runs, the shape a configuration is written in (its
`changes` types included), what a branch changed (`CodometerChangeReport`), and
the errors a configuration is refused with —
and nothing that runs.

Only a placeholder service and module live here, with no behavior, which is what
makes it a leaf every other codometer package may reach without dragging a
container behind it.

**What belongs here.** A type or value goes in this package only if a user meets it: what they write (the config shape, hook signatures), what they are handed (hook arguments, the JSON result shape, verdicts), or what they see (anchor markers, check names, format names, error classes). Every other type lives in the lowest package that uses it.

## Test

```bash
nx run codometer-interface:vitest
```

## 👔 Conformetry

This project was generated from the [nestjs-service-project](../../../configuration/conformetry-templates/nestjs-service-project) conformetry template.
