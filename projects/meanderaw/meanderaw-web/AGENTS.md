# meanderaw-web

**Purpose**: A gallery of the meanders `meanderaw-api` serves, read through the querying strips of `@codebase/presentation`: cards or a table, filtered, grouped, sorted and paged, with the whole query in the link. Reads the API at `VITE_MEANDERAW_API_URL` (default `http://localhost:8367/graphql`).

`pnpm exec nx run meanderaw-web:start` starts the API and waits for its health
check; the API starts local Postgres first. Migrations and ingestion are separate.
When changing the API port, export `MEANDERAW_API_PORT` in the shell for the health
check and configure the web API URL and CORS origin to match.

## The Page

- **One query**: the strips, the link, the loader and the reads are `presentation`'s. This project holds no strip, pager or filter builder of its own.
- **Catalog**: `toQueryCatalog` builds it once from the API's `attributes`, which the query client asks for once. A field is a row with a `valueType`, headed by its root's name, offered in the strips its `is…able` flags name; its values are its options, ordered by `parents.order`, a number's named and slugged by the number itself so its filter sends `IS "4"`, and roots are offered nowhere. A chosen heading's dot is sent as `-`. The source names no attribute or value.
- **Defaults**: a required field starts at the API's `defaultFilter` (today `rows` at 4), so no link, view or strip removes it. The default grouping, columns and sort come from the API's flags, are drawn and read, and are never written to the link.
- **Views**: one per value of the attribute grouped by unpicked (today `pattern`), none where there is none. Picking one replaces its filter and keeps every other filter, the grouping and the sort.
- **Repeats**: 1 to 24, 12 by default, kept in the link's `display` as `repeats-<n>`. The API draws one repeat (`svg(repeats: 1)`) and `use-meander-drawing` tiles it, so changing repeats asks nothing.
- **GraphQL**: documents are in `src/graphql/operations/`; `nx run meanderaw-web:codegen` regenerates the typed documents from the API's committed `src/schema.gql`.
- **Tests**: route tests serve the API with MSW from `testing/meanders-page-api.ts`. Unit tests share a module registry: follow the [shared registry rules](../../common/testing/AGENTS.md#shared-module-registry).
