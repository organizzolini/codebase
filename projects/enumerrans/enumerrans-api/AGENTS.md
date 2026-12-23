# enumerrans-api

## Commands

- `nx run enumerrans-api:start` serves the API on port 1607, after `enumerrans-db:start`.
- `nx run enumerrans-api:graphql-schema:write` regenerates `src/schema.gql`.
- `nx run enumerrans-api:vitest` runs the unit and end-to-end tests.

## Stack

- **Schema**: code-first and sorted, and the API builds it in memory at startup without writing a file. The committed `src/schema.gql` is what `nx run enumerrans-api:graphql-schema:write` prints from the resolvers alone, with no database, so web codegen needs no running API; a pull request fails when it is stale.
- **Queries**: `catalog`, `level`, `numbers` and `number`. Counting, paging and sorting go through `BitmapQueryService` in persistence, which this project configures with `BITMAP_TABLES`; headings order by `HEADING_ORDER` unless a count sort is asked.
- **Errors**: `guarded` in `requests.utilities.ts` turns a bad query into `BAD_USER_INPUT` and an unknown slug into `NOT_FOUND`.

## Modules

- `catalog`, `levels`, `numbers` and `number`: one per query. `SERVED_TAGS` in `catalog.constants.ts` is the only tags the API lists or lets a query select.
- `requests/modules/views`: the named views a query may apply. `cors`: the allowed browser origins.
- `numbers-query`: SQL over the tags, served by no query yet. `FilteringSqlService` selects the `value` of each number a filter and a path keep.

## Analytical SQL

One text runs on Postgres (`enumerrans`) and, through `queryAnalytical`, on DuckLake (`enumerrans_analytical`); its integration tests compare the two. The schema is a parameter of the compiler, and every user value is bound.

- pg_duckdb loses a parameter's type in arithmetic and in `in (...)`: bind `$1::text::bigint`, and join `=` with `or`.
- Every condition is true or false, never null, so `not` keeps the numbers without a value.
- Tag conditions share one aggregate over `number_tags`, a column each, so a large tree reads the links once.
- Abundancy bounds compare `abundancy_numerator` and `abundancy_denominator`, never the stored double.
- A filter may pick only filterable or disabled children; a path may open any direct child or `other`. `other` of a branch numbers carry (`CARRIED_BRANCHES`) keeps only that branch's numbers.
