# enumerrans-web

## Commands

- `nx run enumerrans-web:start` serves the app on port 4401 against `VITE_ENUMERRANS_API_URL`.
- `nx run enumerrans-web:codegen` regenerates `src/graphql/generated/` from `enumerrans-api/src/schema.gql`.
- `nx run enumerrans-web:vitest` runs the tests.

## Rules

- The app reads the API in the browser only (`ssr: false`); the query lives in the link.
- The API's queries here are `attributes`, `numbersByPath` and `number`. Read them through `queryApi`, which sends the headings opened together as one operation; the attributes and number pages also go through the router's query client, which keeps them. The number page reads its own `NumberAttributes` document, which asks for no count.
- Views are only this app's: `VIEWS` in `numbers-page.constants.ts`. `toViewed` fills a link's `viewing` in with what the view sets, and `toApiQuery` never sends it.
- The query client also keeps each facet of headings and page of rows, by its query, path and page, so reopening a heading asks nothing.
- The menus read the API's attributes as they are: `numbers-query-bar/numbers-catalog.utilities.ts` only adds each OEIS sequence as a link, and the menus check a link against the same catalog. Add to the `attributes` document what a menu comes to need, never map it here.
- The route loader starts that read and waits for nothing: until it answers, `useCatalogQuery` names in the bar what the link picked. Never hide the bar while something loads.
- The browser hydrates the one page the build drew, at every path, so `__root.tsx` draws the route inside `ClientOnly`; a page in the first render logs a hydration error.
- A root as a grouping facet is several in the results: count depth with `expandFacets`.
- A selected slug is a tag column unless it is a number attribute.
- Menu headings are the API's root names and the default selection its `isSelectingDefault` rows; the site names no attribute but in its views.
- What a view sets, and the default selection, are added for drawing and reading only. `toLinked` keeps a view's name alone in the link, and writes what it set only once the reader changes any of it.
- Table rows are drawn by early returns, since every component's markup is a `div`.
- `MAX_NUMBER` in `number-page.constants.ts` is the not-found bound. It matches `enumerrans-cli`'s default `--max`; change them together.
- Unit tests share a module registry: follow the [shared registry rules](../../common/testing/AGENTS.md#shared-module-registry).
