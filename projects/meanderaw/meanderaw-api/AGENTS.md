# meanderaw-api

**Purpose**: Serve the meanders `meanderaw-cli` writes to the Meanderaw Postgres over GraphQL, reading them through `MeanderawDatabaseModule` from `@codebase/meanderaw-db` and drawing them through `@codebase/meanderaw-core`. Runs locally on `MEANDERAW_API_PORT` (default 8367).

```bash
nx run meanderaw-api:start
```

Startup ensures local Postgres is healthy and creates a missing
`configuration/.env` from the default, without overwriting an existing file.
The API applies pending migrations at start (`nx run meanderaw-db:migration:run` does so by hand); ingestion stays separate.

- **Schema**: code-first and sorted, and the API builds it in memory at startup without writing a file. The committed `src/schema.gql` is what `nx run meanderaw-api:graphql-schema:write` prints from the resolvers alone, with no database, so web codegen needs no running API; a pull request fails when it is stale.
- **Database**: Postgres through `MeanderawDatabaseModule` (`@codebase/meanderaw-db`); services read it through TypeORM repositories

```text
src/meanderaw-api.ts
  └─ bootstrapApi({ applicationModule: MeanderawApiModule })
       ├─ GraphQLModule.forRoot(ApolloDriver)
       ├─ MeanderawDatabaseModule
       ├─ AttributesModule → AttributesResolver → AttributesService
       ├─ EquationsModule → EquationsResolver → EquationsService
       ├─ MeandersQueryModule → MeandersQueryResolver → MeandersQueryService
       └─ MeandersModule → MeandersResolver → MeandersService
```

```text
src/
  meanderaw-api.ts            # Bootstrap — do not modify
  meanderaw-api.module.ts     # Root module
  meanderaw-api.constants.ts  # environmentSchema
  modules/
    attributes/               # `attributes`: every attribute with its count, and the limits
    equations/                # `equation`: what defines a combined attribute, as text
      modules/
        equation-text/        #   writes a stored tree as text
    meanders-query/           # `meanders`, `meandersByPath`: pages of meanders by their attributes
      modules/
        meanders-check/       #   refuses a filter no statement answers
        meanders-headings/    #   what a path opens, and a facet's headings
        meanders-map/         #   where each attribute is stored
        query-lookup/         #   the attributes a query names
    meanders/                 # The `Meander` type and `Meander.svg`
      meanders.entities.ts    #   MeanderEntity and MeanderAttributeEntity
      meanders.service.ts     #   SVG drawing
testing/
  attribute-seed.ts           # Writes attributes and links meanders to them
  meanderaw-application.ts    # Serves modules over HTTP from a migrated, seeded Postgres
  golden-svg.ts               # The SVG the CLI draws for two Codes, one with dots
```

Scaffold with the `nestjs-service-module` template, then add the resolver and entities, and register top-level feature modules in `meanderaw-api.module.ts`. Group a module's GraphQL entities, inputs and enums in its `<module>.entities.ts` file; constants files hold only `const` declarations, including Zod schemas.

## Attributes

`attributes`, `equation` and `meanders` read the DuckLake copies (`meanderaw_analytical`) through `AnalyticalIngestService.query`, at `ANALYTICAL_QUERY_THREADS` (2), so a write to the database shows after the next ingest, within about a minute. Every statement carries the sort it ends in, down to a unique column.

A root heads fields, and a field has values, whose `parent` it is: three levels and no more. A value is linked to meanders in `meander_attributes`; a field and a root are not. The answer lists each root before its fields and each field before its values, in rank order, and `parents` names what each row is under.

- **Kinds**: a row is a `root`, an `attribute` or a `value`, worked out in `ATTRIBUTE_KIND_SQL` alone; code reads the kind, never a missing parent. A root has no parent, and a filter or selection naming one is refused; an attribute has a `value_type`, the answer's `valueType`, `NUMBER` or `CATEGORY`, null otherwise. A root has no `count` and is never disabled.
- **Limits**: `sortingAttributes` is `SORTING_MAXIMUM_ATTRIBUTES`, so a menu can refuse a second root before the API does.
- **Shape**: every field of the shared `Attribute` is answered. A value's `parents.order` is its place among its field's values, from 1, in the answer's order: by stored rank (a letter's turnings; 0 otherwise), number, then slug. `defaultFilter` is null without a `default_value`, else `IS` the value of that number, or the field's first value where none has it: a number's is the number (`"4"`), a category's the slug. `operators` lists what a condition may compare with, on fields alone: `IS`, `BETWEEN`, `AT_LEAST`, `AT_MOST`, `GREATER_THAN`, `LESS_THAN` and `ANY` for a number, `IS`, `ALL_OF` and `ANY` for a category. A category is multivalued; a number, a value and a root are not. `groupingSteps` and `implies` are empty.

