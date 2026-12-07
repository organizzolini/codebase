# caelundas-api

Serves the astronomical events `caelundas-cli` writes to the Caelundas Postgres to `caelundas-web` over GraphQL, reading them through `CaelundasDatabaseModule` from `@codebase/caelundas-db`. It answers the `health` query, the calendar's events, tag facets, and dataset span, and `skyfield`, which draws the animated star-field backdrop. Runs locally on `CAELUNDAS_API_PORT`; `.env.default` sets 6173.

## Stack

- **GraphQL server**: Apollo Server via `@nestjs/apollo` (`ApolloDriver`).
- **Schema**: code-first and sorted, and the API builds it in memory at startup without writing a file. The committed `src/schema.gql` is what `nx run caelundas-api:graphql-schema:write` prints from the resolvers alone, with no database, so web codegen needs no running API; a pull request fails when it is stale.
- **Database**: Postgres through `CaelundasDatabaseModule` (`@codebase/caelundas-db`, which wraps the shared `DatabaseModule` from `@codebase/persistence`); no file is opened. Connects as `caelundas_username` to `caelundas_development`.`caelundas` with the `CAELUNDAS_POSTGRES_*` variables, which `environmentSchema` takes from `postgresEnvironmentSchema({ project: "caelundas" })`. Migrations run separately with `nx run caelundas-db:migration:run`.
- **Local startup**: `nx run caelundas-api:start` ensures local Postgres is healthy first and copies `configuration/.env.default` to `configuration/.env` only when the latter is absent. Migrations and ingestion remain separate.
- **CORS**: `CorsModule` (`modules/cors`) provides the options the bootstrap enables, from `CAELUNDAS_API_CORS_ORIGINS` (comma separated, default empty; `.env.default` lists the web app's dev origins). No origin is allowed until you list one, so a browser app on another origin is refused by default; `*` allows every origin and suits only a public API. The bootstrap calls `app.enableCors(app.get(CorsService).getOptions(...))`: the CORS middleware answers the browser's `OPTIONS` preflight before Apollo sees it, so Apollo's CSRF prevention, which would answer it with 400, never runs.

## Modules

- `cors/` — works out the CORS options the browser's preflight is answered with (`CorsService`).
- `events/` — reads the calendar's events, tag facets, and dataset span through the `CalendarEvent` and `CalendarEventTag` repositories (`EventsService`): it loads the rows within the date rule's days, builds each `EventRecord`, keeps those the compiled filter passes, sorts them and annotates their group keys. `events.entities.ts` holds the `CalendarEvent` types and `events.inputs.ts` the query arguments.
- `facts/` — measures metrics over whole days in the database (`FactsService`): the stored `calendar_event_facts` of the days in range, plus the events that start earlier and reach into it, unioned and aggregated by QueryBuilder `GROUP BY`, each metric's expression tree and each measure's SQL composed from the catalog. No event is loaded into memory.
- `filtering/` — validates a query's filter and compiles it to a predicate over event records (`FilteringService`), reads the date rule (`readDateRange`, `moveDateRange`) and the `isFilterable` flag (`FilterableService`: sanitizes the filter, returns the filter facets).
- `grouping/` — validates a query's grouping and reads each event's keys at each level (`GroupingService`), builds the group tree, names derived keys (`GroupingLabelsService`) and reads the `isGroupable` and `isDefaultGroup` flags (`GroupableService`).
- `health/` — the health check query every API here answers (`HealthService`).
- `layouts/` — what a layout draws: the `layout` query (`LayoutsService`: a timeline column's length at its scale).
- `measures/` — what can be counted and its unit (`MeasuresService`): the catalog rows read through repositories, `modules/catalog` (`CatalogBuilderService`, which builds the catalog from the rows) and `modules/registry` (`MeasureRegistryService`, the code that aggregates each measure over events). `MeasuresService` also resolves metric slugs, orders the picker and lists the measures a metric reads.
- `metrics/` — computes the metrics of events that meet a filter, as a whole and per group (`MetricsService`), in `modules/inputs`, `modules/results` and `modules/tree`.
- `paging/` — pages the top-level rows (groups when grouped, events otherwise) after filter, sort and group (`PagingService`): the `page` argument of the `eventPage` query.
- `selecting/` — reads the `isSelectable` flag and the `select` argument of `events` (`SelectingService`).
- `skyfield/` — serves the `skyfield` query, which draws the animated star-field backdrop (`SkyfieldService`), from the stars and constellations read once at startup through TypeORM repositories.
- `sorting/` — reads the `isSortable` flag and orders events and groups (`SortingService`).
- `tags/` — the tag graph read once into a `TagIndex` and offered as facets with ranks and icons (`TagsService`, with `FacetsService` shaping facet rows and `NaturalOrderService` ordering tag paths).
- `views/` — the saved named queries: `views` and `defaultView` (`ViewsService`).

Module edges run one way: `metrics` to `measures`, `facts`, `events` and `tags`; `facts` to `measures`; `views` reads `events`; `events` reads `filtering`, `grouping`, `sorting` and `tags`; `grouping` reads `filtering`; `filtering`, `selecting` and `sorting` read `tags`.

## Vocabulary

One name per concept, taken from the web's query strips: `layouts`, `views`, `grouping`, `filtering`, `sorting`, `selecting` and `paging`, with `tags`, `measures`, `metrics` and `skyfield` beside them. The four facets that shape a query (grouping, sorting, filtering, selecting) share one shape: a rule or level names a tag or a calendar field. There is no period or windows concept: the days a query reads are its date filter, a rule with the path `date`, the operator `between` and the values `[firstLocalDay, lastLocalDay]`, and `events`, `metrics` and `eventGroups` need one (a missing one is a bad request). A sort by the `metric` key is rejected for now. There is no agenda layout: the agenda is the table. A TypeScript `enum` is banned by lint: use an `as const` object with a union type of the same name, and `registerEnumType` for GraphQL.

## Metrics

`metrics(input: MetricsInput!)` measures the events that meet a `filter` (with its date rule) as a whole (`total`) and for the tree of groups a `grouping` makes. A query the facts can answer (every measure it reads stored in the catalog with its `aggregate` and SQL, a filter of only the date rule, at most one calendar field to group by) is computed in the database by `FactsService`; any other is computed in TypeScript over event records. Every read goes through a TypeORM repository (`@InjectRepository`) or the persistence graph repository.

- **The catalog is data, the computation is code.** `measures`, `metrics` and `metric_expressions` (a closure-table tree, loaded with `findTrees()`) are seeded by the caelundas-db migration. `MeasuresService` loads them once, builds each tree, and fails the load on a measure with no registry entry or another unit, a malformed tree, an unknown operator or a metric that reads itself. `metrics` takes metric **slugs**; an unknown one is a bad request that lists the known ones.
- **The measure registry** (`MEASURE_REGISTRY` in `measures/modules/registry`) says how each of the 18 measures is computed: its `aggregate` kind, how it reads an event, a percentile `argument`, whether it is `progressiveOnly` and its unit. `progressiveOnly` keeps the events that carry the tag `Temporality / Progressive` or one beneath it. `MeasureRegistryService.aggregate` runs a kind over a group's events, `evaluate` works an expression through the operators, and `deriveAdditive` and `deriveEmptyValue` derive what the catalog reports. Six measures (`events`, `perfective-events`, `progressive-events`, `duration`, `first-start`, `last-start`) also carry their `aggregate`, SQL `expression` and `predicate` in the catalog row; the CLI writes their facts from it and `FactsService` reads them. The other twelve stay in the registry.
- **Percent of time**: the four percents divide the minutes of each event's interval clipped to the queried days by their length; covered is the union of the intervals (0 to 100), total is their sum (it may pass 100); a span of no length reads `null`.
- **Comparing**: `compareToPrevious` also measures the days of equal length right before, moving the date rule, and sets each value's `previous`, matched by group id.
- **Groups**: a group measures its own distinct events at any depth; an event in two groups of a level counts in both; an event with no key at a level is in the group with a `null` key, labelled `No <name>`, listed last. Every tag group also carries its child tags as preview groups (`isPreview`), one level only.
- **Facet menu flags**: `facets` roots and values carry `isFilterable`, `isGroupable`, `isSelectable`, `isSortable` and `isDefaultGroup`. The API enforces them silently at the resolver boundary: a filter value or a group pick naming a tag a flag keeps out is dropped. A blocked root does not block explicit permitted child group picks.
- **Branches of a tag field**: a filter rule picking several tags of one field with `is_any_of` means the tags of one branch are alternatives and every branch must hold; `FilterableService.sanitize` splits the rule into an `and` group of one rule a branch. `has_any_of` is the flat union: the event carries at least one picked tag, with no branch split; a Group level's mirrored rule uses it, because a Group level's picks are alternatives.
- **Event and tag fields**: a `CalendarEvent` has `name` and `note`, no `color` or `location`; tags, facets and facet values carry a `slug`.
- **Tests** seed events through the helpers in `testing/events-application.ts` (`insertCalendarEvent`, `tagCalendarEvent`, `refreshTagViews`), which use repositories, never the CLI.

## Infrastructure

`infrastructure/docker-compose.yml` builds and tags the `caelundas-api` image from `infrastructure/docker/application/api.Dockerfile`, and `infrastructure/helm-values.yaml` layers Caelundas's deployment values over `infrastructure/helm/kubernetes-deployment`. The `caelundas` namespace and its `ghcr-pull` image-pull secret live in `caelundas-db`'s `infrastructure/terraform/database` module, instantiated in `infrastructure/terraform/main.tf`.
