# enumerrans-cli

## Commands

- `nx run enumerrans-cli:start --args="ingest --max <n>"` fills the database named by `ENUMERRANS_POSTGRES_*`.
- `nx run enumerrans-cli:vitest` runs the unit, integration and end-to-end tests.

## Rules

- `--max` is capped by `MAX_NUMBER` in `ingest.constants.ts`, whose README `--max` section gives the measured timings. Re-measure `createRangeContext` before raising it.
- The 10,000 bound lives in four places: `DEFAULT_MAX`, the Job's `args`, the workflow's `max` default and `enumerrans-web`'s `MAX_NUMBER`. Change them together.
- The Job writes `enumerrans_staging`; the API reads `enumerrans_production`. Promote with `nx run enumerrans-db:sync`.
- The ingest is one transaction that empties and refills `numbers`, `number_tags`, the edges and `filters`, then analyzes them. `numbers` and `number_tags` are emptied with `delete`, since `truncate` ignores snapshots and the DuckLake copy job could read them empty.

## Modules

- `ingest`: the command and `IngestService`.
- `catalog-ingest`, `numbers-ingest` and `filters-ingest`: the steps `IngestService` runs, under `ingest/modules`.
