# API timings at 1,000,000 numbers

Measured on 2026-12-23: whole `enumerrans-api` requests over HTTP, warm, 25 runs each.
Every request the web app makes answers in under 100 ms, except a filter that ranges
every field at once.

## Machine and limits

A virtual machine with 4 CPUs (Intel Xeon, 2.3 GHz) and 15 GiB, shared with other work.

| Part     | Limits and settings                                                                                                                             |
| -------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| Postgres | the persistence image, 1 GiB, 2 CPUs, `shared_buffers` 256 MB, `duckdb.max_memory` 96, DuckDB 2 and DuckLake 1 threads, 2 for the API's queries |
| API      | the production pod's 384 MiB and half a CPU                                                                                                     |
| Ingest   | the Job's 1,536 MiB and 1 CPU: 3 min 12 s into an empty database, then 20 s to copy                                                             |

The database is 2.1 GB. One DuckLake copy of the numbers is 44 MB, written as Parquet
version 2, uncompressed. The requests were timed on a copy an ingest had rewritten, as
every copy after the first is: DuckLake then no longer knows that a column has no nulls,
so it reads a column a range covers from end to end instead of skipping the test.

## Requests

A row that names several requests gives the slowest of them, in milliseconds.

| Request                                                                   | Median | p95 |
| ------------------------------------------------------------------------- | ------ | --- |
| Catalog, or the limits                                                    | 5      | 7   |
| One number's page (8 numbers, 6 to 1,000,000)                             | 6      | 7   |
| List: first, middle or last page, 50 or 100 rows                          | 44     | 48  |
| List filtered by tags, a branch or a range                                | 50     | 57  |
| List filtered by a `not` and an `or`                                      | 55     | 60  |
| Sorted by number: first, middle or last page                              | 44     | 51  |
| Sorted by a field, either way, any page                                   | 63     | 71  |
| Sorted by a tag branch, any page                                          | 63     | 68  |
| Sorted and filtered                                                       | 53     | 59  |
| Groups by one tag branch or bucket set                                    | 46     | 66  |
| Groups with 2 metrics, a filter or a sort by count                        | 55     | 69  |
| Two levels of groups, with and without metrics                            | 47     | 51  |
| A group's numbers, to 8 levels deep                                       | 48     | 50  |
| 18 chosen headings, with or without 2 metrics and a filter                | 57     | 68  |
| 64 chosen buckets, 2 metrics                                              | 47     | 49  |
| 18 chosen headings, 2 metrics, 3 ranges                                   | 65     | 68  |
| Every field ranged and six branches picked: list, sort or groups          | 145    | 163 |
| 31 negated ranges, a filter the web app cannot build                      | 124    | 140 |
| 63 ranges joined by `or`, the most the API takes; the web cannot build it | 291    | 314 |

The first request on a new database connection, such as after the API restarts, took 95
to 170 ms, 20 ms for a number's page: DuckDB starts its instance and reads the DuckLake
catalog then. Requests sent at once queue, as the API's pod has half a CPU:

| At once, 20 rounds    | Median of one request | p95        |
| --------------------- | --------------------- | ---------- |
| 5 alike, or different | 69 to 118             | 118 to 211 |
| 10 alike, or mixed    | 106 to 212            | 247 to 402 |

### What stays over 100 ms

These filters name many columns, and each is read whole: the database alone takes 112 to
123 ms for the 14 ranged fields, and 215 ms for the 63 ranges, on two threads.

## Memory with two threads

The API's queries run on 2 DuckLake threads. Peak working set of the 1 GiB Postgres
container, with ten sessions each warmed by the 16 heaviest statements; nothing failed and
nothing was killed. The API itself runs 2 analytical statements at a time.

| Heavy statements at once  | 1 thread | 2 threads |
| ------------------------- | -------- | --------- |
| 2, while the copy job ran | 681 MiB  | 723 MiB   |
| 10, without the copy job  | 467 MiB  | 569 MiB   |

With 2 threads, 10 at once while the copy job ran peaked at 552 MiB.

## How to repeat it

1. Start the persistence image, built by `nx run persistence:postgres-image`, with the
   settings of `analytical.conf` and the limits above.
2. Migrate a database, run `enumerrans-cli ingest` in a `node` container limited as the
   Job is, and wait for the pg_cron job to copy the numbers into DuckLake. Run it twice, so
   the copy is a rewritten one.
3. Run the bundle of `nx run enumerrans-api:bundle` in a `node` container limited as the
   API pod is.
4. Send each request 3 times to warm, then 25 times, 150 ms apart, timing each answer.

### The requests

Each is a `numbers` query, or a `level` query where it names groups or headings, with
pages of 50 unless said. "Metrics" are `mean-divisor-sum` and `mean-aliquot-sum`; a range is
`BETWEEN` its two ends, "" for none.

| Row               | `QueryInput`                                                                                                                                                                                                    |
| ----------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Pages             | 1, 10,000 and 20,000; 10,000 of 100                                                                                                                                                                             |
| Tags, branch      | `primality` `prime`; composite, abundant and untouchable; four children of `perfection`                                                                                                                         |
| Range             | `divisor-sum` 1000 to 2000000                                                                                                                                                                                   |
| `not` and `or`    | not `aliquot-fate` `terminates`, or `abundancy` 1.5 to 2.5, or `aliquot-length` 10 to ""                                                                                                                        |
| Sorts             | `value`, `aliquot-sum`, `abundancy`, `divisor-count`, `aliquot-length`; `magnitude`, `abundance`, `quasi-abundance`                                                                                             |
| Sorted, filtered  | `abundance` `deficient`, by `aliquot-sum`, page 5,000                                                                                                                                                           |
| Groups            | `primality`, `perfection`, `aliquot-fate`, `magnitude`, `friendliness`, `divisor-count-by-10`, `abundancy-by-0-1`, `aliquot-sum-by-magnitude`, `aliquot-length-by-10`                                           |
| Two levels        | `primality` then `perfection` under `composite`                                                                                                                                                                 |
| 8 levels          | path `composite`, `abundant`, `touchable`, `quasi-touchable`, `solitary`, `terminates`, divisor count 10, abundancy 2; 100 rows                                                                                 |
| 18 headings       | every child of `perfection` and `other`, chosen under a `perfection` group                                                                                                                                      |
| 64 buckets        | `abundancy-by-0-1` 1.0 to 7.3 chosen, 100 rows                                                                                                                                                                  |
| 3 ranges          | `abundancy` 1 to "", `divisor-count` 2 to "", `aliquot-sum` 1 to ""                                                                                                                                             |
| Every field       | each of the 14 fields 0 to 1000000000, and every value of `primality`, `abundance`, `aliquot-fate`, `touchability`, `quasi-touchability`, `friendliness`; list, by `aliquot-sum` last page, `perfection` groups |
| 31 negated ranges | not `abundancy` from 5.00, 5.01 and on to 5.30, joined by `and`                                                                                                                                                 |
| 63 ranges         | `abundancy` 1.00 to 1.005, 1.01 to 1.015 and on, joined by `or`                                                                                                                                                 |
