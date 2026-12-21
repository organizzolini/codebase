# enumerunt-cli

## Commands

- `nx run enumerunt-cli:start --args="ingest --max <n>"` fills the database named by `ENUMERUNT_POSTGRES_*`.
- `nx run enumerunt-cli:vitest` runs the unit, integration and end-to-end tests.

## Rules

- `--max` is capped by `MAX_NUMBER` in `ingest.constants.ts`, whose README `--max` section gives the measured timings. Re-measure `createRangeContext` before raising it.
- The 10,000 bound lives in four places: `DEFAULT_MAX`, the Job's `args`, the workflow's `max` default and `enumerunt-web`'s `MAX_NUMBER`. Change them together.
- The Job writes `enumerunt_staging`; the API reads `enumerunt_production`. Promote with `nx run enumerunt-db:sync`.
- The ingest is one transaction that truncates and refills `numbers`, its edges and `filters`, then analyzes them.

## Modules

- `ingest`: the command and `IngestService`.
- `catalog-ingest`, `numbers-ingest` and `filters-ingest`: the steps `IngestService` runs, under `ingest/modules`.