- **Counts**: a number (`value_type`) is the sum of its values' links, since a meander holds one value of it (`meanderaw-cli` tests this). A category counts distinct meanders.
- **Kept answer**: in memory until the copies' latest DuckLake snapshot changes, built as the API starts (`AnalyticalAnswersService`).

## Equations

`equation(attribute: String!)` writes the tree in `attribute_expressions` that defines a combined attribute, such as a pattern, as a list of conditions that all hold; a nested `and` adds its own to the list, each once. It is null for an attribute the CLI measures, and for a slug that does not exist. A part naming an attribute carries its slug, so a site can look up its note. Flags that add up to at least 1, how the CLI stores "any of", are written "A or B". The equations are kept in memory as `attributes` is, so one read scans nothing and an operation may ask for several.

## Meanders

`meanders(query: QueryInput!)` reads the attributes a query names, then either one facet's headings or one page of meanders with their selected values.

- **Filter**: a condition names a filterable field. A number compares numbers (`"4"`, never `rows-4`), `BETWEEN` with both ends in, and a count not stored reads as 0. A category takes its values' slugs, `IS` also `other` for holding none. `ANY`'s values are its exceptions. "Is not" is a `not` node. `ANY` on a root is written as its attributes once the limits have counted the tree as sent (`QueryRootsService.expandRootFilters` from `@codebase/interface`); a root of numbers alone lists no values and is refused.
- **Required fields** (`is_filter_required`, today `rows`): a filter on one can be changed, never removed. Every way of meeting the filter needs a condition on the field, including or excluding values: `and` needs one child to have it, `or` every child, and under `not` the two swap.
- **One an operation**: an operation asks for `meanders`, `meandersByPath` and `attributes` once each, whatever aliases or fragments it uses, since each scan holds one of the [four places](../../common/persistence/README.md) all the APIs' analytical queries share.
- **Selected values**: `Meander.attributes` answers a number attribute with its number as text, `0` where none is stored, and anything else with value slugs.
- **Views**: none are kept, so `viewing` is refused.
- **Groups**: while `path` is shorter than the grouping, the answer holds `groups` and no `meanders`; `pageInfo.total` counts the meanders under the path, and `groups.pageInfo.total` the headings. A grouping names groupable fields.
- **Roots**: a root as a facet of a grouping or a sorting stands for its fields that can be grouped or sorted by, in order, once each (`QueryRootsService` from `@codebase/interface`). The query's limits count the facets sent, but a sorting may stand for at most 12 fields (`SORTING_MAXIMUM_ATTRIBUTES`): any one root alone, about 10 s at full size, while 21 took 20 s and 39 timed out. A path names the fields.
- **Paths**: `meandersByPath(query, paths)` answers what `meanders` does for each of 1 to 32 opened paths, all different and equally deep, in their order, several times the page's size at most 25,000 rows; the query then has no `path`. One statement finds every path's page, and one each their meanders' columns and selected values. `meanders` is the same read of one path.
- **Headings**: those holding any meander. A number's is the number, ascending, a dot written `-` (`rows/4`, `density/0-125`), with no note; a count not stored is under 0, so a number has no `other`. A category's are its values, in rank, value then slug order, with their names and notes, then `<field>/other`, named Other, for meanders holding none.
- **Order**: meanders only; headings keep theirs. Each sort facet reads the field's number, missing as 0 (`rows` and `columns` read the meander's own), then rows, columns and Code.
- **SQL**: `QuerySqlGroupingService` and `QuerySqlPaginationService` from `@codebase/persistence` write both statements over `meanders-map`; this project writes only the map, the attribute lookup and the reads of a page's meanders and selected values, whose order TypeScript keeps. `rows` and `columns` are the meander's own columns. The other attributes are the builder's `link` (a category) and `number` (a number, 0 where none is stored) storages, over the ids and numbers of the values the lookup reads, so the builder answers them all in one pass over `meander_attributes`.
- **Timings** are in [meanderaw-db](../meanderaw-db/documentation/timings.md).

## Drawing

`Meander.svg(repeats:)` draws from the meander's Code, only when asked, with its tile repeated 1 to 24 times across.

- [src/meanderaw-api.module.ts](src/meanderaw-api.module.ts): Root module
- [src/modules/meanders/meanders.service.ts](src/modules/meanders/meanders.service.ts): Drawing
- [testing/meanderaw-application.ts](testing/meanderaw-application.ts): End-to-end harness
