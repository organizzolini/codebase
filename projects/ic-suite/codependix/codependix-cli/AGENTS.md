# codependix-cli

Command-line tool for exporting and validating Nx, NestJS, and file-level dependency graphs and boundaries. `ComparisonDeliveryService` of the private `@codebase/processes`, bundled into the build, checks a comparison's report destination and writes or prints it.

## Commands

- `compare` — Report how the dependencies changed since a base ref. (`src/modules/compare/compare.command.ts`)
- `measure` — Measure the dependency graphs, checking the boundaries unless --write. (`src/modules/measure/measure.command.ts`)
- `path` — Find the shortest connecting path between two nodes in codependix graphs. (`src/modules/path/path.command.ts`)

## Start

```bash
nx run codependix-cli:start
```

## Test

```bash
nx run codependix-cli:vitest
```

## 👔 Conformetry

Generated from the `nestjs-command-project` template in `configuration/ic-suite/conformetry-templates/`.
