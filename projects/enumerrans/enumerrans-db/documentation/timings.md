# API timings at 1,000,000 numbers

Measured on 2026-12-23: whole `enumerrans-api` requests over HTTP, timed warm and one at
a time, 25 runs each. Timed that way, every request the web app makes answers in under
100 ms, except a filter that ranges every field at once.

## Machine and limits

A virtual machine with 4 CPUs (Intel Xeon, 2.3 GHz) and 15 GiB, shared with other work.

| Part     | Limits and settings                                                                                                                                                                               |
| -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Postgres | the persistence image, the chart's 3 GiB, 2 CPUs (the chart requests 1 and caps none), `shared_buffers` 256 MB, `duckdb.max_memory` 384, DuckDB 2 and DuckLake 1 threads, 2 for the API's queries |
| API      | one production pod's 1 GiB, and one CPU; production ran three pods then, and runs two now, with no CPU limit                                                                                      |
| Ingest   | the Job's 1,536 MiB, and 1 CPU: 3 min 12 s into an empty database at an earlier 1 GiB Postgres; the copy takes about 20 s                                                                         |

The database is 2.1 GB. One DuckLake copy of the numbers is 44 MB, written as Parquet
version 2, uncompressed. The requests were timed on a copy an ingest had rewritten, as
every copy after the first is: DuckLake then no longer knows that a column has no nulls,
so it reads a column a range covers from end to end instead of skipping the test.

## Requests

A row that names several requests gives the slowest of them, in milliseconds.

| Request                                                                   | Median | p95 |
| ------------------------------------------------------------------------- | ------ | --- |
| One number's page (8 numbers, 6 to 1,000,000)                             | 9      | 12  |
| List: first, middle or last page, 50 or 100 rows                          | 55     | 58  |
| List filtered by tags, a branch or a range                                | 54     | 62  |
| List filtered by a `not` and an `or`                                      | 60     | 71  |
| Sorted by number: first, middle or last page                              | 47     | 55  |
| Sorted by a field, either way, any page                                   | 68     | 81  |
| Sorted by a tag branch, any page                                          | 69     | 74  |
| Sorted and filtered                                                       | 57     | 65  |
| Groups by one tag branch or bucket set                                    | 44     | 48  |
| Groups with 2 metrics, a filter or a sort by count                        | 52     | 65  |
| Two levels of groups, with and without metrics                            | 46     | 51  |
| A group's numbers, to 8 levels deep                                       | 56     | 64  |
| 18 chosen headings, with or without 2 metrics and a filter                | 60     | 79  |
| 64 chosen buckets, 2 metrics                                              | 61     | 70  |
| 18 chosen headings, 2 metrics, 3 ranges                                   | 86     | 99  |
| Every field ranged and six branches picked: list, sort or groups          | 189    | 225 |
| 31 negated ranges, a filter the web app cannot build                      | 171    | 201 |
| 63 ranges joined by `or`, the most the API takes; the web cannot build it | 387    | 416 |

The machine is shared: a second run of the slowest rows came out up to 30% faster.

The first request on a new database connection, such as after the API restarts, took 108
to 163 ms, 25 ms for a number's page: DuckDB starts its instance and reads the DuckLake
catalog then. Requests sent at once queue, since each API process runs one analytical
query at a time:

| At once, 20 rounds               | Median of one request | p95        |
| -------------------------------- | --------------------- | ---------- |
| 5 alike or different, three pods | 59 to 123             | 110 to 249 |
| 10 alike or mixed, three pods    | 109 to 298            | 212 to 528 |
| 5 alike or different, one pod    | 119 to 183            | 210 to 331 |
| 10 alike or mixed, one pod       | 215 to 385            | 394 to 691 |

### What stays over 100 ms

These filters name many columns, and each is read whole: on two threads the database
alone takes 136 to 154 ms for the 14 ranged fields, and 282 ms for the 63 ranges. Also
over 100 ms: a first request on a new connection, and requests queued behind others.

## The shared query builder

Compared on 2026-12-25: the API before and after it built its statements with
`@codebase/persistence`'s query SQL, both serving one local 1,000,000-number database on
a 4-CPU machine. Three runs of 113 requests each, alternating old and new, 7 timed
calls a request. Every result was the same. A row gives the slowest of its requests'
medians of the three runs, in milliseconds.

| Request                                                    | Before | After |
| ---------------------------------------------------------- | ------ | ----- |
| List: first, middle or last page, 50 or 100 rows           | 52     | 58    |
| List filtered by tags, a branch or a range                 | 60     | 64    |
| List filtered by a `not` and an `or`                       | 65     | 74    |
| Sorted by number                                           | 53     | 53    |
| Sorted by a field, either way, any page                    | 74     | 79    |
| Sorted by a tag branch, any page                           | 70     | 73    |
| Sorted and filtered                                        | 60     | 60    |
| Groups by one tag branch or bucket set                     | 54     | 50    |
| Groups with 2 metrics, a filter or a sort by count         | 62     | 77    |
| Two levels of groups                                       | 78     | 75    |
| A group's numbers, to 8 levels deep                        | 44     | 46    |
| 18 chosen headings, with or without metrics                | 65     | 70    |
| 64 chosen buckets                                          | 72     | 60    |
| 18 chosen headings, 2 metrics, 3 ranges                    | 91     | 90    |
| Every field ranged and six branches: list, sort or groups  | 128    | 118   |
| 31 negated ranges                                          | 146    | 130   |
| 63 ranges joined by `or`                                   | 322    | 315   |

Runs differ by up to 25% on this machine. The two rows that rose most, the `not` and
`or` filter and a filtered grouping, were timed again with 40 calls each, old and new
taking turns call by call: 73 and 72 ms, and 74 and 74 ms.

## Two threads

The API's queries run on 2 DuckLake threads. Medians in milliseconds with 1 and 2,
against Postgres on 2 CPUs and on the 1 CPU the chart requests:

| Request                           | 2 CPUs, 1 | 2 CPUs, 2 | 1 CPU, 1 | 1 CPU, 2 |
| --------------------------------- | --------- | --------- | -------- | -------- |
| List, first page                  | 60        | 48        | 60       | 49       |
| Sorted by aliquot sum, first page | 77        | 55        | 75       | 53       |
| 18 chosen headings, 2 metrics     | 93        | 78        | 89       | 59       |
| Every field ranged, first page    | 227       | 163       | 241      | 256      |
| 63 ranges joined by `or`          | 446       | 285       | 437      | 451      |

Peak working set of the 3 GiB Postgres container, with ten sessions each warmed by the 16
heaviest statements, then three at once, one for each pod, while the copy job ran.
Nothing failed and nothing was killed:

| Threads | Peak working set |
| ------- | ---------------- |
| 1       | 713 MiB          |
| 2       | 632 to 694 MiB   |

## How to repeat it

1. Start the persistence image, built by `nx run persistence:postgres-image`, with the
   settings of `analytical.conf` and the limits above.
2. Migrate a database, run `enumerrans-cli ingest` in a `node` container limited as the
   Job is, and wait for the pg_cron job to copy the numbers into DuckLake. Run it twice, so
   the copy is a rewritten one.
3. Run the bundle of `nx run enumerrans-api:bundle` in a `node` container limited as the
   API pod is.
4. Send each request 3 times to warm, then 25 times, 150 ms apart, timing each answer, on
   a machine running nothing else.

### The requests

Each is a `numbers` query, answering headings where it names groups or headings, with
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
