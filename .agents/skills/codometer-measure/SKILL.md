---
name: codometer-measure
description: "Run and read codometer; fix a failed check (limit or comment breach, stale report); configure limits, inputs, budgets, counters, change types."
license: MIT
---

# Running, reading, and configuring codometer

Codometer walks a directory, parses everything it recognizes, and reports what
it counted: files, lines, classes, functions, and the declared conventions a
repository holds itself to. It prints to the console, writes a JSON report or
markdown document, or splices a badge block into an existing file.

## Core commands

**`--config <path>` is required**: codometer never searches for a configuration
and has no default. **A measurement covers the working directory only**: it takes
no `--directory`, and knows nothing of workspaces or sibling projects.

```bash
cd packages/widgets && codometer --config codometer.config.ts --check limits
codometer --config codometer.config.ts --output-json --output-markdown
codometer --config codometer.config.ts --check limits,reports
codometer compare --base main --config codometer.config.ts
```

```yaml
- run: npx @codometer/cli --config codometer.config.ts --check limits,reports
```

`--output-json`, `--output-markdown`, `--check`, and `--format` are independent:
none turns another on.

| Invocation                         | Writes | Fails on staleness | Fails on a breach  |
| ---------------------------------- | ------ | ------------------ | ------------------ |
| `codometer --config <path>`        | no     | no                 | no                 |
| `... --check limits`               | no     | no                 | yes                |
| `... --check reports`              | no     | yes                | no                 |
| `... --check limits,reports`       | no     | yes                | yes                |
| `... --output-json`                | yes    | no                 | no                 |
| `... --output-json --check limits` | yes    | no                 | yes, after writing |

- `--check limits` gates the source tree and needs no build; `--check weigh`
  gates declared builds and does.
- `--output-*` beside `--check reports` is refused: nothing is stale in a
  report the same run wrote.
- `codometer configuration --limits --config <path>` lists declared limits.
- `codometer compare --base <ref> --config <path>` lists what a branch created,
  updated, deleted and moved. `--config` is required, and `--base` defaults to
  origin's default branch, else `main`. It reads git, needs no build, and never
  gates.

## Guardrails

- **Never raise a limit or relax a budget to pass.** A breach is a finding
  about the code.
- **A stale report means regenerate, not hand-edit**, on the Node runtime the
  repository pins, since compressed sizes vary by release.
- A breach and staleness are different findings, never read as one.
- `.gitignore` already applies, and every file codometer writes is excluded
  from what it measures.

## Which reference to open

| When you need to                                                          | Open                                                         |
| ------------------------------------------------------------------------- | ------------------------------------------------------------ |
| Pick flags, name a config, send output somewhere, run several directories | [running.md](references/running.md)                          |
| Read the JSON report's metrics, limits, and failures                      | [report.md](references/report.md)                            |
| Act on a breach, a stale report, or a run that failed                     | [failures.md](references/failures.md)                        |
| Write a config file, exclusions, or inputs                                | [configuration.md](references/configuration.md)              |
| Add or change a limit, or address a metric                                | [limits.md](references/limits.md)                            |
| Count files, patterns, or declarations                                    | [counters.md](references/counters/counters.md)               |
| Budget the length of comment blocks                                       | [comment-budgets.md](references/counters/comment-budgets.md) |
| Cap directory breadth or depth                                            | [tree-ceilings.md](references/counters/tree-ceilings.md)     |
| Declare JSON or markdown output, or a custom `write`                      | [outputs.md](references/outputs.md)                          |
| Declare what `compare` lists, or act on its refusal                       | [changes.md](references/changes.md)                          |

After a measurement, judge what a change added with the `codometer-review`
skill.
