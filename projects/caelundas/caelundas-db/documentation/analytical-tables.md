# Analytical tables

What the Postgres schema keeps for reads after `1798000000000` dropped the metrics
facts: the event rows, their local time, the tag trees, and the DuckLake copies.

## Event local time

`calendar_events` stores `start` and `end` as `timestamptz`, with the zone in
`timezone`. Three generated columns hold the local time, declared on the entity with
`generatedType: "STORED"` and `insert: false, update: false`:

- `start_local_day`, `date`: `(start at time zone timezone)::date`
- `end_local_day`, `date`: `(end at time zone timezone)::date`
- `start_local_hour`, `smallint`: `extract(hour from start at time zone timezone)`

`start_local_day` is indexed. The weekday is `extract(dow from start_local_day)`.
Duration minutes and temporality are computed inline by the API's SQL, not stored.

## Tag trees

`tags` and `tag_edges` form a directed acyclic graph, a tag may have several parents.
`tag_trees` is a materialized view over every path of `tag_edges`, one row per
`(ancestor_id, descendant_id)` pair, the tag itself included. Refresh it with
`CaelundasDatabaseService.refreshViews`, which runs concurrently. The API reads
ancestors and descendants from it, never from a path. The `tag_edges_guard` and
`tags_root_guard` triggers keep the graph acyclic and its siblings and roots unique.

## Analytical copies

