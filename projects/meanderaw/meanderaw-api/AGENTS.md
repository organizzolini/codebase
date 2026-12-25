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
       ├─ CharacteristicsModule → CharacteristicsResolver → CharacteristicsService
       ├─ MeandersModule → MeandersResolver → MeandersService
       ├─ MeandersQueryModule → MeandersQueryResolver → MeandersQueryService
       └─ MeanderGroupsModule → MeanderGroupsResolver → MeanderGroupsService
```

```text
src/
  meanderaw-api.ts            # Bootstrap — do not modify
  meanderaw-api.module.ts     # Root module
  meanderaw-api.constants.ts  # environmentSchema
  modules/
    attributes/               # `attributes`: every attribute with its count, and the limits
    characteristics/          # `characteristics`: the catalog with per-value counts
    cors/                     # The CORS options the bootstrap enables
    meander-groups/           # `meanderGroups`: grouped counts from aggregate tables or meanders
      modules/
        meander-group-tree/   #   level resolution, natural key ordering, and tree nesting
    meanders-query/           # `meanders`: a page of meanders by their attributes
      modules/
        filtering-sql/        #   a filter tree as the meanders it keeps
        grouping-sql/         #   one level's headings, and what a path keeps
        query-lookup/         #   the attributes a query names
        sorting-sql/          #   one page of those meanders, in order
    meanders/                 # `galleryMeanders`, the `Meander` type and `Meander.svg`
      meanders.entities.ts    #   MeanderEntity, MeanderConnection, and MeandersArgs
      meanders.service.ts     #   paging orchestration and SVG drawing
      modules/
        meander-aggregate/    #   snapshot reads from aggregate tables
        meander-characteristics/ # batched `Meander.characteristics` loader and resolver
        meander-filter/       #   rule-tree validation and SQL compilation
        meander-filter-plan/  #   flat-AND driver rule selection and rule evaluation
        meander-query/        #   cursor decoding, keyset query building, and total counts
        meander-sort/         #   sort field resolution and bridge joins
testing/
  attribute-seed.ts           # Writes attributes and links meanders to them
  meanderaw-application.ts    # Serves modules over HTTP from a migrated, seeded Postgres
  fixtures.ts                 # catalogEntry, meanderRow
  golden-svg.ts               # The SVG the CLI draws for two Codes, one with dots
  groups-brute-force.ts       # Brute-force oracle for grouped counts and totals
```

Scaffold with the `nestjs-service-module` template, then add the resolver and entities, and register top-level feature modules in `meanderaw-api.module.ts`. Group a module's GraphQL entities, inputs and enums in its `<module>.entities.ts` file; constants files hold only `const` declarations, including Zod schemas.

## Attributes

`attributes` and `meanders` read the DuckLake copies (`meanderaw_analytical`) through `queryAnalytical`, at `ANALYTICAL_QUERY_THREADS` (2), so a write to the database shows after the next ingest, within about a minute. Every statement carries the sort it ends in, down to a unique column.

An attribute is a field, or a value whose `parent` is its field: two levels and no more. A value is linked to meanders in `meander_attributes`; a field is not.

- **Counts**: a number (every value of it has a `value`) is the sum of its values' links, since a meander holds one value of it (`meanderaw-cli` tests this). Only other fields count distinct meanders.
- **Kept answer**: in memory until the copies' latest DuckLake snapshot changes.

## Meanders

`meanders(query: QueryInput!)` reads the attributes a query names, then either one level's headings or one page of meanders with their selected values.

- **Filter**: `IS` keeps meanders holding any of the values; a condition on a field naming the field itself keeps meanders holding any of its values. "Is not" is a `not` node. Values must be the field or its values.
- **Required fields** (`is_filter_required`, today `rows`): a filter on one can be changed, never removed. Every meander holds a value of a required field: a filter that only excludes values reads its meanders from that field's links, so one holding none would be lost. Every way of meeting the filter needs a condition on the field, including or excluding values: `and` needs one child to have it, `or` every child, and under `not` the two swap.
- **One a request**: an operation asks for `meanders` once and `attributes` once, whatever aliases or fragments it uses, since each scan holds the pod's one analytical connection in turn.
- **Views**: none are kept, so `viewing` is refused.
- **Groups**: while `path` is shorter than the grouping, the answer holds `groups` and no `meanders`; `pageInfo.total` counts the meanders under the path, and `groups.pageInfo.total` the headings. A grouping names groupable fields.
- **Headings**: a field's values holding any meander, in rank, value then slug order; then `<field>/other` for meanders holding none. `grouping.filters` lists a level's chosen headings instead; a path may open any of those too.
- **Order**: meanders only; headings keep theirs. Each sort level reads the field's `value`, missing as 0 (`rows` and `columns` read the meander's own), then rows, columns and Code. The page statement returns them in that order.
- **SQL**: conditions match on `meander_attributes` alone, in one `group by meander_id`: each wanted attribute carries a bit per condition holding it, and `having` tests the whole tree over the meander's `bit_or`. A set of meanders per condition runs out of DuckDB memory at three broad ones, and a `count(*) filter` per condition passes the statement timeout at twenty. A driver picking some of `rows`' values is semi joined first; alone, it is read without grouping. A sort reads all its keys in one scan of their fields' links, not joined to the meanders kept: joined, sorting a broad filter by eight keys ran out of DuckDB memory. A narrow filter pays up to a second for it. Meanders are read only for the page. Every value is bound, joined by `or`, since pg_duckdb loses a parameter's type inside `in (...)`.
- **Timings** are in [meanderaw-db](../meanderaw-db/documentation/timings.md).

## Sorting and Paging

`galleryMeanders`, the site's current gallery:

- A sort names a shape field or a characteristic key, up to 8 in all (`MAXIMUM_SORTS`): the web gallery asks for up to four group levels, then four sorts of its own. A missing characteristic value sorts as 0 or false (a left join on the bridge's primary key), and ties break by id ascending.
- A cursor carries the sort field, direction, last value and id. A cursor used with a different sort is refused with a 400, never answered with a wrong page.
- `totalCount` is the sum of `shape_counts`, or an exact count of `meanders` while no aggregate has run.

- [src/meanderaw-api.module.ts](src/meanderaw-api.module.ts): Root module
- [src/modules/meanders/meanders.service.ts](src/modules/meanders/meanders.service.ts): Keyset paging and drawing
- [testing/meanderaw-application.ts](testing/meanderaw-application.ts): End-to-end harness
