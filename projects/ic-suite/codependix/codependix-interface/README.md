# 🕸️ Codependix Interface

[![npm](https://img.shields.io/npm/v/@codependix/interface?logo=npm&label=npm)](https://www.npmjs.com/package/@codependix/interface)

**Graph models, boundary rule definitions, and traversal contracts for the Codependix toolchain.**

**What belongs here.** A type or value goes in this package only if a user meets it: what they write (the config shape, hook signatures), what they are handed (hook arguments, the JSON result shape, verdicts), or what they see (anchor markers, check names, format names, error classes). Every other type lives in the lowest package that uses it.

## Test

```bash
nx run codependix-interface:vitest
```

## 👔 Conformetry

This project was generated from the [nestjs-service-project](../../../configuration/conformetry-templates/nestjs-service-project) conformetry template.
