# enumerrans-api

## Commands

- `nx run enumerrans-api:start` serves the API on port 1607, after `enumerrans-db:start`.
- `nx run enumerrans-api:graphql-schema:write` regenerates `src/schema.gql`.
- `nx run enumerrans-api:vitest` runs the unit and end-to-end tests.

## Stack

- **Schema**: code-first and sorted, and the API builds it in memory at startup without writing a file. The committed `src/schema.gql` is what `nx run enumerrans-api:graphql-schema:write` prints from the resolvers alone, with no database, so web codegen needs no running API; a pull request fails when it is stale.
- **Queries**: `attributes`, `numbers`, `numbersByPath` and `number`. `numbers` runs one analytical statement from `numbers-query` through `AnalyticalIngestService.query`. Until the path is as deep as the grouping, it answers `groups` through `FacetsService`, whose statement's `items` column counts the path's numbers; then it lists numbers, reading fields and tags from Postgres, and `number` reads only Postgres. `numbersByPath` answers what `numbers` does for each of 1 to 32 opened paths, all different and equally deep, several times the page's size at most 25,000 rows, through the same one statement and two Postgres reads; `numbers` is the same read of one path. `attributes` answers from the constants; only when `count` or `isDisabled` is asked does one analytical statement count each value's numbers, and only when a grouping step's `buckets` are asked does a second read every bucket set's, each kept until the DuckLake snapshot changes. A unit test writes `testing/attribute-strips.txt`, which `enumerrans-web` checks its views against.
- **Errors**: `RequestsService.guarded` turns a bad query into `BAD_USER_INPUT` and an unknown slug into `NOT_FOUND`.

## Modules

- `attributes`, `numbers` and `number`: one per query. `facets` reads the headings `numbers` answers. `attributes` offers `@codebase/interface/attributes` types extended there, and lists core's roots, attributes and values (values in tag rank order, which the menus nest by); its strips must match what `numbers-query` accepts, which a unit test calls both to check.
- A row's tags are those `number_tags` links, plus, for each branch selected, the children `tag_trees` puts the number under.
- A root as a grouping facet stands for its groupable attributes, and a number attribute for its first bucket set, once, in `RequestsService`.
- `requests`: the query's validation. Views are the web's alone, so `viewing` is refused. `ANY` on a root is rewritten by `QueryRootsService.expandRootFilters` once parsed, so the limits count the tree as sent.
- `numbers-query`: SQL over the tags, through `QuerySqlGroupingService` and `QuerySqlPaginationService` of `@codebase/persistence`. `NumbersQueryService` compiles a facet of headings and a page of numbers, one statement each. `numbers-check` refuses a bad request in the query's own words; `numbers-map` is the attribute map over the numbers (an attribute's values as `flags`, bucket sets and ranges as `custom`, ranges comparing exact fractions); `numbers-paging` is its `paging`.

## Analytical SQL

Each statement and condition runs on the DuckLake table `enumerrans_analytical.numbers` through `AnalyticalIngestService.query`, and on its Postgres source `enumerrans_analytical.numbers_source`, both aliased `n`; the integration tests compare the two. Every user value is bound.

- pg_duckdb loses a parameter's type in arithmetic and in `in (...)`: bind `$1::text::bigint`, and join `=` with `or`.
- Every condition is true or false, never null, so `not` keeps the numbers without a value.
- A tag is a never-null boolean column of `n`, its slug with `-` as `_`, true for the tag and anything beneath it: never join the tag tables.
- Abundancy bounds compare `abundancy_numerator` and `abundancy_denominator`, never the stored double.
- An attribute lists its values: a filter or path names one, or `other` (holding none of them). A value reads its own column, filled with its descendants' numbers; grouped by, one no number carries reads its children's (`carriedTagsOf`), which its headings share. A disabled one is never a heading.
- A facet's statement has the CTEs `grouping`, `headed` and `metrics` (only with metrics); a page's has `sorting`, then `kept`, `bucketed`, `histogram` and `pagination` for each path. The numbers are scanned once for every path, whose pages alone are joined by `union all` (only `attributes` unions scans, one per bucket set): the total comes from a `left join`, so a page past the end keeps it.
- A page of numbers never takes an `offset`, which orders every number before it (170 ms at 1,000,000): `histogram` counts buckets of the first sort key, which the total reads too, and `pagination` orders only the page's buckets. A bucket holds a run of keys, or one key and a range of numbers; a sort's bucketing must never put a higher key in a lower bucket.
- An attribute's `grouping` sums the numbers by the tag columns read, so headings join a few rows. Each tag column costs about 4 ms at 1,000,000.
- Chosen buckets are joined, never tested with `where`, which runs for every number.
- `sorting` selects only the columns read: all of the wide table costs 344 ms at 1,000,000 numbers.
- `/` divides integers in Postgres but not in DuckDB, and pg_duckdb drops a cast Postgres sees as needless, such as `::bigint` on a bigint quotient: divide an exact multiple as `double precision`, then cast.
- An attribute's values join the summed rows once, matched by `case h."slug" when …`: an `or` of one comparison per child is a quarter slower. Sums are cast to `double precision`, which no bigint sum overflows.
