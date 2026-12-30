# lexico-api

The GraphQL API behind the Lexico web app: dictionary lexeme lookup, search across Latin forms and English translations, word resolution, literature, and macron handling, all read from the Lexico Postgres through `LexicoDatabaseModule` from `@codebase/lexico-db`.

`pnpm exec nx run lexico-api:start` starts local Postgres and waits for it to be
healthy. It creates a missing `configuration/.env` from the default, without
overwriting an existing file. The API applies pending migrations when it starts;
run ingestion separately.

## Stack

- **GraphQL server**: Apollo Server via `@nestjs/apollo` (`ApolloDriver`).
- **Schema**: code-first and sorted, and the API builds it in memory at startup without writing a file. The committed `src/schema.gql` is what `nx run lexico-api:graphql-schema:write` prints from the resolvers alone, with no database, so web codegen needs no running API; a pull request fails when it is stale.
- **Pagination**: Relay connections built with `@codebase/interface` (`createConnection`, `mapConnection`); see the `write-nestjs` skill's GraphQL reference.
- **Dataloaders**: `dataloader`, request-scoped, so a relation field makes one batched query rather than one per parent.
- **CORS**: `ApiBootstrapModule` (`@codebase/interface`) provides the options the bootstrap enables, from `LEXICO_API_CORS_ORIGINS` (comma separated). No origin is allowed until you list one, so a browser app on another origin is refused by default; `*` allows every origin and suits only a public API.

## Modules

- `dictionary/` — lists, groups, filters and searches the lemmas (`DictionaryService`): `dictionaryFacet` pages a facet's headings and `dictionaryLemmas` a path's lemmas, and `dictionaryFacetByPath` and `dictionaryLemmasByPath` answer the same for each of 1 to 32 opened paths, all different and equally deep, from one analytical statement; its `modules/search-matching` names how a lemma matched (`SearchMatchingService`), and its `modules/macrons` handles Latin vowel-length marks (`MacronsService`).
- `health/` — the health check query (`HealthService`).
- `lexemes/` — dictionary lexeme lookup queries (`LexemesService`).
- `literature/` — author, text, line, and token literature resolution (`LiteratureService`). The library's queries are under `modules/library/modules/`:
  - `library-attributes/` — lists what a query can name, its values read from `lexico_analytical` (`LibraryAttributesService`).
  - `library-requests/` — checks a query and runs its statement (`LibraryRequestsService`), over the map in its `modules/library-map` that says how the shared query builder filters, groups, sorts and shows each attribute (`LibraryMapService`).
  - `library-facets/` — answers a facet's headings with their metrics and properties, for one opened path or several (`LibraryFacetsService`).
  - `library-texts/` — pages the texts with the attributes selected, for one opened path or several (`LibraryTextsService`): its `modules/library-selection` says which to show (`LibrarySelectionService`), and its `modules/library-matching` where a search is in them (`LibraryMatchingService`).
- `pagination/` — pages a filtered query into a Relay connection for literature (`PaginationService`).
- `queries/` — checks a query against any set of attributes (`QueriesService`); its `modules/query-filters` reads a filter tree (`QueryFiltersService`), and its `modules/query-errors` builds the refusals (`QueryErrorsService`).
- `words/` — resolves surface Latin words to their lexical and morphological mapping (`WordsService`).