`caelundas_analytical` mirrors five tables in DuckLake: `calendar_events`,
`calendar_event_tags` (with its event's `start`), `tags`, `tag_edges` and `tag_trees`.
pg_cron ingests them through `ingest_analytical_data`, a procedure frozen in
`1797900000000`. A migration that changes one of their columns changes the copy too.
The README's analytical section has the schema and the ingest schedule.

## Metrics API benchmark

`nx run caelundas-api:benchmark` times the `calendarEvents` query on these tables
against a started API, on 5,000,000 synthetic events (spec #3201, task #3219). The
method, phases and environment are in
[caelundas-api's benchmark README](../../caelundas-api/infrastructure/benchmark/README.md).

**Hardware and date:** Apple M5 Max, 38.6 GB RAM, Docker Server 29.10.2, run on
2026-12-22. Each container was limited to 2 CPUs (the pod's CPU count) and memory
equal to its swap limit.

**Candidates.** A: a 1 GB container with `duckdb.max_memory` 96 MB. B: a 2 GB container
with 384 MB. The cap is set with `ALTER DATABASE` on the throwaway database, since
`analytical.conf` passes its settings as command-line flags, which outrank
`ALTER SYSTEM`. The API reads the cap for every DuckLake session.

**Method.** Each request is the whole GraphQL round trip, timed by `curl`. The cold
run is the first request to a freshly started API; then 10 warm runs. The table gives
the cold time and the warm median and p95 (nearest rank). Windows: year 2030, decade
2030 to 2039, century 1950 to 2049.

| Candidate | Window | Shape | Cold (ms) | Median / p95 (ms) | Failed warm runs |
| --- | --- | --- | --- | --- | --- |
| A | year | events | 126 | 63 / 88 | 0 of 10 |
| A | year | tag-filter | 519 | 482 / 521 | 0 of 10 |
| A | year | group-1 | 199 | 177 / 201 | 0 of 10 |
| A | year | group-2 | 102 | 64 / 87 | 0 of 10 |
| A | year | heavy | 242 | 251 / 274 | 0 of 10 |
| A | year | heavy-grouped | 763 | 858 / 952 | 0 of 10 |
| A | decade | events | 126 | 104 / 116 | 0 of 10 |
| A | decade | tag-filter | 634 | 678 / 745 | 0 of 10 |
| A | decade | group-1 | 315 | 323 / 347 | 0 of 10 |
| A | decade | group-2 | 230 | 211 / 230 | 0 of 10 |
| A | decade | heavy | 453 | 466 / 479 | 0 of 10 |
| A | decade | heavy-grouped | 1451 | 1649 / 1729 | 0 of 10 |
| A | century | events | 472 | 457 / 472 | 0 of 10 |
| A | century | tag-filter | 2291 | 3834 / 4141 | 0 of 10 |
| A | century | group-1 | 1739 | 2139 / 3782 | 0 of 10 |
| A | century | group-2 | 1831 | 1915 / 3831 | 0 of 10 |
| A | century | heavy | 2489 (OOM) | failed | 10 of 10 |
| A | century | heavy-grouped | 4601 (OOM) | failed | 10 of 10 |
| B | year | events | 105 | 58 / 77 | 0 of 10 |
| B | year | tag-filter | 417 | 415 / 443 | 0 of 10 |
| B | year | group-1 | 166 | 152 / 187 | 0 of 10 |
| B | year | group-2 | 103 | 63 / 91 | 0 of 10 |
| B | year | heavy | 219 | 241 / 278 | 0 of 10 |
| B | year | heavy-grouped | 697 | 748 / 815 | 0 of 10 |
| B | decade | events | 121 | 101 / 119 | 0 of 10 |
| B | decade | tag-filter | 494 | 550 / 578 | 0 of 10 |
| B | decade | group-1 | 257 | 272 / 285 | 0 of 10 |
| B | decade | group-2 | 209 | 187 / 203 | 0 of 10 |
| B | decade | heavy | 405 | 425 / 431 | 0 of 10 |
| B | decade | heavy-grouped | 1278 | 1316 / 1468 | 0 of 10 |
| B | century | events | 449 | 433 / 472 | 0 of 10 |
| B | century | tag-filter | 1544 | 1699 / 1930 | 0 of 10 |
| B | century | group-1 | 1248 | 1352 / 1373 | 0 of 10 |
| B | century | group-2 | 1451 | 1552 / 1573 | 0 of 10 |
| B | century | heavy | 2535 | 2670 / 2805 | 0 of 10 |
| B | century | heavy-grouped | 7109 (OOM) | failed | 10 of 10 |

Shapes: `events` is the window alone with one 40-event page; `tag-filter` adds the tag
`sign`; `group-1` groups by `sign`; `group-2` groups by `during_month`, then `sign`;
`heavy` selects `covered-duration`, `unique-tags`, `unique-names` and `median-duration`;
`heavy-grouped` groups by `sign` and selects `covered-duration`, `median-duration` and
the `start` and `end` columns.

**Does a decade view meet 100 ms?** No, in neither configuration. The lightest decade
request, `events`, is 104 ms (A) and 101 ms (B) at the median, and 116 and 119 ms at
p95. Every other decade shape is over: `group-2` 187 to 211 ms, `group-1` 272 to 323 ms,
`heavy` 425 to 466 ms, `tag-filter` 550 to 678 ms, and `heavy-grouped` 1.3 to 1.6 s.

**Out of memory.** At A, the century `heavy` and `heavy-grouped` shapes fail every
run. At B, the century `heavy-grouped` shape fails every run, with DuckDB at 366 MB of
its 384 MB. Task 6's memory table put distinct start and end minutes per group at
384 MB, and this shape selects both. The century `heavy` shape ran at B, but needed
more than A's 96 MB. At the current `analytical.conf` setting of 24 MB, a single decade
`group-1` request also failed out of memory (22.8 MiB used), in a check made before the
timed runs.

**Where the time goes.** The slowest shapes are the grouped and filtered ones at
decade and century. The captured decade `group-1` statement shows the cause: its
grouping common table expression reads every `calendar_event_tags` row through
`tag_trees` and `tags`, and only then is the window's events left-joined to the result.
That CTE never filters the links on their `start`, although the analytical copy
carries it. `EXPLAIN` through
pg_duckdb shows that scan with no filter (about 28.3 million rows), but its timings
cover only the Postgres side (execution time 2 ms), and `ducklake.query` accepts only a
`SELECT`, so DuckDB's own profiler was not reached. In one warm psql session on the A
cap, the captured decade `group-1` statement took 131 to 191 ms. Its stages took:
the window alone, 4 to 18 ms; the window's events joined to all links, 103 to 184 ms;
the links joined to the six sign ancestors, 37 to 50 ms. Those stage timings are from
single runs, not the same runs as the table above. The `tag-filter` statement was not
captured, so its cause is not measured.

Not optimized here; the next step would be to filter the links by `start` in the
grouping CTE and to measure that again.
