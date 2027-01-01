# meanderaw-web

**Purpose**: A gallery of the meanders `meanderaw-api` serves, read through the querying strips of `@codebase/presentation`: a list, a grid or a table, filtered, grouped, sorted and paged, with the whole query in the link. Reads the API at `VITE_MEANDERAW_API_URL` (default `http://localhost:8367/graphql`).

`pnpm exec nx run meanderaw-web:start` starts the API and waits for its health
check; the API starts local Postgres first. Migrations and ingestion are separate.
When changing the API port, export `MEANDERAW_API_PORT` in the shell for the health
check and configure the web API URL and CORS origin to match.

## The Page

- **One query**: the strips, the link, the loader and the reads are `presentation`'s. This project holds no strip, pager or filter builder of its own.
- **Composition**: the route reads the query (`useMeandersQuery`) and passes `MeanderResults` into `MeandersPage`, which holds the bar alone: a component drawn inside `QueryBar`'s own element would pass the page's breadth limit, and a component around the bar its depth limit.
- **Catalog**: `toQueryCatalog` builds it once from the API's `attributes`, which the query client asks for once, as a `QueryCatalog`: the rows as the API sends them, roots included, with two changes. A number is typed and compared (its filter sends `IS "4"`), so its values are dropped; a category's values are not selectable, so Select offers attributes alone. Roots, depth and limits are the shared menus'. The source names no attribute or value.
- **Loading**: the route loader starts the `attributes` read and waits for nothing. Until it answers, `useCatalogQuery` names in the bar what the link picked; never hide the bar while something loads.
- **Shell**: the browser hydrates the one page the build drew, at every path, so `__root.tsx` draws the route inside `ClientOnly`; a page in the first render logs a hydration error.
- **Depth**: `toResultsShape` counts a grouped root's facets with `expandFacets`, disabled attributes included, since the API expands a root to them too.
- **Defaults**: a required attribute starts at the API's `defaultFilter` (today `rows` at 4), so no link, view or strip removes it. The default grouping, columns and sort come from the API's flags, are drawn and read, and are never written to the link.
- **Views**: one per value of the attribute grouped by unpicked (today `pattern`), none where there is none. Picking one replaces its filter and keeps every other filter, the grouping and the sort.
- **Repeats**: 1 to 24, 12 by default, kept in the link's `display` as `repeats-<n>`, beside the bar's `compact`. The API draws one repeat (`svg(repeats: 1)`) and `use-meander-drawing` tiles it, so changing repeats asks nothing.
- **Headings with a note** (a pattern, a comparison, a trait, a letter's turning; never a number or Other): the note is drawn through `renderProperties`. `MeanderSample` leads the name with the first meander under the heading, read as a page of one; the query client sends a page's samples as one or two requests, apart from the headings', which wait for none. `PatternEquation` reads the API's `equation` once the heading is open.
- **GraphQL**: documents are in `src/graphql/operations/`; `nx run meanderaw-web:codegen` regenerates the typed documents from the API's committed `src/schema.gql`.
- **Tests**: route tests serve the API with MSW from `testing/meanders-page-api.ts`. Unit tests share a module registry: follow the [shared registry rules](../../common/testing/AGENTS.md#shared-module-registry).
