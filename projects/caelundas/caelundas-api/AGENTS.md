# caelundas-api

Serves the astronomical events `caelundas-cli` writes to the Caelundas Postgres to `caelundas-web` over GraphQL, reading them through `CaelundasDatabaseModule` from `@codebase/caelundas-db`. It answers the queries `calendarEvents`, `calendarEventsByPath`, `attributes`, `metrics`, `skyfield`, `notifications`, `notificationEstimate` and `health`, takes the mutations `subscribeToNotifications` and `unsubscribeFromNotifications`, and nothing else, and runs locally on `CAELUNDAS_API_PORT`; `.env.default` sets 6173.

## Stack

- **GraphQL server**: Apollo Server via `@nestjs/apollo` (`ApolloDriver`).
- **Schema**: code-first and sorted, and the API builds it in memory at startup without writing a file. The committed `src/schema.gql` is what `nx run caelundas-api:graphql-schema:write` prints from the resolvers alone, with no database, so web codegen needs no running API; a pull request fails when it is stale.
- **Database**: Postgres through `CaelundasDatabaseModule` (`@codebase/caelundas-db`, which wraps the shared `DatabaseModule` from `@codebase/persistence`); no file is opened. Connects as `caelundas_username` to `caelundas_development`.`caelundas` with the `CAELUNDAS_POSTGRES_*` variables, which `environmentSchema` takes from `postgresEnvironmentSchema({ project: "caelundas" })`. Migrations run separately with `nx run caelundas-db:migration:run`.
- **Local startup**: `nx run caelundas-api:start` ensures local Postgres is healthy first and copies `configuration/.env.default` to `configuration/.env` only when the latter is absent. Migrations and ingestion remain separate.
- **CORS**: `ApiBootstrapModule` (`@codebase/interface`) provides the options the bootstrap enables, from `CAELUNDAS_API_CORS_ORIGINS` (comma separated, default empty; `.env.default` lists the web app's dev origins). No origin is allowed until you list one, so a browser app on another origin is refused by default; `*` allows every origin and suits only a public API. The bootstrap enables them on the application: the CORS middleware answers the browser's `OPTIONS` preflight before Apollo sees it, so Apollo's CSRF prevention, which would answer it with 400, never runs.

## Modules

- `events/` — reads the calendar's events, attribute counts and dataset summary from `caelundas_analytical` (`EventsService`): `query` runs a statement through `AnalyticalIngestService.query`, `countAttributes` counts through `EventsQueryService.compileAttributeCounts`, and `findRecords` loads one page's full records from Postgres. `events.entities.ts` holds `CalendarEvent` and `CalendarEventAttribute`. `events/modules/` holds:
  - `events-query/` — `EventsQueryService` compiles a `calendarEvents` read of one or several opened paths (`compile`) to one statement and the attribute counts (`compileAttributeCounts`), with `event-page/` (`EventPageService`: a page of events through `compilePage`), `events-span/` (`EventsSpanService`: the zone and the span each event is measured over), and `group-order/` (`GroupOrderService`: the order of the groups).
  - `calendar-events/` — serves `calendarEvents` and `calendarEventsByPath` (`CalendarEventsResolver`) and imports `calendar-events-read/` (`CalendarEventsReadService`) and `calendar-attributes/` (`CalendarAttributesResolver`) for `attributes`: composes `events`, `filtering`, `grouping`, `sorting`, `selection`, `pagination`, `measures`, and `attributes`, `calendar-events/modules/calendar-events-input/` (`CalendarEventsInputService`) validates the shared `query` (with `metrics`) and the `attributes` `filtering`, reads each opened `path`'s headings, reads the grouping and the sorting, writes each root out as its attributes through `calendar-events-roots/` (`CalendarEventsRootsService`), and refuses a bare `start` or `end` grouping, a value used as a facet or sort, and a field filtered by; `calendar-events/modules/calendar-events-read/` (`CalendarEventsReadModule`, `CalendarEventsReadService`) runs the query: one page of events or of groups for each path, one query being the list of one; `calendar-events/modules/calendar-attributes/` (`CalendarAttributesModule`, `CalendarAttributesResolver`, `CalendarAttributesService`) serves the `attributes` query.
  - `grouping/` — validates grouping facets, enforces `isGroupable`, and names each group key (`GroupingService`), with `grouping-map/` (`GroupingMapService`: says how each facet is stored, which `persistence`'s `QuerySqlGroupingService.compileHeadingJoin` turns into SQL).
  - `pagination/` (`PaginationService`: validates `PaginationInput` and slices top-level rows into `groupPage` when grouped or `eventPage` otherwise), `selection/` (`SelectionService`: enforces `isSelectable`, validates columns `name`, `start`, `end`, `duration`, and filters returned event columns and attributes), and `sorting/` (`SortingService`: resolves each sort facet, enforces `isSortable`, and places a field's values in rank order).
- `filtering/` — compiles the filter tree through `QuerySqlFilteringService.compileFilter` of [`@codebase/persistence`](../../common/persistence/README.md) and reads the days that bound it (`FilteringService`: `compile`, `readDates`). `event-filter-map/` / `EventFilterMapService` says how each field is stored; `events-binder/` / `EventsBinder` binds a statement's values and says where its events and their links are read; `event-filter-time-keys/` parses time keys and `event-filter-values/` reads values. An attribute's `isFilterable` flag only shapes the Filter menu: no filter is rejected for it.
- `health/` — serves `health` (`HealthResolver`, `HealthService`).
- `metrics/` — serves `metrics`, the metric and measure catalog query (`MetricsResolver`). `metrics/modules/` holds `measures/` (`MeasuresService`, with `catalog-builder/` / `CatalogBuilderService`) for loading `measures`, `metrics`, and `metric_expressions` and compiling expressions to SQL, with `measure-sql/` (`MeasureSqlService`: writes the select of one `measures` CTE, computing the 18 measures in `MEASURE_REGISTRY`).
- `notifications/` — notifies browsers by push of the one query each subscribed to ([Notifications](#notifications)): `NotificationsService` checks and keeps a subscription, `push-subscriptions/` stores it, `notification-query/` reads the moments its events happen, start and end, `notification-message/` writes what is said, `notification-delivery/` sends it through the browser's push service, and `notification-schedule/` does all of it each minute.
- `skyfield/` — serves `skyfield`, the real sky for a place and moment as equatorial data (right ascension and declination, every curve sampled at most a degree apart); how it is drawn is the reader's own choice, so no input describes a color, a size, or a view. `SkyfieldCatalogService` reads the stars, constellations, and borders from Postgres once at startup and computes everything no query changes; `SkyfieldSkyService` answers each query from that catalog, adding the parts of the ecliptic, the wheel, and the bodies the input asks for.
- `attributes/` — owns `AttributesService`, `attribute-rows/` (`AttributeRowsService`: the rows of the `attributes` answer, with `start`, `end` and the column filters `hour`, `weekday` and `text` added from constants), and `natural-order/` (`NaturalOrderService`): reads every root, field and value into an `AttributeIndex`, built as the API starts and once a DuckLake snapshot after (a root heads its fields and is their `section`), and maps between external keys (`idByKey` / `keyById`) and internal UUIDs. A stored `attributes.key` joins words with `_`; the API, filters and site write it hyphenated (`body-mars`), and `attributes.utilities.ts` alone converts it (`toExternalKey`). An attribute's `path` is its slugs joined by `_` (`PATH_SEPARATOR`), which everything compares; its `names` are only for display.

Modules nest under the one that drives them: `calendar-events` (with `calendar-events-input`, holding `calendar-events-roots`, `calendar-events-read`, and `calendar-attributes`), `events-query` (with `event-page`, `events-span`, and `group-order`), `grouping` (with `grouping-map`), `pagination`, `selection`, and `sorting` under `events`; `event-filter-map`, `event-filter-time-keys`, `event-filter-values`, and `events-binder` under `filtering`; `measures` (with `catalog-builder` and `measure-sql`) under `metrics`; `skyfield-bodies`, `skyfield-catalog` (with `skyfield-colors` and `skyfield-lines`), `skyfield-input`, `skyfield-sidereal-time`, and `skyfield-sky` (with `skyfield-ecliptic` and `skyfield-wheel`) under `skyfield`; `attribute-rows` and `natural-order` under `attributes`.

Module edges run one way: `notifications` reads `events`, `events-query`, `filtering`, `calendar-events-input` and `attributes`; `calendar-events` reads `events`, `filtering`, `pagination`, `selection`, `sorting`, `grouping`, `measures`, and `attributes`; `events` reads `events-query` and `attributes`; `events-query` reads `filtering`, `grouping`, `sorting`, `measures`, and `measure-sql`; `grouping` reads `attributes`; `selection` reads `attributes`; `sorting` reads `attributes` and `measures`; `metrics` owns `measures` without importing `events` or `attributes`. `grouping`, `sorting`, and `measure-sql` take the statement's `EventsBinder` from `filtering`, as a type only.

## Notifications

- **Anonymous.** A row of `caelundas_private.push_subscriptions` is the address and keys a browser's push service made for it, its link, its moments and, for a daily summary, its time and time zone: no account, no IP address. The address is the only thing that can read, replace or delete the row, and anyone holding it can send to the browser, so never log it, nor a `WebPushError`, which carries it.
- **The link is the query.** `link`, the site's own query string, is all a row says of its query. `readLinkFiltering` of `@codebase/presentation/query-language`, which the web app reads it with too, turns it into the filter, and the days come from that, on every subscribe and every minute. So never store the filter or the days, and never parse a link here. A link of a current period, such as `this-month`, has no days. Changing how the site writes `filtering` changes what stored links mean: read the old form as well. A link that cannot be read is logged each minute and its row kept, so a fix brings it back, and the browser can still turn it off.
- **One query a browser.** The address is the natural key, so subscribing again replaces the query, which is also how the web app extends its dates. Only a new link is answered with a notification, since the web app saves every tick.
- **Sent once.** A `@Cron` ticks each replica as each minute starts. `CLAIM_SQL` sets `claimed_until`, so one replica alone gets a subscription, and `checked_until` moves on only once its window is sent. A push service that is down or busy gives the claim back for the next minute, and one a stopped replica never settled runs out after ten; either way nothing over an hour late is sent. 404 and 410 delete the row. The claim is of the whole minute, so when one minute holds several notifications and the service stops between them, those it took are sent again with the rest, each in place of the first.
- **Daily summary.** At `summary_time` in `summary_zone`, so at the same time of day all year, a browser gets the query's lasting events going on then, the first to end first, ten named at most; nothing when none is. It can be asked for with no moment at all, and the estimate leaves it out.
- **Days.** Nothing is sent outside the filter's `date` rule. Warnings go out at noon in New York the day before the first day, three days before the last, and on the last. A row goes 30 days after its last day.
- **Limits.** A query expected to send over 600 notifications in its first 30 days from now on is refused, so is a browser past the 1,000th, as each query can cost a read every minute, and so is an address outside the known push services, since the API requests it.
- **Off without a key.** With `CAELUNDAS_API_VAPID_PRIVATE_KEY` empty, `publicKey` is null, nothing ticks, and the web app shows no control. In production Terraform makes the key (`infrastructure/terraform/push-key`) and keeps it in the `caelundas-push` Secret, which a pod reads as it starts: one older than the Secret stays off until it restarts. Changing the key breaks every subscription made with the old one.

## Filtering

An attribute is a `link` storage in the shared builder's map, its values' trailing numbers (Harmonic 6) being the `numbers` it compares. What an event's own columns answer, such as a day, an hour or text, is a `custom` one, which hands a plain comparison back to the builder as a `column`. The builder reads the links once a statement, a bit a rule: on 1,500,000 synthetic events, a month grouped by body takes 0.2 s under one rule, 0.4 s under 200 and 0.9 s under 1,000, where a subquery a rule ran out of memory at 64.

Keep the dates of a `date` rule, or of top-level time keys, as a plain condition ahead of the filter: the builder wraps each condition in `coalesce`, so only the plain one lets DuckLake skip files.

## Analytical SQL

An `attributes` read is one statement over `caelundas_analytical`: the counts. A `calendarEvents` read is one too, always in New York's zone (`TIMEZONE`), where every ingestion observes from, compiled by `EventsQueryService`, run through `AnalyticalIngestService.query` from `@codebase/persistence`. An events page then reads its records from Postgres. `calendarEventsByPath` reads 1 to 32 different paths, several times the page's size at most 25,000 groups or 3,200 events (`MAXIMUM_PATHS_EVENTS`, each read by its id), in that same one statement, every row carrying its path's place as `path`; one path is the list of one. A page of events is the shared builder's; every other `calendarEvents` statement is a CTE an input, leaving out any whose input asks nothing:

```sql
with events as (select … from calendar_events e where <the days>),
links as (select l.calendar_event_id, l.attribute_id from events e
  join calendar_event_attributes l on l.calendar_event_id = e.id and l.start = e.start
  where l.attribute_id in (…)),
filtering as materialized (select …, "opened"."path" from events e
  left join (<one pass over the links>) as held_1 on …
  cross join (values (0), (1)) as "opened"("path")
  where <the filter> and case "opened"."path" when 0 then … when 1 then … end),
grouping as materialized (select e.*, k0, k1, … from filtering e …),
measures as (select path, k0, k1, … from grouping group by path, k0, k1),
metrics as (…), sorting as (…)
select * from (
  (with kept as (select * from sorting where path = 0) select … limit … offset …)
  union all (…)) as pages
```

The path is the groups' first key, so the paths share every step but their page. Measuring each path in a `with` of its own instead gave the same answers, but took 20 s and ran out of memory where this takes 2 s: 32 bodies over the 1,500,000 events, with the covered measures. Only whole sets, one row a path even of no event, are measured path by path. With no date rule, a path's groups are measured over its own days.

With no dates there is no `links`, and `EventsBinder.links` names `calendar_event_attributes` itself. The links are entity-attribute-value rows, so what the filter, a sort and the progressive measures ask of them is answered in the one pass of `binder.joins`, in `filtering`; a facet and a distinct count join them again. Every uuid bound is an attribute, so `EventsBinder` narrows `links` to those. An id is a value's: a field is written out as its values from the `AttributeIndex`, so no read joins `attribute_trees`. Only `unique-attributes` and the attribute counts, which read every attribute, go to `calendar_event_attributes` themselves.

Best of the shapes tried, on 1,500,000 synthetic events with 20,200,000 links, median of five on pg_ducklake 1.1.0 rather than the production image, with the same answers as the statements before it, which joined `attribute_trees` and bounded the links by two subqueries a condition:

| Read                                 | Before  | `events` and `links` |
| ------------------------------------ | ------- | -------------------- |
| Seven weeks of aspects, grouped      | 816 ms  | 242 ms               |
| Seven weeks of aspects, a page       | 942 ms  | 251 ms               |
| Seven weeks of sign changes, by sign | 459 ms  | 228 ms               |
| Seven weeks, unfiltered, by body     | 209 ms  | 165 ms               |
| A year of aspects, two facets        | 946 ms  | 406 ms               |
| Every attribute's count, undated     | 4105 ms | 62 ms                |

Keep the ids in a `where` beside each join to them, as the shared builder does: the join alone reads every file of the links, which made the slowest whole-calendar read take 4.4 s, not 1.7 s.

The whole set stops at `metrics`. Never keep a second form of a statement or an in-memory filter, group, measure or order: change the compilers.

### What the shared builder compiles

| Read             | Compiled by                                          | Why                                                 |
| ---------------- | ---------------------------------------------------- | --------------------------------------------------- |
| The filter       | `compileFilter`                                      | [Filtering](#filtering)                             |
| A page of events | `compilePage`, sorting included (`EventPageService`) | Same speed                                          |
| Groups           | Our statement                                        | `compileFacet` cannot say them, or says them slower |

`compilePage` takes the filter's map, and a `column` or `number` storage a sort field. The days stay a plain condition inside `events`, ahead of the filter, and the map's `paging` reads a page past the last as the last. Best of three alternating runs over the ten built-in views and the development data, against the statement before it:

| Events pages                | Before  | `compilePage` |
| --------------------------- | ------- | ------------- |
| A month, 10 views           | 1157 ms | 1133 ms       |
| A year, 10 views            | 1145 ms | 1101 ms       |
| A year sorted by `body`     | 161 ms  | 152 ms        |
| A year sorted by `duration` | 65 ms   | 65 ms         |

`compileFacet` answers one facet and measures with `max`, `min`, `sum` and `count-distinct`. Every grouped read of the built-in views and of the calendar's counts by period has two facets, or a median or covered time, so it can say none of them. One facet counting events and minutes it can say. There, on one statement, best of four, with the same answers:

| One facet over a year | Our statement | `compileFacet` |
| --------------------- | ------------- | -------------- |
| `sign`                | 67 ms         | 83 ms          |
| `body`                | 104 ms        | 123 ms         |
| `kind`                | 75 ms         | 100 ms         |
| `month`               | 37 ms         | 27 ms          |
| `day`                 | 36 ms         | 29 ms          |

Its gain on a time step is about 10 ms, only unfiltered (under an attribute filter the two are within 6 ms), on the first page in the default order: it cannot read a page past the end as the last in one statement, or sort by anything but the count. So groups keep one form.

The SQL must parse in both Postgres and DuckDB. Bind through `EventsBinder.bind`, which casts from text (pg_duckdb loses a parameter's type otherwise), type a selected parameter with a cast from text to another type, and inline, not bind, text a function takes, such as the zone: one parameter DuckDB cannot type leaves every output column untyped, which pg_duckdb refuses. Compare days as dates, so DuckLake skips files.

- **pg_duckdb corrupts its heap** on some shapes: run `events.module.integration.test.ts`, which replays the month view that killed production, on every change to the statements.
- **The 256 MB cap** (`duckdb.max_memory`) is held by operators, not rows: count numbers, never text, distinct.
- **Two DuckLake threads** a read (`ANALYTICAL_QUERY_THREADS`): on three, a century of 5,000,000 events, grouped by `sign` with `covered-duration`, `median-duration`, `start` and `end`, runs out of the cap, even at 512 MB.

The analytical tables are filled by ingest, so a write shows up only after its next run. `testing/comparison/answers.json` holds digests of earlier answers, which `reads.ts` asks for in today's inputs; a changed digest means a changed API result.

## Vocabulary

The queries are `calendarEvents`, `attributes`, `metrics`, `skyfield` and `health`. `calendarEvents` takes the shared `query: QueryInput!` and `metrics: [String!]`, and `attributes` takes `filtering: FilteringInput`. A request may hold a list of ten at most (`GRAPHQL_SERVER_OPTIONS`, in Interface), each answered in its place, failures too. `queryInputSchema` from `@codebase/interface` checks them, built once in `calendar-events.constants.ts` with this API's limits (16 facets, a page of 25,000 groups or 1000 events, 128 metrics), and a bad one is a `BadRequestException`:

- **`filtering`**: one tree of `and`, `or`, `not` and `condition` nodes, at most 8 deep and 256 nodes (a value counts as a node, a `BETWEEN`'s two do not); `not` is the only negative. A field is an attribute (`IS` its values, the field itself for any of them, or `other` for none; `ALL_OF` each of them; `ANY` a value of it but none of those named, each of which must be its own; numbered values such as Harmonic also compare as numbers), `date` (`BETWEEN` two local days, either open, the events overlapping them, so two one-day rules keep the events running through both), `hour` and `duration` (number operators, with no bounds: an hour past 23 matches nothing, and a reversed `hour` range is refused; `duration` also takes its unit values as an attribute does), `weekday` (`IS`, or `ANY` but those named), `text` (`CONTAINS`), or a grouping step (`day`, `end-week` and the rest, `IS` their keys). `ANY` on a root is `ANY` on each of its attributes with values (`expandRootFilters`), an exception hiding everything that holds it; one none of them lists is refused. A rule the compiler cannot read is refused with its reason, never left out.
- **`grouping`**: `facets`, one slug each (a field, a time step or a root), a root standing for its groupable attributes, `start` and `end` among them by their first step, at most 16 in all; answered together, a group per combination of keys.
- **`path`**: the opened headings, outermost first (`sign/sign-aries`, or `sign/other` for Other), at most one a facet. The facets below them are grouped; with none left, the events are listed.
- **`sorting`**: `facets` of `field` and `order`, a root standing for its sortable attributes. A field is, first match wins, `group`, `name`, `count`, `duration`, `start`, `end`, a sortable attribute, or, for groups and the whole set, a metric slug. Events ignore `group` and `count`.
- **`selecting.attributes`**: event columns (`name`, `start`, `end`, `duration`) and attribute keys. **`metrics`**: metric slugs or aliases (`total-duration` for the metric behind the column `duration`).
- **`pagination`**: `page` from 1 and `size` (1 to 1000 events, or 25,000 groups), both required. A page past the end reads as the last.

What is grouped or asked decides the read:

| Facets left | Asked                              | Answer                                       |
| ----------- | ---------------------------------- | -------------------------------------------- |
| none        | nothing, columns or attributes     | `eventPage`, those event fields              |
| none        | only metrics                       | `groupPage` of one group, `facets: []`       |
| none        | metrics with columns or attributes | `BadRequestException`                        |
| some        | anything                           | `groupPage`, a group per combination of keys |

A group is `{ facets: [{ key, label }], values: [{ field, value }] }`, a facet per grouping facet left and a value per asked name, attributes then metrics: a metric's value, or a column's or attribute's distinct count.

- **Time keys**: `day`, `week` (Sunday first), `month`, `year`, `decade`, `century` (1900 is 1900–1999), `weekday` (Sunday = 0) and `hour` read as attributes: `<period>-<value>` the start, `end-…` the end. `start` and `end` are attributes whose grouping steps these are, so neither groups by itself. `temporality` and `duration` are stored fields; the event column `duration` only selects and sorts.
- **The `Other` group**: events fitting no key of a facet have `key: null`, ranked last, and open with the path slug `<facet>/other`.
- **Keys**: attributes are named by bare slug (a field's `sign`, a value's `sign-aries`), never prefixed. Only a field or a step is a facet or a sort and only a value is filtered by, so `attributes` answers `isGroupable` false for every value.
- **Flags**: `isGroupable`, `isSortable` and `isSelectable` reject an attribute they keep out. `isFilterable` only shapes the Filter menu.
- **The required filter**: `body` answers `isFilteringRequired` and a `defaultFilter` of the luminaries and planets stored (`DEFAULT_BODY_KEYS`), which leaves the Earth out. It tells the page what to send: a query without bodies is still answered, over every event.

A TypeScript `enum` is banned by lint: use an `as const` object with a union type of the same name, and `registerEnumType` for GraphQL.

## Metrics

`metrics` (no arguments) returns the `MetricCatalog` of measures and metrics. `calendarEvents` evaluates selected catalog metrics over the filtered events as a whole or per group in SQL. Event reads are analytical SQL; the catalog, attributes and page records come through TypeORM repositories.

- **The catalog is data, the computation is code.** `measures`, `metrics`, and `metric_expressions` (a closure-table tree, loaded with `findTrees()`) are seeded by the caelundas-db migration. `MeasuresService` loads them once, builds each tree, and fails the load on a measure with no registry entry or another unit, a malformed tree, an unknown operator, or a metric that reads itself. `calendarEvents` takes metric **slugs** in `metrics` (plus `METRIC_ALIASES` such as `total-duration` → `duration`); an unknown one throws `BadRequestException` listing the known slugs.
- **The measure registry** (`MEASURE_REGISTRY` in `metrics/modules/measures`) says how each of the 18 measures is computed: its `aggregate` kind, how it reads an event, a percentile `argument`, whether it is `progressiveOnly`, and its unit. `progressiveOnly` keeps the events that carry the attribute `temporality-progressive`. `MeasureSqlService` writes a kind as SQL over the matched events, `MeasuresService.compileExpression` writes an expression over them, and `deriveAdditive` derives what the catalog reports.
- **Percent of time**: the four percents divide the minutes of each event's interval clipped to the queried span by its length; covered is the union of the intervals (0 to 100), total is their sum (it may pass 100); a span of no length reads `null`.
- **Comparing**: the client requests a previous period with another `calendarEventsByPath` query, with the date condition shifted earlier and merging the values client-side.
- **Groups**: a group measures its own distinct events; an event in two groups of a facet counts in both.
- **Each facet is an OR, facets are ANDed**: an `IS` condition picking several values of one attribute is the flat union (the event carries at least one picked value; picking the field itself means any of its values), with no branch split, and `not` around it is its opposite. An intersection is a second condition.
- **Open edges**: the statement compares an [open edge](../caelundas-db/AGENTS.md#open-edges) as the infinity the tables store. Its epoch and minutes read as null, so the measures skip it, and `toDurationSql` makes them infinite where events are filtered, sorted or grouped by length. `EventsService.toRecord` is the one place that turns it into the null the schema answers. A filter and its negation split the events between them, so `none of` keeps an open event that `any of` leaves out.
- **Event and attribute fields**: a `CalendarEvent` has `name` and `note`, no `color`, `location`, or server-attached `groups`. The `attributes` answer is flat: every root, then every attribute (the column filters last), then every value (the weekdays last), one row a `slug`, each naming its `parents`; `operators` lists exactly what a filter on it takes (`ALL_OF` and `ANY` included where it has values), and a root has none and is neither grouped, sorted, filtered nor selected; `section` is for display only, and a value's `name` is prefixed with its attribute's name when another value shares it, unless it is a body's (`Earth`, beside `Element Earth`). The GraphQL schema names attributes by bare `key` (`sign-aries`, `sign`) across every input and output boundary and keeps their UUIDs inside.
- **Tests** seed events through the helpers in `testing/events-application.ts` (`insertCalendarEvent`, `attributeCalendarEvent`, `refreshAttributeViews`), which use repositories, never the CLI.

## Infrastructure

`infrastructure/docker-compose.yml` builds and tags the `caelundas-api` image from `infrastructure/docker/application/api.Dockerfile`, and `infrastructure/helm-values.yaml` layers Caelundas's deployment values over `infrastructure/helm/kubernetes-deployment`. The `caelundas` namespace and its `ghcr-pull` image-pull secret come from persistence's `infrastructure/terraform/database` module, instantiated in `infrastructure/terraform/main.tf`.
