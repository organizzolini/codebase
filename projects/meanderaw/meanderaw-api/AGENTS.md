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
  └─ NestFactory.create(MeanderawApiModule)
       ├─ GraphQLModule.forRoot(ApolloDriver)
       ├─ MeanderawDatabaseModule
       ├─ AttributesModule → AttributesResolver → AttributesService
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
    cors/                     # The CORS options the bootstrap enables
    meanders-query/           # `meanders`: a page of meanders by their attributes
      modules/
        grouping-sql/         #   one level's headings, and what a path opens
        meanders-check/       #   refuses a filter no statement answers
        meanders-map/         #   where each attribute is stored
        query-lookup/         #   the attributes a query names
        sorting-sql/          #   one page of those meanders, in order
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

`attributes` and `meanders` read the DuckLake copies (`meanderaw_analytical`) through `queryAnalytical`, at `ANALYTICAL_QUERY_THREADS` (2), so a write to the database shows after the next ingest, within about a minute. Every statement carries the sort it ends in, down to a unique column.

A root heads fields, and a field has values, whose `parent` it is: three levels and no more. A value is linked to meanders in `meander_attributes`; a field and a root are not. The answer lists each root before its fields and each field before its values, in rank order, and `parents` names what each row is under.

- **Levels**: a row is a `root`, an `attribute` or a `value`, worked out in `ATTRIBUTE_LEVEL_SQL` alone; code reads the level, never a missing parent. A root has no parent, and a query naming one is refused; an attribute has a `value_type`, the answer's `valueType`, `NUMBER` or `CATEGORY`, null otherwise. A root has no `count` and is never disabled.
- **Shape**: every field of the shared `Attribute` is answered. A value's `parents.order` is its place among its field's values, from 1, in the answer's order: by stored rank (a letter's turnings; 0 otherwise), number, then slug. `defaultFilter` is null without a `default_value`, else `IS` the value of that number, or the field's first value where none has it: a number's is the number (`"4"`), a category's the slug. `operators` lists what a condition may compare with, on fields alone: `IS`, `BETWEEN`, `AT_LEAST`, `AT_MOST`, `GREATER_THAN`, `LESS_THAN` and `ANY` for a number, `IS`, `ALL_OF` and `ANY` for a category. A category is discrete and multivalued, a number numeric and single.

- **Counts**: a number (`value_type`) is the sum of its values' links, since a meander holds one value of it (`meanderaw-cli` tests this). A category counts distinct meanders.
- **Kept answer**: in memory until the copies' latest DuckLake snapshot changes.

## Meanders

`meanders(query: QueryInput!)` reads the attributes a query names, then either one level's headings or one page of meanders with their selected values.

- **Filter**: a condition names a filterable field. A number compares numbers (`"4"`, never `rows-4`), `BETWEEN` with both ends in, and a count not stored reads as 0. A category takes its values' slugs, `IS` also `other` for holding none. `ANY`'s values are its exceptions. "Is not" is a `not` node.
- **Required fields** (`is_filter_required`, today `rows`): a filter on one can be changed, never removed. Every way of meeting the filter needs a condition on the field, including or excluding values: `and` needs one child to have it, `or` every child, and under `not` the two swap.
- **One a request**: an operation asks for `meanders` once and `attributes` once, whatever aliases or fragments it uses, since each scan holds the pod's one analytical connection in turn.
- **Selected values**: `Meander.attributes` answers a number attribute with its number as text, `0` where none is stored, and anything else with value slugs.
- **Views**: none are kept, so `viewing` is refused.
- **Groups**: while `path` is shorter than the grouping, the answer holds `groups` and no `meanders`; `pageInfo.total` counts the meanders under the path, and `groups.pageInfo.total` the headings. A grouping names groupable fields.
- **Headings**: a field's values holding any meander, in rank, value then slug order; then `<field>/other` for meanders holding none. A number's heading is its number, a dot written `-` (`rows/4`, `density/0-125`), and its `other` opens as 0. `grouping.filters` lists a level's chosen headings instead; a path may open any of those too.
- **Order**: meanders only; headings keep theirs. Each sort level reads the field's `value`, missing as 0 (`rows` and `columns` read the meander's own), then rows, columns and Code. The page statement returns them in that order.
- **SQL**: `compileFilter` and `compileHeading` from `@codebase/persistence` turn the filter and opened headings into one condition over `meanders-map`: `rows` and `columns` are the meander's own columns, and every other attribute named comes from one pass over `meander_attributes` grouped by `meander_id`, a category a `bit_or` of one bit per value (62 to a column) and a number its `max`. A set of meanders per condition runs out of DuckDB memory at three broad ones. Grouping and sorting write their own SQL over the ids that condition keeps. A sort reads all its keys in one scan of their fields' links, not joined to the meanders kept: joined, sorting a broad filter by eight keys ran out of DuckDB memory. A narrow filter pays up to a second for it. Meanders are read only for the page. Every value is bound, joined by `or`, since pg_duckdb loses a parameter's type inside `in (...)`.
- **Timings** are in [meanderaw-db](../meanderaw-db/documentation/timings.md).

## Drawing

`Meander.svg(repeats:)` draws from the meander's Code, only when asked, with its tile repeated 1 to 24 times across.

- [src/meanderaw-api.module.ts](src/meanderaw-api.module.ts): Root module
- [src/modules/meanders/meanders.service.ts](src/modules/meanders/meanders.service.ts): Drawing
- [testing/meanderaw-application.ts](testing/meanderaw-application.ts): End-to-end harness
