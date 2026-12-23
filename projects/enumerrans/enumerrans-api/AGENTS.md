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
- `views`: the named views a query may apply. `cors`: the allowed browser origins.
