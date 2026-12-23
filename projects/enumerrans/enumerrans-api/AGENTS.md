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
- `numbers-query`: SQL over the tags, served by no query yet. `FilteringSqlService` compiles a filter and a path into a condition on a number `n`.

## Analytical SQL

A condition runs on the DuckLake table `enumerrans_analytical.numbers` through `queryAnalytical`, and on its Postgres source `enumerrans_analytical.numbers_source`, both aliased `n` by the caller; its integration tests compare the two. Every user value is bound.

- pg_duckdb loses a parameter's type in arithmetic and in `in (...)`: bind `$1::text::bigint`, and join `=` with `or`.
- Every condition is true or false, never null, so `not` keeps the numbers without a value.
- A tag is a never-null boolean column of `n`, its slug with `-` as `_`, true for the tag and anything beneath it: never join the tag tables.
- Abundancy bounds compare `abundancy_numerator` and `abundancy_denominator`, never the stored double.
- A filter may pick only filterable or disabled children; a path may open any direct child or `other`. `other` of a branch numbers carry (`CARRIED_BRANCHES`) keeps only that branch's numbers.
