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

## Ingestion in the Cluster

**Start a run**: Actions, then **enumerrans-cli**, then **Run workflow**. The `environment` input picks the database, `staging` by default or `production`, which the workflow passes to the chart as `database`; the API reads production, so fill staging first and check it. The `max` input is the largest number to ingest, up to 1,000,000, which is also the default, written without commas. The workflow writes it to a file and runs `helm install enumerrans-cli-<run_id>` into the `enumerrans` namespace with `--set-file args[3]=<file>`, replacing the Job's `--max` argument, and the CLI's own parser validates it. A green run means the Job was created, not that the ingest finished: follow it with the commands in the run summary. The Job writes through `postgres-rw`. The API and the CLI migrate their database when they start, so no migration step runs first. At 1,000,000, held to the Job's 1,536 MiB and to 1 CPU, and measured on a shared machine, not the cluster, an ingest took about 3 to 5 minutes into an empty database and about 1 minute for a rerun, peaking under 250 MiB; on the cluster a first load took under 8 minutes. Keep the Job's memory request near that measured peak: the one node rarely has 1Gi unreserved, and a pod that asks for more than is free stays `Pending` with no logs. The Job has no `activeDeadlineSeconds`, so only the cap bounds its cost, not a hang, and a failed pod retries up to three more times. The ingest writes only the rows that differ, in one transaction and without truncating, so readers are not blocked and see the old rows until the commit, and a retry repeats no row.

## Modules

- `ingest`: the command and `IngestService`.
- `catalog-ingest` and `numbers-ingest`: the steps `IngestService` runs, under `ingest/modules`.
