# caelundas-api

Serves the astronomical events `caelundas-cli` writes to the Caelundas Postgres to `caelundas-web` over GraphQL, reading them through `CaelundasDatabaseModule` from `@codebase/caelundas-db`. It answers the five queries (`calendarEvents`, `tags`, `metrics`, `skyfield`, and `health`, and nothing else), and runs locally on `CAELUNDAS_API_PORT`; `.env.default` sets 6173.

## Stack

- **GraphQL server**: Apollo Server via `@nestjs/apollo` (`ApolloDriver`).
- **Schema**: code-first and sorted, and the API builds it in memory at startup without writing a file. The committed `src/schema.gql` is what `nx run caelundas-api:graphql-schema:write` prints from the resolvers alone, with no database, so web codegen needs no running API; a pull request fails when it is stale.
- **Database**: Postgres through `CaelundasDatabaseModule` (`@codebase/caelundas-db`, which wraps the shared `DatabaseModule` from `@codebase/persistence`); no file is opened. Connects as `caelundas_username` to `caelundas_development`.`caelundas` with the `CAELUNDAS_POSTGRES_*` variables, which `environmentSchema` takes from `postgresEnvironmentSchema({ project: "caelundas" })`. Migrations run separately with `nx run caelundas-db:migration:run`.
- **Local startup**: `nx run caelundas-api:start` ensures local Postgres is healthy first and copies `configuration/.env.default` to `configuration/.env` only when the latter is absent. Migrations and ingestion remain separate.
- **CORS**: `CorsModule` (`modules/cors`) provides the options the bootstrap enables, from `CAELUNDAS_API_CORS_ORIGINS` (comma separated, default empty; `.env.default` lists the web app's dev origins). No origin is allowed until you list one, so a browser app on another origin is refused by default; `*` allows every origin and suits only a public API. The bootstrap calls `app.enableCors(app.get(CorsService).getOptions(...))`: the CORS middleware answers the browser's `OPTIONS` preflight before Apollo sees it, so Apollo's CSRF prevention, which would answer it with 400, never runs.

## Modules

- `cors/` — works out the CORS options the browser's preflight is answered with (`CorsService`).
- `events/` — reads the calendar's events, tag facets and dataset summary from `caelundas_analytical` (`EventsService`): `query` runs a statement through `queryAnalytical`, `findFacets` counts through `EventsQueryService.compileFacets`, and `findRecords` loads one page's full records from Postgres. `events.entities.ts` holds `CalendarEvent` and `CalendarEventTag`. `events/modules/` holds:
  - `events-query/` — `EventsQueryService` compiles a `calendarEvents` read (`compile`) to one statement and the facet counts (`compileFacets`), with `events-span/` (`EventsSpanService`: the zone and the span each event is measured over).
  - `calendar-events/` — serves `calendarEvents` (`CalendarEventsResolver`) and imports `calendar-events-read/` (`CalendarEventsReadService`) and `calendar-tags/` (`CalendarTagsResolver`) for `tags`: composes `events`, `filtering`, `grouping`, `sorting`, `selection`, `pagination`, `measures`, and `tags`, `calendar-events/modules/calendar-events-input/` (`CalendarEventsInputService`, with `calendar-events-filter/` / `CalendarEventsFilterService`) validates and translates the five `calendarEvents` and `tags` inputs (`filtering`, `grouping`, `sorting`, `selection`, `pagination`) and rejects `tag:`-prefixed keys; `calendar-events/modules/calendar-events-read/` (`CalendarEventsReadModule`, `CalendarEventsReadService`) runs the query: one page of events or of groups; `calendar-events/modules/calendar-tags/` (`CalendarTagsModule`, `CalendarTagsResolver`, `CalendarTagsService`) serves the `tags` query.
  - `grouping/` — validates grouping levels, enforces `isGroupable`, and names each group key (`GroupingService`), with `grouping-sql/` (`GroupingSqlService`: compiles each level to an `event_id`, `group_key` relation over the analytical tables), `grouping-periods/` (`GroupingPeriodsService`: normalizes period fields, and reads one `during_*` key back into its period).
  - `pagination/` (`PaginationService`: validates `PaginationInput` and slices top-level rows into `groupPage` when grouped or `eventPage` otherwise), `selection/` (`SelectionService`: enforces `isSelectable`, validates columns `name`, `start`, `end`, `duration`, and filters returned event columns and tags), and `sorting/` (`SortingService`: resolves each sort level, enforces `isSortable`, places a field's values in rank order, and orders events in SQL).
- `filtering/` — parses a filter (`FilteringService`: `read`, `parse`, `readDateRange`, `readBoundingDateRange`, `readOverlapDateRange`), and splits calendar fields (`event-filter-calendar-fields/`, with `event-filter-time-keys/` / `EventFilterTimeKeysService` for time-key parsing and date bounds), numbers (`event-filter-numbers/`), values (`event-filter-values/`), and the SQL compiler (`event-filter-sql/` / `EventFilterSqlService`). One `is any of` or `is none of` rule is a flat union of its values, its tags read by one scan of the tag links (bounded to the queried dates), and a group joins its rules under its combinator. A tag's `isFilterable` flag only shapes the Filter menu: no filter is rejected for it.
- `health/` — serves `health` (`HealthResolver`, `HealthService`).
- `metrics/` — serves `metrics`, the metric and measure catalog query (`MetricsResolver`). `metrics/modules/` holds `measures/` (`MeasuresService`, with `catalog-builder/` / `CatalogBuilderService`) for loading `measures`, `metrics`, and `metric_expressions` and compiling expressions to SQL, with `measure-sql/` (`MeasureSqlService`: writes the select of one `measures` CTE, computing the 18 measures in `MEASURE_REGISTRY`).
- `skyfield/` — serves `skyfield`, the real sky for a place and moment as equatorial data (right ascension and declination, every curve sampled at most a degree apart); how it is drawn is the reader's own choice, so no input describes a color, a size, or a view. `SkyfieldCatalogService` reads the stars, constellations, and borders from Postgres once at startup and computes everything no query changes; `SkyfieldSkyService` answers each query from that catalog, adding the parts of the ecliptic, the wheel, and the bodies the input asks for.
- `tags/` — owns `TagsService`, `facets/` (`FacetsService`), and `natural-order/` (`NaturalOrderService`): reads every field and its values once into a `TagIndex` (a root heads its fields, is answered as their `section`, and is indexed as neither field nor value), formats facets, and maps between external `attributes.key` values (`idByKey` / `keyById`) and internal UUIDs. A tag's `path` is its slugs joined by `_` (`PATH_SEPARATOR`), which everything compares; its `names` are only for display.

Modules nest under the one that drives them: `calendar-events` (with `calendar-events-input`/`calendar-events-filter`, `calendar-events-read`, and `calendar-tags`), `events-query` (with `events-span`), `grouping` (with `grouping-periods` and `grouping-sql`), `pagination`, `selection`, and `sorting` under `events`; `event-filter-calendar-fields` (and `event-filter-time-keys`), `event-filter-numbers`, `event-filter-sql`, and `event-filter-values` under `filtering`; `measures` (with `catalog-builder` and `measure-sql`) under `metrics`; `skyfield-bodies`, `skyfield-catalog` (with `skyfield-colors` and `skyfield-lines`), `skyfield-input`, `skyfield-sidereal-time`, and `skyfield-sky` (with `skyfield-ecliptic` and `skyfield-wheel`) under `skyfield`; `facets` and `natural-order` under `tags`.

Module edges run one way: `calendar-events` reads `events`, `filtering`, `pagination`, `selection`, `sorting`, `grouping`, `measures`, and `tags`; `events` reads `events-query` and `tags`; `events-query` reads `filtering`, `grouping`, `sorting`, `measures`, and `measure-sql`; `grouping` reads `tags`; `selection` reads `tags`; `sorting` reads `tags` and `measures`; `metrics` owns `measures` without importing `events` or `tags`.

## Analytical SQL

A `tags` read is one statement over `caelundas_analytical`. A `calendarEvents` read is one too, always in New York's zone (`TIMEZONE`), where every ingestion observes from, compiled by `EventsQueryService`, run through `queryAnalytical` from `@codebase/persistence`. An events page then reads its records from Postgres. The statement is a CTE an input, leaving out any whose input asks nothing:

```sql
with filtering as materialized (select … from calendar_events e where …),
grouping as materialized (select e.*, k0, k1, … from filtering e …),
measures as (select k0, k1, … from grouping group by k0, k1),
metrics as (…), sorting as (…), pagination as (… limit … offset …)
select * from pagination
```

Events skip from `filtering` to `sorting`, with `order by … limit` and no window over every event; the whole set stops at `metrics`. Never keep a second form of a statement or an in-memory filter, group, measure or order: change the compilers.

The SQL must parse in both Postgres and DuckDB. Compare ids with `=` joined by `or` (pg_duckdb loses the parameter types of an `in (...)` list), type a selected parameter with a cast from text to another type, and inline, not bind, text a function takes, such as the zone: one parameter DuckDB cannot type leaves every output column untyped, which pg_duckdb refuses. Compare days as dates, so DuckLake skips files.

- **pg_duckdb corrupts its heap** on some shapes: run `events.module.integration.test.ts`, which replays the month view that killed production, on every change to the statements.
- **The 384 MB cap** (`duckdb.max_memory`) is held by operators, not rows: count numbers, never text, distinct.
- **Two DuckLake threads** a read (`ANALYTICAL_QUERY_THREADS`): on three, a century of 5,000,000 events, grouped by `sign` with `covered-duration`, `median-duration`, `start` and `end`, runs out of the cap, even at 512 MB.

The analytical tables are filled by ingest, so a write shows up only after its next run. `testing/comparison/answers.json` holds digests of earlier answers, which `reads.ts` asks for in today's inputs; a changed digest means a changed API result.

## Vocabulary

The queries are `calendarEvents`, `tags`, `metrics`, `skyfield` and `health`. `calendarEvents` and `tags` share five inputs, and a bad one is a `BadRequestException`:

- **`filtering` (`[FilterItemInput!]`)**: AND-ed rules (`field`, `operator`, `values`, `negated`) or nested `AND`/`OR` groups (`combinator`, `items`). A date rule (`date BETWEEN [first, last]`) keeps the events overlapping those local days, so two one-day rules keep the events running through both. A rule the compiler cannot read is refused with its reason, never left out.
- **`grouping` (`[[String!]!]`)**: up to 16 levels of 256 entries, all evaluated together. One entry is a field (a group per value), a value, or a time period; several make a group each.
- **`sorting` (`[SortLevelInput!]`)**: `field` and `order`. A field is, first match wins, `group`, `name`, `count`, `duration`, `start`, `end`, a sortable tag key, or, for groups and the whole set, a metric slug. Events ignore `group` and `count`.
- **`selection` (`[String!]`)**: names, each, first match wins, an event column (`name`, `start`, `end`, `duration`), a tag key, or a metric slug or alias (`total-duration` for the metric behind the column `duration`).
- **`pagination` (`PaginationInput`)**: `page` from 1 and `size` (1 to 1000, default 100). A page past the end reads as the last.

What is grouped or selected decides the read:

| Grouping | Selection                    | Answer                                       |
| -------- | ---------------------------- | -------------------------------------------- |
| none     | nothing, columns or tags     | `eventPage`, those event fields              |
| none     | only metrics                 | `groupPage` of one group, `levels: []`       |
| none     | metrics with columns or tags | `BadRequestException`                        |
| levels   | anything                     | `groupPage`, a group per combination of keys |

A group is `{ levels: [{ key, label }], values: [{ field, value }] }`, a level per grouping level and a value per selected name, in order: a metric's value, or a column's or tag's distinct count.

- **Time keys**: `year`, `month`, `week` (Sunday first), `day`, `weekday` (Sunday = 0) and `hour` read as tags: `<period>_<value>` the start, `end_…` the end, and `during_…` every period touched (`year`, `month`, `week`, `day`), clipped to the queried days. `temporality` and `duration` are tag fields; the event column `duration` only selects and sorts.
- **The `Other` group**: events fitting no key of a level have `key: null`, ranked last, and open with `{ operator: IS_ANY_OF, values: levelEntries, negated: true }`.
- **Keys**: tags are named by bare `key` (a field's `sign`, a value's `sign_aries`), never `tag:`-prefixed.
- **Facet flags**: `isGroupable`, `isSortable` and `isSelectable` reject a tag they keep out. `isFilterable` only shapes the Filter menu.

A TypeScript `enum` is banned by lint: use an `as const` object with a union type of the same name, and `registerEnumType` for GraphQL.

## Metrics

`metrics` (no arguments) returns the `MetricCatalog` of measures and metrics. `calendarEvents` evaluates selected catalog metrics over the filtered events as a whole or per group in SQL, clipping `during_*` groups' spans to the queried overlap days. Event reads are analytical SQL; the catalog, tags and page records come through TypeORM repositories.

- **The catalog is data, the computation is code.** `measures`, `metrics`, and `metric_expressions` (a closure-table tree, loaded with `findTrees()`) are seeded by the caelundas-db migration. `MeasuresService` loads them once, builds each tree, and fails the load on a measure with no registry entry or another unit, a malformed tree, an unknown operator, or a metric that reads itself. `calendarEvents` takes metric **slugs** (plus `METRIC_ALIASES` such as `total-duration` → `duration`); an unknown one throws `BadRequestException` listing the known slugs.
- **The measure registry** (`MEASURE_REGISTRY` in `metrics/modules/measures`) says how each of the 18 measures is computed: its `aggregate` kind, how it reads an event, a percentile `argument`, whether it is `progressiveOnly`, and its unit. `progressiveOnly` keeps the events that carry the tag `temporality_progressive`. `MeasureSqlService` writes a kind as SQL over the matched events, `MeasuresService.compileExpression` writes an expression over them, and `deriveAdditive` derives what the catalog reports.
- **Percent of time**: the four percents divide the minutes of each event's interval clipped to the queried span by its length; covered is the union of the intervals (0 to 100), total is their sum (it may pass 100); a span of no length reads `null`.
- **Comparing**: the client requests a previous period by batching another aliased `calendarEvents` call with the date filter shifted earlier and merging the values client-side.
- **Groups**: a group measures its own distinct events; an event in two groups of a level counts in both.
- **Each facet is an OR, facets are ANDed**: a filter rule picking several tags of one field with `IS_ANY_OF` is the flat union (the event carries at least one picked value; picking the field itself means any of its values), with no branch split, and `IS_NONE_OF` is its opposite. An intersection is a second rule; opening a group or mirroring a Group level uses `IS_ANY_OF` because a level's picks are alternatives.
- **Open edges**: the statement compares an [open edge](../caelundas-db/AGENTS.md#open-edges) as the infinity the tables store. Its epoch and minutes read as null, so the measures skip it, and `toDurationSql` makes them infinite where events are filtered, sorted or grouped by length. `EventsService.toRecord` is the one place that turns it into the null the schema answers. A filter and its negation split the events between them, so `none of` keeps an open event that `any of` leaves out. `during_` keys cover an open edge up to the queried days, or else the days the events reach.
- **Event and tag fields**: a `CalendarEvent` has `name` and `note`, no `color`, `location`, or server-attached `groups`; tags, facets, and facet values carry a `slug`, and a value's `name` is prefixed with its field's name when another value shares it. `section` is for display only. The GraphQL schema names tags by bare `key` (`sign_aries`, `sign`) across every input and output boundary and keeps tag UUIDs inside.
- **Tests** seed events through the helpers in `testing/events-application.ts` (`insertCalendarEvent`, `tagCalendarEvent`, `refreshTagViews`), which use repositories, never the CLI.

## Infrastructure

`infrastructure/docker-compose.yml` builds and tags the `caelundas-api` image from `infrastructure/docker/application/api.Dockerfile`, and `infrastructure/helm-values.yaml` layers Caelundas's deployment values over `infrastructure/helm/kubernetes-deployment`. The `caelundas` namespace and its `ghcr-pull` image-pull secret come from persistence's `infrastructure/terraform/database` module, instantiated in `infrastructure/terraform/main.tf`.
