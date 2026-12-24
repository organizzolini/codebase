# enumerrans-web

## Commands

- `nx run enumerrans-web:start` serves the app on port 4401 against `VITE_ENUMERRANS_API_URL`.
- `nx run enumerrans-web:codegen` regenerates `src/graphql/generated/` from `enumerrans-api/src/schema.gql`.
- `nx run enumerrans-web:vitest` runs the tests.

## Rules

- The app reads the API in the browser only (`ssr: false`); the query lives in the link.
- Read the API through `queryApi`; the catalog, limits and number pages also go through the router's query client, which keeps them.
- A page of results remembers its reads (`ResultsContext`), so reopening a heading asks nothing.
- `useApiRead` keeps the last answer only for another page of the same query.
- `numbers-query-bar/numbers-catalog.utilities.ts` maps the catalog once. Menus draw `toMenuCatalog`, and links are checked against a wider one, which knows every branch and tag.
- A selected slug is a tag column when the catalog lists it as a tag, whatever its menu heading.
- The view's or default selection is added for drawing and reading only; never write it to the link.
- Table rows are drawn by early returns, since every component's markup is a `div`.
- `MAX_NUMBER` in `number-page.constants.ts` is the not-found bound. It matches `enumerrans-cli`'s default `--max`; change them together.
- Unit tests share a module registry: follow the [shared registry rules](../../common/testing/AGENTS.md#shared-module-registry).
