# Century-scale metrics benchmark

`nx run caelundas-db:benchmark` times the Caelundas metrics queries on DuckLake
(spec #3201, task #3207). It runs against a throwaway copy of the analytical
Postgres image in its own compose project on port 5440, so the developer's
`postgres` container and volumes are never touched. The script is
[infrastructure/benchmark/benchmark.sh](benchmark.sh);
raw rows go to `output/caelundas-benchmark/results.csv` and are not committed.

## Method

- **Data.** 5,000,000 synthetic events, starts spread over 1950 to 2050, each
  lasting up to a day. Tags come from the development database's tag catalog
  (299 tags, 402 edges, [seed-tags.sql](seed-tags.sql),
  [seed-edges.sql](seed-edges.sql)), and each event
  draws its tag count from that database's distribution (2, 3, 4, 6 to 12 tags;
  most events carry 6 or 7). Each tag is picked in proportion to its events there.
  The result has 28,314,447 tag links, 5.66 tags per event on average (median 6, p95 8).
- **Layout.** Heap tables in schema `benchmark`, copied into DuckLake tables in
  `benchmark_analytical`. `calendar_events` and `calendar_event_tags_start` are
  `ducklake.set_partition(..., 'year(start)')` and `ducklake.set_sort(..., 'start')`.
  `calendar_event_tags` has no `start`, so it has no partitions.
- **Queries.** Events per child of the Sign root, counting distinct events, for a
  year (2030), a decade (2030 to 2040) and the century (1950 to 2050).
  Variant `events` joins `calendar_events` for the start filter
  ([children-by-events.sql](queries/children-by-events.sql));
  variant `start` filters `calendar_event_tags_start` directly
  ([children-by-start.sql](queries/children-by-start.sql)).
- **Timing.** One fresh session per query: the first run is cold (new DuckDB
  connection), then 10 warm runs. Median and p95 are over the 10 warm runs; with
  10 samples the p95 is close to the slowest run. Times are psql's client-side
  `\timing`.
