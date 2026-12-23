# codometer-cli

Command-line tool for measuring repository size, counts, and comments against configured limits. Each command only parses its options, logs what was found, prints, and sets the exit code; the work itself is in `@codometer/core`: `RunService`, and `ChangesService` for `changes --base`.

## Commands

- `changes` — Report what changed, against a base ref or a baseline. (`src/modules/changes/changes.command.ts`)
- `configuration` — List the codometer configuration found beneath a directory. (`src/modules/configuration/configuration.command.ts`)
- `measure` — Measure the working directory, or each directory named, and produce every resolved output. (`src/modules/measure/measure.command.ts`)

`changes` has two paths. Without `--base` it is `RunService.collectChanges` then `emitChanges`. With it, the command calls `ChangesService.report` itself, then `RunService.emitChangeReport`, to stay within the call depth limit. A refusal there is one logged line and exit code 1. Breaches and failures inside a report never change the exit code.
