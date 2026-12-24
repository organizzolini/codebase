# API timings at the full draw's size

Measured on 2026-12-24: `meanderaw-api` requests over HTTP, one at a time, each statement
through `queryAnalytical` at 2 DuckDB threads. Times are the median and the slowest of 21 runs.

## Data and limits

1,499,616 meanders, 45,938,832 links and 3,918 attributes: a 16-edge draw copied 48 times.
Postgres ran in the repository's image with production's `analytical.conf` (`shared_buffers`
128 MB, `duckdb.max_memory` 384 MB, DuckLake 1 thread) at 2 CPUs and 3 GB, on a shared virtual
machine with 4 CPUs and 15 GiB. The API had no limit. No request ran out of memory.

## Requests

A `meanders` page is 100 rows and filters by `rows`, every value unless it says otherwise.

| Request                                              | Median | Slowest |
| ---------------------------------------------------- | ------ | ------- |
| Filter only: every `rows`                            | 0.25 s | 0.27 s  |
| Filter only: `rows-4`, then `rows-8`                 | 0.14 s | 0.16 s  |
| Pattern filter: `arcade`                             | 0.16 s | 0.17 s  |
| Pattern filter: any pattern                          | 0.17 s | 0.17 s  |
| Group by pattern                                     | 0.21 s | 0.24 s  |
| Group by comparison                                  | 0.45 s | 0.48 s  |
| Pattern, rows, dot count: headings of level 1        | 0.21 s | 0.24 s  |
| The same: headings of level 2, under Other           | 0.34 s | 0.38 s  |
| The same: headings of level 3                        | 0.28 s | 0.36 s  |
| The same: the meanders three levels deep             | 0.22 s | 0.24 s  |
| 21 conditions on values                              | 0.27 s | 0.36 s  |
| 19 conditions on whole fields, in nine `or`s         | 0.83 s | 1.01 s  |
| Page with three attributes selected                  | 0.39 s | 0.43 s  |
| Sorted by dot count                                  | 0.58 s | 0.72 s  |
| The last page                                        | 0.58 s | 0.66 s  |
| The last page, sorted by dot count                   | 0.95 s | 1.06 s  |
| The last page, eight sort levels                     | 3.40 s | 3.73 s  |
| `attributes`, the first after the copies change      | 0.49 s | 0.59 s  |
| `attributes`, kept                                   | 0.01 s | 0.02 s  |

## Repeating them

Draw 16 edges with `meanderaw-cli` (`DRAW_EDGE_BUDGET=16`) into an empty database, copy the
meanders and their links 48 times with new ids, run the ingest and `ANALYZE`, then time the
requests against `meanderaw-api`.
