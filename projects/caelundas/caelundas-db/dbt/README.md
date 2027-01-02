# Rollups and history with dbt (prototype)

**Question:** can dbt build stored rollups and history over the caelundas DuckLake
copies, inside Postgres and on its own disk? **Yes, with dbt v1.** Nothing reads
these tables yet, and no cluster runs this.

```bash
nx run caelundas-db:dbt                            # build and test everything
nx run caelundas-db:dbt --args="run --full-refresh"  # rebuild the rollups, never the history
```

A run first calls the existing ingest procedure, so the copies are current, then
writes to the `caelundas_rollups` schema:

| Table               | One row for each                                             |
| ------------------- | ------------------------------------------------------------ |
| `attribute_days`    | Local day and attribute, its ancestors included              |
| `attribute_months`  | Month and attribute, added up from `attribute_days`          |
| `attribute_history` | Change a run found in an attribute's totals, and when it did |

`attribute_history` is only appended to, and no run can recompute its past: it needs
a backup, unlike every other DuckLake table.

## What had to be built

`macros/ducklake.sql` is a materialization, since `dbt-postgres` cannot create a
DuckLake table. It replaces rows by delete and insert in one transaction. The staging
models are ephemeral, never views, since an ingest rebuild drops the copies.

## What was measured

On 2027-01-02, in the local container (2 CPUs, 3 GB) at the shipped 256 MB cap:

| Check                                                | Result                                      |
| ---------------------------------------------------- | ------------------------------------------- |
| A month of real data: 21,869 events                  | 1.2 s of work, about 4 s with dbt's startup |
| That month repeated 70 times: 1.5M events, 19M links | 14 s, the container at 556 MB               |
| A 95-month trend of `body_mars` from the raw copies  | 300 to 311 ms                               |
| The same from `attribute_months`                     | 9 to 10 ms                                  |
| 3,400 reads during three rebuilds                    | Every one saw all the rows                  |
| 13 forced ingests during a 14 s run                  | No failure on either side                   |
| Three runs at once                                   | All succeeded                               |

## dbt v2

v2.0.15 refuses Postgres unless `DBT_ALLOW_EXPERIMENTAL_ADAPTERS=true`. With it, this
project builds and passes in 1 s, but the materialization's statements are not one
transaction: 137 of 4,000 reads found `attribute_days` empty. Adding an explicit
`begin` and `commit` gave 800 reads with none empty.

## Known limits

- Each table commits alone, so `attribute_months` trails `attribute_days` briefly.
- Every run replaces every rollup, even when nothing changed.
- `sqlfluff-lint` fails on this folder: the repository's settings cannot read dbt's
  templates. The `dbt` folder is also missing from `codebase-structure.json`.
