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
       ├─ CharacteristicsModule → CharacteristicsResolver → CharacteristicsService
       ├─ MeandersModule → MeandersResolver → MeandersService
       └─ MeanderGroupsModule → MeanderGroupsResolver → MeanderGroupsService
```

```text
src/
  meanderaw-api.ts            # Bootstrap — do not modify
  meanderaw-api.module.ts     # Root module
  meanderaw-api.constants.ts  # environmentSchema
  modules/
    characteristics/          # `characteristics`: the catalog with per-value counts
    cors/                     # The CORS options the bootstrap enables
    meander-groups/           # `meanderGroups`: grouped counts from aggregate tables or meanders
      modules/
        meander-group-tree/   #   level resolution, natural key ordering, and tree nesting
    meanders/                 # `meanders` and `Meander.svg`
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
  meanderaw-application.ts    # Serves modules over HTTP from a migrated, seeded Postgres
  fixtures.ts                 # catalogEntry, meanderRow
  golden-svg.ts               # The SVG the CLI draws for two Codes, one with dots
  groups-brute-force.ts       # Brute-force oracle for grouped counts and totals
```

Scaffold with the `nestjs-service-module` template, then add the resolver and entities, and register top-level feature modules in `meanderaw-api.module.ts`. Group a module's GraphQL entities, inputs and enums in its `<module>.entities.ts` file; constants files hold only `const` declarations, including Zod schemas.

## Sorting and Paging

- A sort names a shape field or a characteristic key, up to 8 in all (`MAXIMUM_SORTS`): the web gallery asks for up to four group levels, then four sorts of its own. A missing characteristic value sorts as 0 or false (a left join on the bridge's primary key), and ties break by id ascending.
- A cursor carries the sort field, direction, last value and id. A cursor used with a different sort is refused with a 400, never answered with a wrong page.
- `totalCount` is the sum of `shape_counts`, or an exact count of `meanders` while no aggregate has run.

- [src/meanderaw-api.module.ts](src/meanderaw-api.module.ts): Root module
- [src/modules/meanders/meanders.service.ts](src/modules/meanders/meanders.service.ts): Keyset paging and drawing
- [testing/meanderaw-application.ts](testing/meanderaw-application.ts): End-to-end harness