- **Limits.** Pod-equal: 2 CPUs and, when timed, 1 GB (the script now
  uses the pod's 4 GB), the swap limit equal to memory. Candidate:
  4 CPUs and **6 GB**, not the 8 GB the node would have. The Docker VM here has
  7.7 GiB in total, and 8 GB does not fit beside the other containers, so 6 GB is
  the largest limit used. The sweep varies `duckdb.max_memory` (24, 256, 1024,
  2048 MB) and `duckdb.threads` (2, 4) at the candidate size, set per session as
  the admin superuser (the project role cannot set them). **Those settings had
  no effect**: see below.
- **Ingest.** Run once at the candidate size with `duckdb.max_memory` 1024 MB and
  4 threads for the copy only. The timed queries use the same DuckLake files.
  The DuckLake files total 891,952,296 bytes; the heap tables 2,369,576,960 bytes.

## Timings

Warm median and p95 over 10 runs, and the cold first run, in milliseconds.

The `duckdb.max_memory` and `threads` columns are what was set, not what ran.
The queries and the ingest run in pg_ducklake's DuckDB instance, which reads
neither setting. It had DuckDB's defaults, taken from the container limits: 80%
of its memory, and one thread per CPU. So every pod row ran 2 threads, every
candidate row 4, and differences between settings at one size are noise.

| Phase     | CPUs | Memory | duckdb.max_memory | threads | Window  | Cold, events | Median / p95, events | Cold, start | Median / p95, start |
| --------- | ---- | ------ | ----------------- | ------- | ------- | ------------ | -------------------- | ----------- | ------------------- |
| pod       | 2    | 1g     | 24 MB             | 2       | year    | 582 ms       | 200 / 341 ms         | 36 ms       | 10 / 15 ms          |
| pod       | 2    | 1g     | 24 MB             | 2       | decade  | 439 ms       | 317 / 411 ms         | 105 ms      | 49 / 54 ms          |
| pod       | 2    | 1g     | 24 MB             | 2       | century | 1130 ms      | 533 / 663 ms         | 292 ms      | 276 / 323 ms        |
| candidate | 4    | 6g     | 24 MB             | 2       | year    | 526 ms       | 158 / 203 ms         | 91 ms       | 26 / 30 ms          |
| candidate | 4    | 6g     | 24 MB             | 2       | decade  | 304 ms       | 210 / 294 ms         | 90 ms       | 44 / 49 ms          |
| candidate | 4    | 6g     | 24 MB             | 2       | century | 681 ms       | 317 / 612 ms         | 217 ms      | 186 / 304 ms        |
| candidate | 4    | 6g     | 24 MB             | 4       | year    | 416 ms       | 163 / 186 ms         | 77 ms       | 26 / 37 ms          |
| candidate | 4    | 6g     | 24 MB             | 4       | decade  | 267 ms       | 191 / 294 ms         | 92 ms       | 39 / 100 ms         |
| candidate | 4    | 6g     | 24 MB             | 4       | century | 785 ms       | 391 / 508 ms         | 290 ms      | 162 / 202 ms        |
| candidate | 4    | 6g     | 256 MB            | 2       | year    | 704 ms       | 165 / 206 ms         | 63 ms       | 30 / 55 ms          |
| candidate | 4    | 6g     | 256 MB            | 2       | decade  | 326 ms       | 227 / 288 ms         | 100 ms      | 48 / 62 ms          |
| candidate | 4    | 6g     | 256 MB            | 2       | century | 585 ms       | 406 / 469 ms         | 307 ms      | 207 / 445 ms        |
| candidate | 4    | 6g     | 256 MB            | 4       | year    | 695 ms       | 220 / 452 ms         | 71 ms       | 24 / 28 ms          |
| candidate | 4    | 6g     | 256 MB            | 4       | decade  | 290 ms       | 194 / 211 ms         | 65 ms       | 21 / 22 ms          |
| candidate | 4    | 6g     | 256 MB            | 4       | century | 392 ms       | 361 / 421 ms         | 316 ms      | 163 / 217 ms        |
| candidate | 4    | 6g     | 1024 MB           | 2       | year    | 349 ms       | 165 / 185 ms         | 66 ms       | 21 / 24 ms          |
| candidate | 4    | 6g     | 1024 MB           | 2       | decade  | 322 ms       | 206 / 933 ms         | 81 ms       | 32 / 33 ms          |
| candidate | 4    | 6g     | 1024 MB           | 2       | century | 533 ms       | 388 / 1068 ms        | 201 ms      | 141 / 193 ms        |
| candidate | 4    | 6g     | 1024 MB           | 4       | year    | 224 ms       | 134 / 168 ms         | 56 ms       | 18 / 20 ms          |
| candidate | 4    | 6g     | 1024 MB           | 4       | decade  | 223 ms       | 177 / 196 ms         | 77 ms       | 30 / 32 ms          |
| candidate | 4    | 6g     | 1024 MB           | 4       | century | 489 ms       | 325 / 359 ms         | 169 ms      | 145 / 187 ms        |
| candidate | 4    | 6g     | 2048 MB           | 2       | year    | 335 ms       | 150 / 197 ms         | 65 ms       | 21 / 23 ms          |
| candidate | 4    | 6g     | 2048 MB           | 2       | decade  | 240 ms       | 192 / 254 ms         | 88 ms       | 35 / 42 ms          |
| candidate | 4    | 6g     | 2048 MB           | 2       | century | 860 ms       | 400 / 635 ms         | 601 ms      | 155 / 326 ms        |
| candidate | 4    | 6g     | 2048 MB           | 4       | year    | 523 ms       | 177 / 269 ms         | 75 ms       | 24 / 29 ms          |
| candidate | 4    | 6g     | 2048 MB           | 4       | decade  | 276 ms       | 199 / 266 ms         | 85 ms       | 38 / 55 ms          |
| candidate | 4    | 6g     | 2048 MB           | 4       | century | 663 ms       | 413 / 609 ms         | 323 ms      | 162 / 283 ms        |

## Timed SQL and the final files

The table above was measured with the SQL as it stood before sqlfluff's identifier
renames and quoting (aliases `event`, `timing` and `generated` renamed, the keywords
`key`, `name` and `start` quoted, column references qualified, and the plan table
created as a plain table). The renames were reviewed as preserving the queries'
meaning. A 20,000-event smoke run passed on the final files (exit 0, plausible
timings), but the full table was not measured again on them.

## Decisions

- **Copy `start` onto `calendar_event_tags`: yes.** The decade view misses 100 ms
  without it at every size, with medians of 190 to 320 ms. With it the decade is
  21 to 49 ms median at every setting, and at the pod size it is 49 ms median,
  54 ms p95. The events-join variant is the one that cannot reach the target.
- **Partition grain: year**, as the spec proposes. A decade grain was not measured;
  the year windows already prune to one or two partitions.
- **`duckdb.max_memory`: 384 MB.** The maintainer chose memory over tighter SQL.
  It is candidate B of the
  [API benchmark](../../documentation/analytical-tables.md#metrics-api-benchmark),
  where the century reads that ran out of memory at 96 MB finish. pg_ducklake has
  no memory setting, so `queryAnalytical` applies this cap to each session.
- **Threads: 2 here**, as `duckdb.threads` and `ducklake.threads`, matching the pod
  size measured (2 CPUs). The pod has no CPU limit and its node has 4 CPUs. The
  sweep did not compare 2 threads with 4. `ducklake.threads` is now 1: on 2, the
  API's heaviest reads needed all of the 96 MB cap of the time.
- **Pod memory: 4Gi.** The decade target is met in 1Gi, one query at a time. 4Gi
  lets several run at once at the cap, so nothing queues them. That many at once was
  not measured.
- **Node type: shared `g6-standard-4`** (about $48 a month, against about $72 for
  a dedicated node), chosen for cost. The decade target does not need 4 CPUs, but
  4 CPUs cut the century view by about a third (186 ms median against 276 ms with
  `start`). Shared-CPU contention was not measured.

The chart sets `duckdb.max_memory` and both thread counts through
`analytical.conf`, and the node type is in `infrastructure/terraform/variables.tf`.

## Running it

```bash
nx run caelundas-db:benchmark
```

Needs Docker and the `persistence-postgres:local` image
(`nx run persistence:postgres-image:build`). Environment: `BENCHMARK_EVENTS`
(default 5000000), `BENCHMARK_WARM_RUNS` (default 10), `BENCHMARK_PORT` (default
5440), `BENCHMARK_OUT`, and `BENCHMARK_KEEP=1` to keep the throwaway volume. The
run takes about an hour at the defaults.
