# Rollups with dbt (prototype)

**Question:** can dbt keep rollups that any project with Entity-Attribute-Value data
can share, inside Postgres and on its own disk? **Yes**, for counts, sums, minimums
and maximums. Nothing reads these tables yet, and no cluster runs this. Which of them
are worth keeping is still being measured.

```bash
nx run caelundas-db:dbt                              # build and test everything
nx run caelundas-db:dbt --args="run --full-refresh"  # rebuild the tables
nx run caelundas-db:dbt-format:write                 # format the SQL
nx run caelundas-db:dbt-lint                         # compile and lint it, without a database
```

## Choosing what is rolled up

The `facets` list in [dbt_project.yml](dbt_project.yml) names each attribute to roll up.
An attribute may name the `rollups` that keep it; without that, every one does. An
attribute not listed is in none, so a query on it reads the links.

| Table in `caelundas_rollups` | One row for each                                            |
| ---------------------------- | ----------------------------------------------------------- |
| `event_facets`               | Event, with a column for each attribute                     |
| `event_days`                 | Start day, end day and combination of values                |
| `event_days_no_body`         | The same without bodies, to measure what keeping them costs |
| `event_months`               | Start month, end month and combination of values            |

The SQL is in [`persistence/dbt/macros`](../../../common/persistence/dbt/macros) and
names nothing of Caelundas. A project supplies its entities, links and attribute values,
its list of facets, and its measures.

## What was measured

Rows for 2026, which has 248,461 events:

| Rolled up by start, end and | By day  | By month |
| --------------------------- | ------- | -------- |
| Nothing else                | 7,819   | 154      |
| Bodies                      | 129,873 | 23,422   |
| Every listed attribute      | 210,545 | 68,664   |
| Every listed one but bodies | 55,940  | 6,246    |

One extra attribute at a time beside the bodies takes more rows than the events:
1,424,820 by day.

## dbt v2

v2.0.15 calls its Postgres adapter experimental and refuses it unless
`DBT_ALLOW_EXPERIMENTAL_ADAPTERS=true`, which the Nx targets set. The `ducklake`
materialization works around three faults:

- It commits each statement alone, so the transaction is explicit.
- It leaves a failed model's transaction open, so each model rolls back first.
- It cuts a `$$` block at its first semicolon, so the block is quoted with apostrophes.

## Known limits

- Medians, distinct counts and covered durations do not add up, so they must still read
  the events.
- Every run replaces every table, even when nothing changed. Each commits alone.
- `dbt-lint` does not catch a wrong column or type. Only a build against Postgres does,
  and CI does not run one.
