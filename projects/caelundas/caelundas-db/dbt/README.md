# Rollups with dbt (prototype)

**Question:** can dbt keep rollups that answer any combination of facets, for any
project with Entity-Attribute-Value data, inside Postgres and on its own disk?
**Yes**, for counts, sums, minimums and maximums. Nothing reads these tables yet, and
no cluster runs this.

```bash
nx run caelundas-db:dbt                              # build and test everything
nx run caelundas-db:dbt --args="run --full-refresh"  # rebuild the tables
```

## How it covers every combination

Storing each grouping is not possible: an event has values in about 10 attributes, so
it would add about 5,300 rows, 116 million for one month. Instead, events with exactly
the same values are added up together, since no facet can tell them apart. A query picks
sets of values rather than events, so and, or, not and any number of groupings all work.

| Table in `caelundas_rollups` | One row for each             |
| ---------------------------- | ---------------------------- |
| `facet_entity_sets`          | Event, with its set's id     |
| `facet_sets`                 | Value of each set            |
| `facet_measures`             | Set and month, with measures |

The SQL is in [`persistence/dbt/macros`](../../../common/persistence/dbt/macros) and
names nothing of Caelundas. A project supplies `stg_entities`, `stg_links` and its list
of measures. Enumerrans passed the same test from a scratch project, unchanged.

## What was measured

On 2027-01-02, in the local container (2 CPUs, 3 GB) at the shipped 256 MB cap:

| Data                                | Before                          | After                           |
| ----------------------------------- | ------------------------------- | ------------------------------- |
| Caelundas, a year and a month       | 270,278 events, 3,422,752 links | 62,978 sets, 894,660 set values |
| The same by month, `facet_measures` | 270,218 events                  | 175,802 rows                    |
| Enumerrans, 10,000 numbers          | 92,733 links                    | 183 sets, 1,903 set values      |

Reads of that year, each returning the same rows both ways:

| Query                                                            | Events | Sets   |
| ---------------------------------------------------------------- | ------ | ------ |
| By month and sign                                                | 127 ms | 40 ms  |
| With Mars, without hard aspects, by month, aspect stage and type | 224 ms | 94 ms  |
| By body, aspect nature and aspect stage                          | 284 ms | 180 ms |

The queries on events are plain joins, not the API's tuned statements.

New sets fell from 6,272 in February to 1,987 in December, so sets repeat more the
longer the calendar. By month, each still takes about 13,000 rows.

## dbt v2

v2.0.15 calls its Postgres adapter experimental and refuses it unless
`DBT_ALLOW_EXPERIMENTAL_ADAPTERS=true`, which the Nx target sets. The `ducklake`
materialization works around three faults:

- It commits each statement alone, so the transaction is explicit. Then 2,900 reads
  during 15 replacements all saw every row.
- It leaves a failed model's transaction open, so each model rolls back first.
- It cuts a `$$` block at its first semicolon, so the block is quoted with apostrophes.

## Known limits

- Medians, distinct counts and covered durations do not add up, so they must still read
  the events. So must anything finer than a month, such as a day or an hour.
- Each table commits alone, so a read that joins two during a run can miss a new set.
- Every run replaces every table, even when nothing changed.
- `sqlfluff-lint` fails on this folder: the repository's settings cannot read dbt's
  templates. The `dbt` folders are also missing from `codebase-structure.json`.
