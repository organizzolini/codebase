# Analytical tables

What the Postgres schema keeps for reads after `1798200000000` dropped the metrics
facts: the event rows, their local time, the tag trees, and the DuckLake copies.

## Event local time

`calendar_events` stores `start` and `end` as `timestamptz`, with the zone in
`timezone`. Three generated columns hold the local time, declared on the entity with
`generatedType: "STORED"` and `insert: false, update: false`:

- `start_local_day`, `date`: `(start at time zone timezone)::date`
- `end_local_day`, `date`: `(end at time zone timezone)::date`
- `start_local_hour`, `smallint`: `extract(hour from start at time zone timezone)`, null for an
  [open start](../AGENTS.md#open-edges)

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
`1798100000000`. A migration that changes one of their columns changes the copy too.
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

**B's cap is the shipped one:** `analytical.conf` sets 384 MB, in a 3 GB pod that
holds a query from each of the API's replicas. A shipped until then; a century
`heavy` or `heavy-grouped` request runs out of memory there.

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

**Does a decade view meet 100 ms?** No, in neither configuration, before or after the
change below. The lightest decade request, `events`, is 104 ms (A) and 101 ms (B) at the
median, and 116 and 119 ms at p95. Every other decade shape is over: `group-2` 187 to
211 ms, `group-1` 272 to 323 ms, `heavy` 425 to 466 ms, `tag-filter` 550 to 678 ms, and
`heavy-grouped` 1.3 to 1.6 s.

**Out of memory.** In these first timings, at A, the century `heavy` and `heavy-grouped`
shapes fail every run. At B, the century `heavy-grouped` shape fails every run, with
DuckDB at 366 MB of its 384 MB. Task 6's memory table put distinct start and end minutes
per group at 384 MB, and this shape selects both. The century `heavy` shape ran at B,
but needed more than A's 96 MB. At 24 MB, the `analytical.conf` setting then, a
single decade `group-1` request also failed out of memory (22.8 MiB used), in a check
made before the timed runs. 96 MB shipped next, then 384 MB.

**Where the time went.** The captured decade `group-1` statement read every
`calendar_event_tags` row through `tag_trees` and `tags`, and only then left-joined the
window's events. It never filtered the links on their `start`, although the analytical
copy carries it.

### After restricting the links by start

The grouping and `progressive` relations now keep only the links whose `start` lies
between the first and last matched `start`, as a scalar subquery. In one warm `psql`
session on the B cap, the decade `group-1` statement fell from about 152 to 86 ms, and
the same statement over one year from 91 to 19 ms. Literal bounds were no more than
10 ms faster, so the subquery stays.

The whole benchmark was run again the same day on a fresh load, on the same machine.
Median / p95 of the warm runs:

| Candidate | Window | Shape | Before (ms) | After (ms) |
| --- | --- | --- | --- | --- |
| A | decade | events | 104 / 116 | 104 / 118 |
| A | decade | tag-filter | 678 / 745 | 675 / 695 |
| A | decade | group-1 | 323 / 347 | 233 / 282 |
| A | decade | group-2 | 211 / 230 | 215 / 230 |
| A | decade | heavy | 466 / 479 | 492 / 508 |
| A | decade | heavy-grouped | 1649 / 1729 | 1084 / 1140 |
| A | century | events | 457 / 472 | 435 / 458 |
| A | century | tag-filter | 3834 / 4141 | 2405 / 4163 |
| A | century | group-1 | 2139 / 3782 | 1892 / 3695 |
| A | century | group-2 | 1915 / 3831 | 1802 / 3823 |
| A | century | heavy | failed | failed |
| A | century | heavy-grouped | failed | failed |
| B | decade | events | 101 / 119 | 106 / 123 |
| B | decade | tag-filter | 550 / 578 | 536 / 564 |
| B | decade | group-1 | 272 / 285 | 194 / 225 |
| B | decade | group-2 | 187 / 203 | 185 / 195 |
| B | decade | heavy | 425 / 431 | 415 / 458 |
| B | decade | heavy-grouped | 1316 / 1468 | 887 / 906 |
| B | century | events | 433 / 472 | 436 / 448 |
| B | century | tag-filter | 1699 / 1930 | 1802 / 2096 |
| B | century | group-1 | 1352 / 1373 | 1413 / 1473 |
| B | century | group-2 | 1552 / 1573 | 1584 / 1666 |
| B | century | heavy | 2670 / 2805 | 2686 / 2766 |
| B | century | heavy-grouped | failed | 8658 / 9138 |

**The decade view is still not under 100 ms.** The lightest request, `events`, which
reads no tag link for its count, is 104 ms (A) and 106 ms (B) at the median. `group-1`
fell to 233 ms (A) and 194 ms (B), and `heavy-grouped` to 1084 and 887 ms. A request
runs several statements, so it takes longer than the one statement above. The
year `group-1` request is now 88 ms (A) and 90 ms (B), and year `heavy-grouped` 284 and
295 ms. The century window covers every link, so it gains nothing there, but century
`heavy-grouped` at B now succeeds (8.7 s), where it ran out of memory on every run
before. Century `heavy` and `heavy-grouped` still fail at A.

Not restricted: the tag filter's link subquery, the tag facets, the tag sort and the
distinct tag counts still read links without a `start` range.

### After more threads, a fixed zone, and the tag graph in two queries

Measured on 2026-12-24 on 5,000,000 events and 28.3 million tag links, with Postgres at the
pod's 3 GB and the node's 4 CPUs, on a 4 CPU virtual machine that also ran the API. Postgres
was 18.7 with pg_ducklake 1.2.0 from its public image, not the shipped 18.4 with 1.1.0, so
compare the columns with each other, not with the tables above. Warm medians of 6 requests
at the 384 MB cap, in milliseconds:

| Shape | Year, before | Year, after | Decade, before | Decade, after |
| --- | --- | --- | --- | --- |
| events | 153 | 62 | 198 | 66 |
| tag-filter | 163 | 93 | 339 | 167 |
| group-1 | 164 | 87 | 327 | 180 |
| group-2 | 207 | 149 | 594 | 318 |
| group-days | 310 | 246 | 892 | 506 |
| heavy | 186 | 106 | 779 | 353 |
| heavy-grouped | 246 | 157 | 1356 | 590 |

- **Zone.** Each request scanned every event for the most common zone, about 45 ms. All are in
  New York's, so the API no longer looks.
- **Tag graph.** Each request read it with two queries a root, in turn; it now takes two.
- **Threads.** Four DuckLake threads for a read bounded to ten years, and two for any other,
  instead of one. On three or four the century `heavy-grouped` read runs out of memory, at
  384 MB and at 512 MB. It took 21 s on one thread and 15 s on two.
- **At once.** With four API processes always busy on decade reads, none failed. Four threads
  against two made `heavy` and `heavy-grouped` 18 to 20% faster, `events`, `tag-filter` and
  `group-1` 8 to 13% slower, and peaked at 925 MB in the pod against 835 MB.
- **Tag facets.** A year took 0.1 s and a decade 0.6 s. With no dates they took 11 s on two
  threads and 19 s on one. Over the whole century they run out of memory on either.
