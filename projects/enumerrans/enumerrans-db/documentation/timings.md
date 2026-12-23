# API timings at 1,000,000 numbers

Measured on 2026-12-23: whole `enumerrans-api` requests over HTTP, warm, 25 runs each.
Most answer in under 100 ms. The heaviest filters do not.

## Machine and limits

A virtual machine with 4 CPUs (Intel Xeon, 2.3 GHz) and 15 GiB, shared with other work.

| Part     | Limits and settings                                                                                                    |
| -------- | ---------------------------------------------------------------------------------------------------------------------- |
| Postgres | the persistence image, 1 GiB, 2 CPUs, `shared_buffers` 256 MB, `duckdb.max_memory` 96, DuckDB 2 and DuckLake 1 threads |
| API      | the production pod's 384 MiB and half a CPU                                                                            |
| Ingest   | the Job's 1,536 MiB and 1 CPU: 3 min 12 s into an empty database, then 20 s to copy                                    |

The database is 2.3 GB and its DuckLake copy 53 MB.

## Requests

A row that names several requests gives the slowest of them, in milliseconds.

| Request                                                                | Median | p95 |
| ---------------------------------------------------------------------- | ------ | --- |
| Catalog, or the limits                                                 | 6      | 7   |
| One number's page (8 numbers, 6 to 1,000,000)                          | 7      | 8   |
| List: first, middle or last page, 50 or 100 rows                       | 66     | 81  |
| List filtered by tags, a branch or a range                             | 71     | 75  |
| List filtered by a `not` and an `or`                                   | 90     | 95  |
| Sorted by number: first, middle or last page                           | 64     | 66  |
| Sorted by a field, either way, any page                                | 87     | 90  |
| Sorted by a tag branch, any page                                       | 93     | 100 |
| Sorted and filtered                                                    | 85     | 93  |
| Groups by one tag branch or bucket set                                 | 65     | 70  |
| Groups with 2 metrics, a filter or a sort by count                     | 86     | 88  |
| Two levels of groups, with and without metrics                         | 72     | 76  |
| A group's numbers, to 8 levels deep                                    | 83     | 90  |
| 18 chosen headings                                                     | 76     | 79  |
| 18 chosen headings, 2 metrics, with or without a filter                | 95     | 102 |
| 64 chosen buckets, 2 metrics                                           | 84     | 93  |
| 18 chosen headings, 2 metrics, 3 ranges                                | 125    | 141 |
| Every field ranged and six branches picked: list, sort or groups       | 203    | 213 |
| 31 negated ranges, a filter the web app cannot build                   | 226    | 231 |
| 63 ranges joined by `or`, the most the API takes, which the web cannot | 522    | 544 |

A first request after the API restarts took 103 to 154 ms. Of five sent at once, the
median one took 91 to 167 ms and the 95th percentile up to 252 ms: the API runs two
analytical statements at a time.

The requests over 100 ms spend their time reading the columns their filter names: the
14 field columns alone take about 120 ms on DuckLake's one thread.

## How to repeat it

1. Start the persistence image, built by `nx run persistence:postgres-image`, with the
   settings of `analytical.conf` and the limits above.
2. Migrate a database, run `enumerrans-cli ingest` in a `node` container limited as the
   Job is, and wait for the pg_cron job to copy the numbers into DuckLake.
3. Run the bundle of `nx run enumerrans-api:bundle` in a `node` container limited as the
   API pod is.
4. Send each request 3 times to warm, then 25 times, 150 ms apart, timing each answer.
