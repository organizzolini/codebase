# coinagerie-cli

Command-line tool that lists the vocabulary of a codebase and keeps a glossary of it in step with the code.

## Commands

- `compare` — Report how the vocabulary of every project, or of each directory named, changed since a base ref. (`src/modules/compare/compare.command.ts`)
- `measure` — Check or write the glossaries of the working directory, or of each directory named. (`src/modules/measure/measure.command.ts`)

## Start

```bash
nx run coinagerie-cli:start
```

## Test

```bash
nx run coinagerie-cli:vitest
```

## 👔 Conformetry

Generated from the `nestjs-command-project` template in `configuration/ic-suite/conformetry-templates/`.
