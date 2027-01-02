# Rollups with dbt (prototype)

**Question:** can dbt keep rollups that any project with Entity-Attribute-Value data
can share, inside Postgres and on its own disk? **Yes**, for counts, sums, minimums
and maximums. Nothing reads these tables yet, and no cluster runs this.

```bash
nx run caelundas-db:dbt                              # build and test everything
nx run caelundas-db:dbt --args="run --full-refresh"  # rebuild the tables
nx run caelundas-db:dbt-format:write                 # format the SQL
nx run caelundas-db:dbt-lint                         # compile and lint it, without a database
```

## Choosing what is rolled up

The `facets` list in [dbt_project.yml](dbt_project.yml) names each attribute to roll up.
An attribute may name the `rollups` that keep it; without that, every one does. An
attribute not listed is in none, so a query on it reads the links. `event_facets` always
keeps every listed attribute, since the others are built from it.

| Table in `caelundas_rollups` | One row for each                                 |
| ---------------------------- | ------------------------------------------------ |
| `event_facets`               | Event, with a column for each attribute          |
| `event_days`                 | Start day, end day and combination of values     |
| `event_months`               | Start month, end month and combination of values |
| `event_years`                | Start year, end year and combination of values   |
| `body_days`                  | Row of `event_days` and each of its bodies       |
| `body_months`                | Row of `event_months` and each of its bodies     |

The body tables are sorted by body, so a read of one body skips the rest. An event with two
bodies is in them twice, so a read of several bodies, or of none, needs the event tables.

The SQL is in [`persistence/dbt/macros`](../../../common/persistence/dbt/macros) and
names nothing of Caelundas. A project supplies its entities, links and attribute values,
its list of facets, and its measures.

## What was measured

On 2027-01-02, in the local container (2 CPUs, 3 GB) at the shipped 256 MB cap, over
2023 to 2032: 2,492,247 events and 31,660,315 links. Production holds 2023 to 2030; the
last two years were computed locally. Everything builds and passes its tests in under two
minutes, 42 seconds of them `body_days`.

| Table          | Rows      |
| -------------- | --------- |
| `event_facets` | 2,492,247 |
| `event_days`   | 2,113,944 |
| `event_months` | 692,309   |
| `event_years`  | 195,848   |
| `body_days`    | 4,555,642 |
| `body_months`  | 1,575,259 |

The website's own grouped reads were recorded and replayed, through the API over HTTP
and as plain SQL on each table. Every answer matched. Medians of the 25 reads all three
tables can answer:

| Dates     | API      | `event_facets` | `event_days` | `event_months` |
| --------- | -------- | -------------- | ------------ | -------------- |
| Ten years | 1,546 ms | 89 ms          | 82 ms        | 46 ms          |
| One year  | 249 ms   | 27 ms          | 24 ms        | 15 ms          |
| One month | 184 ms   | 16 ms          | 15 ms        | 12 ms          |

Of 68 different grouped reads, `event_facets` answers 48, `event_days` 32 and
`event_months` 25. The adding up saves little because events seldom share every value:
without bodies, days would take 289,755 rows, but every read the rollups can answer
uses bodies.

The recorded reads all choose ten bodies, so the other tables were measured apart, in SQL
alone. Every answer matched `event_facets`. Medians over ten years, each row on the reads
its table can answer, of 48:

| Reads               | Table         | Answers | It    | `event_facets` | `event_months` |
| ------------------- | ------------- | ------- | ----- | -------------- | -------------- |
| As recorded         | `event_years` | 19      | 21 ms | 95 ms          | 52 ms          |
| Changed to one body | `body_days`   | 22      | 4 ms  | 107 ms         | 49 ms          |
| Changed to one body | `body_months` | 16      | 4 ms  | 109 ms         | 49 ms          |

Body tables holding fewer attributes were tried too: they answered 1 to 8 of the reads, no
faster than `event_months` by month.

## dbt v2

v2.0.15 calls its Postgres adapter experimental and refuses it unless
`DBT_ALLOW_EXPERIMENTAL_ADAPTERS=true`, which the Nx targets set. The `ducklake`
materialization works around three faults:

- It commits each statement alone, so the transaction is explicit.
- It leaves a failed model's transaction open, so each model rolls back first.
- It cuts a `$$` block at its first semicolon, so the block is quoted with apostrophes.

## Known limits

- The copies the models read come from `AnalyticalIngestService`, which writes each table
  in one statement. At ten years that runs out of its 256 MB, every minute, and the
  copies go stale. Written a year at a time, as here, they took about 40 s at 256 MB.
- Medians, distinct counts and covered durations do not add up, so they must still read
  the events.
- Every run replaces every table, even when nothing changed. Each commits alone, so an
  ingest during a run can leave the tables, or a test, one copy apart.
- The tests compare each attribute value's count, and each key's measures. Two events that
  swapped values would pass. The body tables' tests compare each body's count alone.
- `dbt-lint` does not run what only a build does: a wrong column or type, the `ducklake`
  materialization, and the query in `start_years`. CI does not run a build.
