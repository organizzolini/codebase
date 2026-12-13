# @coinagerie/interface

[![npm](https://img.shields.io/npm/v/@coinagerie/interface?logo=npm&label=npm)](https://www.npmjs.com/package/@coinagerie/interface)

The contracts leaf of the coinagerie toolchain: the glossary and vocabulary-report shapes and the constants every other coinagerie package shares. It holds no behavior.

**What belongs here.** A type or value goes in this package only if a user meets it: what they write (the config shape, hook signatures), what they are handed (hook arguments, the JSON result shape, verdicts), or what they see (anchor markers, check names, format names, error classes). Every other type lives in the lowest package that uses it.

```bash
npm install @coinagerie/interface
```

## Test

```bash
nx run coinagerie-interface:vitest
```

## 👔 Conformetry

This project was generated from the [nestjs-service-project](../../configuration/conformetry-templates/nestjs-service-project) conformetry template.
