# API timings at the full draw's size

Measured on 2026-12-25, before each statement read its links once (that took 21 conditions on
values from 1.50 s to 0.35 s on 2026-12-29, and 1,000 answer in 7 to 9 s): `meanderaw-api` requests over HTTP, one at a time, each statement
through `AnalyticalIngestService.query` at 2 DuckDB threads. Times are the median and the slowest of 5 runs,
and of 3 for `attributes`.

## Data and limits

1,499,616 meanders, 45,938,832 links and 3,091 rows of attributes: a 16-edge draw copied 48
times. Postgres ran in the repository's image with production's `analytical.conf`
(`shared_buffers` 128 MB, `duckdb.max_memory` 384 MB, DuckLake 1 thread) on a shared virtual
machine with 4 CPUs and 15 GiB. Neither it nor the API had a limit of its own. No request ran out
of memory.

## Requests

A `meanders` page is 100 rows and filters by `rows`, every value unless it says otherwise.

| Request                                           | Median | Slowest |
| ------------------------------------------------- | ------ | ------- |
| Filter only: every `rows`                         | 0.22 s | 0.24 s  |
| Filter only: `rows` is 4                          | 0.14 s | 0.16 s  |
| Filter only: `rows` is 8                          | 0.18 s | 0.22 s  |
| Filter: every `rows` but 2                        | 0.22 s | 0.24 s  |
| Pattern filter: `arcade`                          | 0.29 s | 0.33 s  |
| Pattern filter: any pattern                       | 0.33 s | 0.37 s  |
| Group by pattern                                  | 0.19 s | 0.20 s  |
| Group by comparison                               | 0.65 s | 0.68 s  |
| Group by dot count                                | 0.38 s | 0.42 s  |
| Pattern, rows, dot count: headings of level 1     | 0.24 s | 0.25 s  |
| The same: headings of level 2, under Other        | 0.25 s | 0.37 s  |
| The same: headings of level 3                     | 0.28 s | 0.29 s  |
| The same: the meanders three levels deep          | 0.35 s | 0.40 s  |
| 21 conditions on values                           | 1.20 s | 1.25 s  |
| Three broad conditions, two of them negated       | 0.90 s | 0.97 s  |
| Page with pattern, trait and dot count selected   | 0.40 s | 0.42 s  |
| Sorted by dot count                               | 0.55 s | 0.56 s  |
| Every measure selected, sorted by dot count       | 4.57 s | 4.66 s  |
| The last page                                     | 0.40 s | 0.42 s  |
| The last page, sorted by dot count                | 1.22 s | 1.29 s  |
| The last page, eight sort levels                  | 3.75 s | 4.21 s  |
| Eight sort levels and 29 ORed values, a late page | 5.19 s | 5.25 s  |
| Eight sort levels over `rows` 8, a late page      | 2.23 s | 2.39 s  |
| Eight sort levels over pattern `arcade`           | 2.12 s | 2.22 s  |
| Sorted by a root of nine fields                   | 1.33 s | 3.12 s  |
| Sorted by the largest root, of twelve fields      | 9.49 s | 9.95 s  |
| `attributes`, the first after the copies change   | 0.99 s | 1.17 s  |
| `attributes`, kept                                | 0.04 s | 0.04 s  |

## Repeating them

Draw 16 edges with `meanderaw-cli` (`DRAW_EDGE_BUDGET=16`) into an empty database, copy the
meanders and their links 48 times with new ids, run the ingest and `ANALYZE`, then time the
requests against `meanderaw-api`.
