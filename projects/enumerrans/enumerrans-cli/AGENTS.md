# enumerrans-cli

## Commands

- `nx run enumerrans-cli:start --args="ingest --max <n>"` fills the database named by `ENUMERRANS_POSTGRES_*`.
- `nx run enumerrans-cli:vitest` runs the unit, integration and end-to-end tests.

## Rules

- `--max` is capped by `MAX_NUMBER` in `ingest.constants.ts`. The README gives the measured time and memory at the cap, 1,000,000.
- The 1,000,000 bound lives in four places: `DEFAULT_MAX`, the Job's `args`, the workflow's `max` default and `enumerrans-web`'s `MAX_NUMBER`. Change them together.
- The API reads `enumerrans_production`. Fill it by running the Job there, never with `nx run enumerrans-db:sync`: a merge keeps the tags a number has lost, and a replace cannot drop a table the `tag_trees` or `numbers_source` view reads.
- The ingest is one transaction that writes only the rows of `numbers`, `number_tags` and the edges that differ, a chunk of numbers at a time (`syncChunkSql`), then analyzes them. Never `truncate`: it blocks readers until the commit.
- Never hold every row at once: compute and write by chunk.

## Modules

- `ingest`: the command and `IngestService`.
- `catalog-ingest` and `numbers-ingest`: the steps `IngestService` runs, under `ingest/modules`.
