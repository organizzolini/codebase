# Metrics API benchmark

`nx run caelundas-api:benchmark` times the `calendarEvents` GraphQL query on the
analytical tables (spec #3201, task #3219) against a started `caelundas-api`. It
loads the same 5,000,000 synthetic events as the database-level benchmark in
[caelundas-db's benchmark](../../../caelundas-db/infrastructure/benchmark/README.md),
through the API's own tables and analytical ingest, then measures the real API at
the pod's limits. The script is [benchmark.sh](benchmark.sh). Results go to
`output/caelundas-api-benchmark/` and are not committed; the timings are recorded in
[caelundas-db's analytical tables document](../../../caelundas-db/documentation/analytical-tables.md).

The target is a **decade view under 100 ms** (p50 and p95 of the warm runs).

## Throwaway database

The run starts its own compose project, `caelundas-api-benchmark`, with the
persistence compose file and a container named `caelundas-api-benchmark-postgres` on
port 5450 (`BENCHMARK_PORT`). Its volume is `caelundas-api-benchmark_postgres_data`.
It never touches the developer's `postgres` (5432), `customer-postgres` (5433) or
their volumes. The project is torn down at the end, volumes included, unless
`BENCHMARK_KEEP=1`.

The API runs on the host as a process (`BENCHMARK_API_PORT`, default 6180, so it
does not clash with the dev API on 6173) against the throwaway database, with the
same `CAELUNDAS_POSTGRES_*` variables the API reads.

## Phases

`benchmark.sh` runs `load` then `measure` by default. Pass one to run only it:
`bash infrastructure/benchmark/benchmark.sh measure` needs a loaded volume, so
set `BENCHMARK_KEEP=1` on the `load` run.

1. **load**, on a 2 CPU, 2 GB container:
   - [caelundas-db's `schema.sql`, `seed-tags.sql`, `seed-edges.sql`](../../../caelundas-db/infrastructure/benchmark/)
     and [`generate.sql`](../../../caelundas-db/infrastructure/benchmark/generate.sql),
     reused as they are: the 299-tag catalog, its 402 edges, and the generated events
     and tag links in the scratch `benchmark` schema. The run has the caelundas-db
     migrations already applied to the database.
   - [`load.sql`](load.sql) copies that into the caelundas tables the API reads
     (`tags`, `tag_edges`, `calendar_events`, `calendar_event_tags`), refreshes the
     `tag_trees` view, then drops `benchmark`. Tag keys are the shortest slug path,
     `_`-joined (`sign`, `sign_zodiac_aries`), as the API expects. It runs in one
     transaction, since the root guard is deferred. It then vacuums and analyzes the
     two event tables, so a background vacuum does not change the plans during the timed runs.
   - [`ingest.sql`](ingest.sql) calls `ingest_analytical_data` for the five copies, as
     the pg_cron job does every minute.
2. **measure**, once per candidate configuration (below). The container is recreated
   on the same volume at the pod limits. The API is started once per window and shape
   and restarted for each, so the cold run is the first request to a new API process.

### Candidates

At the pod's 2 CPUs, with the pod's `ducklake.threads` and `duckdb.threads` from
`analytical.conf`. The script runs `pod`; the recorded timings are of A and B:

| Candidate | Container memory | `duckdb.max_memory` |
| --- | --- | --- |
| `pod`, what ships | 4 GB | 384 MB |
| A, shipped until then | 1 GB | 96 MB |
| B | 2 GB | 384 MB |

The API caps each DuckLake session at `duckdb.max_memory` (the session runs
`SET memory_limit`), so that setting is the cap the timed queries see. The cap is set
for the throwaway database with `ALTER DATABASE … SET duckdb.max_memory`, not
`ALTER SYSTEM`: the analytical settings are passed as `-c` flags, which outrank
`postgresql.auto.conf`, while a database setting outranks the command line. The
script prints the value each session sees. `analytical.conf` is not changed.

## Requests

`QUERY` in [`benchmark.sh`](benchmark.sh) is the one query. Each shape in
[`requests/`](requests/) is a set of variables, with the window's
first and last local day as `__FROM__` and `__TO__`:

| Shape | Filtering | Grouping | Selection |
| --- | --- | --- | --- |
| `events` | the window | none | `events` |
| `tag-filter` | the window and tag `sign` | none | `events` |
| `group-1` | the window | `sign` | `events` |
| `group-2` | the window | `during_month`, then `sign` | `events` |
| `heavy` | the window | none | `covered-duration`, `unique-tags`, `unique-names`, `median-duration` |
| `heavy-grouped` | the window | `sign` | `covered-duration`, `median-duration`, columns `start` and `end` |

Windows: `year` is 2030, `decade` 2030 to 2039, `century` 1950 to 2049 (inclusive days).

The API evaluates only the first grouping level, so `group-2` validates two levels and
pages the first.

## Timing

Each request is timed by `curl` (`time_total`, the whole HTTP round trip). Per window
and shape: one cold run, then `BENCHMARK_WARM_RUNS` warm runs (default 10). The p50
and p95 use nearest rank over the successful warm runs; a failed run is counted, not
timed. A GraphQL error is a failure, including an out-of-memory error from DuckDB.

## Environment

| Variable | Default | Meaning |
| --- | --- | --- |
| `BENCHMARK_PORT` | `5450` | The throwaway Postgres |
| `BENCHMARK_API_PORT` | `6180` | The API started for the measure phase |
| `BENCHMARK_LIGHTSHIP_PORT` | `9180` | The API's lightship port |
| `BENCHMARK_EVENTS` | `5000000` | Events generated |
| `BENCHMARK_WARM_RUNS` | `10` | Warm runs per request |
| `BENCHMARK_OUT` | `output/caelundas-api-benchmark` | Results directory |
| `BENCHMARK_KEEP` | `0` | `1` keeps the throwaway container and volume |

## Output

- `results.csv`: one row per request, `candidate,window,shape,run,seconds,status,message`
  (run 0 is cold).
- `summary.csv`: per candidate, window and shape, the cold time, warm p50 and p95, and
  the warm failure count.
- `facts.txt`: row counts and the DuckLake size after the load.
- `hardware.txt`: the date, the machine and the Docker version.
- `run.log` and `api.log`: the script's and the API's logs.

## Needs

Docker, the `persistence-postgres:local` image (`nx run persistence:postgres-image:build`),
`psql`, `curl`, `jq` and `python3`. The load takes about 15 minutes and the measure phase
about 10 minutes for both candidates, on the machine in `hardware.txt`.
