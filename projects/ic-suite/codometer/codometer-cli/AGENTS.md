# codometer-cli

Command-line tool for measuring repository size, counts, and comments against configured limits. Each command only parses its options, logs what was found, prints, and sets the exit code; the work itself is in `@codometer/core`: `RunService`, and `ChangesService` for `compare`.

## Commands

- `compare` — Report what a branch changed since a base ref. (`src/modules/compare/compare.command.ts`)
- `configuration` — List the codometer configuration found beneath a directory. (`src/modules/configuration/configuration.command.ts`)
- `measure` — Measure the working directory, or each directory named, and produce every resolved output. (`src/modules/measure/measure.command.ts`)

`compare` calls `ChangesService.report` itself, then `RunService.emitChanges`, to stay within the call depth limit. It requires `--config`; `--base` defaults to `origin/HEAD`, else `main`, else `origin/main`. A refusal is one logged line and exit code 1. Breaches and failures inside a report never change the exit code.

## Start

```bash
nx run codometer-cli:start
```

Pass the command and its flags after `--`, as in
`nx run codometer-cli:start -- measure --config <file> --check limits`.

## Test

```bash
nx run codometer-cli:vitest
```

## 👔 Conformetry

Generated from the `nestjs-command-project` template in `configuration/ic-suite/conformetry-templates/`.
