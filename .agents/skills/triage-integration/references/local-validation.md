# Validating Locally

The full quality suite, run on this machine. **CI runs it on every pull request, so run it here only when the person asks**, usually because no other agent is working and they want faster feedback.

## What the Five Targets Cover

Each target is an aggregator that hangs its tools off `dependsOn`, so one invocation builds one task graph. CI runs `lint-code` in its Lint leg, `typecheck-code`, `format-code` and `deprecate-code` in its Static leg, and `guard-code` in its Guard leg, less `coinagerie-measure` and `conformetry-validate`, which have a leg each.

| Target           | Runs                                                                                                                                                                            |
| ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `typecheck-code` | `typecheck` (TypeScript `tsc`, Python `pyright` and `ty`) and `type-coverage`                                                                                                   |
| `format-code`    | `oxfmt`, `ruff-format`, `sqlfluff-format`, `dbt-format` (sqlfmt), `markdown-lint`, `yaml-lint`, and `spell-check` (cspell)                                                      |
| `lint-code`      | `eslint`, `oxlint`, `ruff-lint`, `stylelint`, `shellcheck`, `sqlfluff-lint`, `dbt-lint` (sqlfluff on compiled dbt SQL), `helm-lint`, `compose-config`, and the Terraform checks |
| `deprecate-code` | `knip`, `fallow-dead-code`, `vulture`, `dependency-cruiser`, `sherif`, `syncpack`, `squawk`, and `nbstripout`                                                                   |
| `guard-code`     | `coinagerie-measure`, `conformetry-validate`, and the `integration` checks (`lockfile`, `readme-projects`, `skill-descriptions`, and the rest)                                  |

`nx.json`'s `targetDefaults` is the source of truth for each list; read it when a tool seems missing here.

## Run It

Fix what fixes itself, review what that changed, then check. Drop the `sem` prefix where it is not installed:

```bash
export NX_LEGACY_AFFECTED=false NX_BASE=origin/main NX_HEAD=HEAD
export TARGET=typecheck-code,lint-code,format-code,deprecate-code,guard-code
ARGUMENTS=--configuration=write sem --will-cite --id codebase-nx --jobs 3 --fg pnpm exec nx run integration:start:run-affected
ARGUMENTS=--configuration=check sem --will-cite --id codebase-nx --jobs 3 --fg pnpm exec nx run integration:start:run-affected
sem --will-cite --id codebase-nx --jobs 3 --fg pnpm exec nx affected --target=callidescope-measure,codependix-measure,codometer-measure,erd --configuration=check --base=main
```

`run-affected` reads committed changes only, so commit first, and again after the write pass. It asks for each group's checks, because `nx affected` on a group misses a changed file that only one of its checks reads. The last command covers four CI legs the five targets leave out. `callidescope-measure` and `codependix-measure` are named there because no aggregator may depend on them: a forwarded `write` would publish their reports. Fix a failure with [tool-fixes.md](tool-fixes.md).

- **New, untracked files** are invisible to `nx affected`: use `run-many --projects=<project>` instead, with `--parallel=1` for the write pass, since two tools can rewrite one file at once.
- **"No tasks were run" is not a pass.** A change to only a skill also needs `--target=skill-descriptions`, which CI names itself.
- **The commit hook skips ESLint**, so a function or file over its limit first fails in CI. To lint only the files you changed, run `pnpm exec eslint --config configuration/eslint.config.ts <files>` from the project's folder; without `--config` it finds no configuration.
- **A wide `callidescope` run** needs `NODE_OPTIONS=--max-old-space-size=8192`.

## Quality Gates

The five targets do not run the coverage gates. Run each gate that applies to a project you touched:

| Gate          | Threshold                                                                                                                                                                   | How to run                                                      |
| ------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------- |
| Test coverage | 96% branches, functions, lines, and statements, set once in `configuration/typescript/vitest.config.ts`                                                                     | `nx run <project>:vitest --configuration=coverage`              |
| Type coverage | Per project, `typeCoverage.atLeast` in its `package.json` (most are 100 with `strict: true`); the workspace-wide 95 is a `--at-least` flag on `configuration:type-coverage` | `nx run <project>:type-coverage`, also part of `typecheck-code` |
| Compiled size | Per project, in its own `codometer.config.ts`; only projects that emit something declare one                                                                                | `nx run <project>:codometer-measure-build`                      |
| Duplication   | **Not a gate.** Advisory only; nothing in CI runs it                                                                                                                        | `nx run configuration:jscpd`                                    |

**Type coverage is the one most often forgotten**: `typecheck` asks whether the types are consistent, `type-coverage` asks how much of the code is typed, and a project can pass the first and fail the second. A compiled-size breach belongs to [codometer-measure](../../codometer-measure/SKILL.md).

**A change to `*.entities.ts` also needs `nx run <project>:erd:write`**, since CI's Diagram Entity Relationships check fails on a stale `documentation/entity-relationship-diagram.md`, even for a column added in a migration-backed project. Commit the regenerated diagram with the entity change.

When coverage falls short, raise it with tests of real behavior, following [raising-coverage.md](raising-coverage.md). **Never lower a threshold, or raise a limit, to make a change pass.**
