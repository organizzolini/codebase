# lexico-web

Latin word lookup, searching Latin and English at once, over the `lexico-api` GraphQL API.

`pnpm exec nx run lexico-web:start` starts the API and waits for its health
check; the API starts local Postgres first and applies pending migrations as it
starts. Ingestion is separate.
When changing the API port, export `LEXICO_API_PORT` in the shell for the health
check and configure the web API URL and CORS origin to match.

## Data

`/dictionary` reads its catalog with `src/components/dictionary-page/dictionary-page.utilities.ts`, which its route loader in `src/routes/dictionary/route.tsx` calls through the query client, and its facets, rows and forms with `useDictionaryReads` and `useFormLoader`, beside the components that show them. `/` redirects to it. Link to a search as `/search` with `query`: that route reads the catalog, builds the search from the attributes that name a `searchOperator`, and redirects to `/dictionary`. The default columns and sort come from the same attributes (`isSelectingDefault`, `isSortingDefault`), so never list an attribute's slug for them in `src/`. `/library` works the same way over texts: its loader reads the catalog with `src/components/library-page/library-page.utilities.ts`, and `useLibraryReads` reads its facets and rows. Link to a search of it with `toLibrarySearch`; its search middleware drops what no query names, so an old link opens the default page. `useLibraryReads` drops `works` from a work's heading and all under it, where it is always 1. Named routes sit in folder routes (`src/routes/<name>/route.tsx`, or `src/routes/texts/$slug.tsx`) beside their integration tests. There is no `src/modules/` here: code lives in the route, in `src/components/` (a page component, such as `dictionary-page`, `library-page` and `reader`, nests its children under `components/` and its hooks under `hooks/`, and a hook several components share sits under the heaviest user), or in a generated module.

The site builds as a static single-page app: no server functions, no server rendering of pages, and no code that runs on a server. Only the shell, `dist/client/index.html`, is rendered ahead of time, by the build, and the browser hydrates that one page at every path: `__root.tsx` therefore draws everything inside `ClientOnly`, so nothing in the shell depends on the address. `lexico-web:preview` answers as the deployed site does, a file as itself and every other path with the shell, through the `static-preview` plugin in `configuration/vite.config.mts`; on its own, TanStack Start's preview renders each page on a server.

The dictionary page reads through the shared query client of `@codebase/presentation`, which `getRouter()` puts in the router's context; its route loader starts the catalog's read and waits for nothing, as the page draws its query bar from the link meanwhile (`useCatalogQuery`). So the title and the history take the searched text from the link alone (`findSearch`). Every page reads with `readApi` (`lexeme-card.utilities.ts`), which adds a time limit, honors the caller's signal and puts a failure in words a reader may see; a route loader passes its `abortController.signal`, and a component that reads aborts as it unmounts. It posts to `VITE_LEXICO_API_URL`, read at build time, and `vite.config.mts` fails a build given a bad one, by the same `lexicoApiUrlSchema` (`src/lexico-web.constants.ts`, which Node loads, so it imports only `zod/mini`). A link's input is checked by the route's `validateSearch`, not again by the read.

A route whose read fails shows `route-failure`, the router's default, unless it has its own `errorComponent`; only an `ApiError`'s words reach the reader.

A route whose loader waits for a read has a `pendingComponent`, the centered spinner; the dictionary's and the library's wait for none, so that their query bars always show. `__root.tsx` lets it show only on the way to another page: a change within a page, such as to another line of a text, keeps the page until the new answer arrives.

## Tests

Unit tests share a module registry: follow the [shared registry rules](../../common/testing/AGENTS.md#shared-module-registry).

## Layout

The root route lays every page out in the shared sidebar, and `src/styles/application.css` layers this application's accent color over the shadcn tokens that `@codebase/presentation` ships. Import shared UI from `@codebase/presentation` rather than duplicating it; see its AGENTS.md for what it holds.
