# CaelundasDb: NestJS Database Project

## Quick Start

**Type**: Node.js database package (NestJS + TypeORM + PostgreSQL)

**Purpose**: A Node.js package containing the CaelundasDb database schema and migrations.

## Development

### Entities and migrations

Keep entity classes under `src/` in `<module>.entities.ts` files, several per file. Add
each entity to `DATABASE_ENTITIES` in
`src/modules/database/data-source.constants.ts`; the shared
`createDataSource` helper reads this list for TypeORM's migration commands.
Keep migrations under `migrations/`. They are never run or synchronized on
application startup.

**Exception:** `DatabaseModule` here does apply the pending migrations when an
application starts, before it serves, under a Postgres advisory lock, so
replicas starting together migrate one at a time and the later ones find nothing
to apply. `CAELUNDAS_DATABASE_MIGRATIONS` is the glob it reads
(`.ts` beside the source, `.js` in an image), so every migration stays a file
at run time.

Two consequences. Migrating at startup means the old pods keep running while a
rollout's first new pod migrates, so every migration must stay expand-only
(add, never drop or rename what the previous release reads). `1798400000000` is
the exception: it replaces the tags and their links, so stop the CLI's runs of
the previous release, which would write the old tags again. `1798700000000`
renames the tag tables to attributes, `1798800000000` drops the old names and
rewrites keys, `1798900000000` merges and renames attributes,
`1799100000000` renames seven more, and `1799200000000` renames `event-type` to `kind`, so old pods
and the previous release's CLI do not work after them. And the earlier migrations were squashed into one with a new timestamp, so a local
database that applied them holds their rows in `caelundas.migrations` and
would try to create its tables again: reset it with
`nx run caelundas-db:recreate`, then start an application or run
`nx run caelundas-db:migration:run`.

### Seeding a local database

Run `nx run caelundas-db:seed`; see the
[persistence README](../../common/persistence/README.md#seeding-a-local-database).

It loads this UTC month's calendar events and their attributes, or those of
`-- --limit start=<date> --limit end=<date>`, and every row of the other listed
tables.

### Entity relationship diagram

The entity relationship diagram is generated from every TypeORM entity file
under `src/`. Do not edit the diagram between its markers by hand.

```bash
nx run caelundas-db:erd:write
nx run caelundas-db:erd:check
```

See [documentation/entity-relationship-diagram.md](documentation/entity-relationship-diagram.md) for the generated diagram.

### Repeated facts

`nx run caelundas-db:normalization-measure:write` records which tables repeat a fact, and
`nx run caelundas-db:normalization-measure` prints what is new or gone since.
`nx run caelundas-db:normalization-compare --base=origin/main` prints what a branch's
migrations add and remove. They need Docker, for a throwaway container with the
migrations. The `normalization-measure` and `normalization-compare` options in
[project.json](project.json) say where the rows to test come from. Without any, a
report lists only what the schema hints at, and no normal form. See the
[persistence README](../../common/persistence/README.md#what-each-finding-means)
for what each finding means.

They need the `cluster-reader` kubeconfig too, since the rows come from production
through the read-only `caelundas_reader` login. See
[documentation/normalization.md](documentation/normalization.md) for the report.

## Key Files

- [project.json](project.json): Nx targets and project tags
- [src/modules/database/data-source.constants.ts](src/modules/database/data-source.constants.ts): Entity list and CLI data source
- [src/modules/database/database.module.ts](src/modules/database/database.module.ts): NestJS database module
- [src/modules/database/database.service.ts](src/modules/database/database.service.ts): Database service
- [documentation/entity-relationship-diagram.md](documentation/entity-relationship-diagram.md): Generated entity relationship diagram
- [documentation/normalization.md](documentation/normalization.md): Generated report of repeated facts
- [documentation/tables/analytical-tables.md](documentation/tables/analytical-tables.md): The local-time columns, the attribute trees and the analytical copies
- [documentation/tables/catalog-tables.md](documentation/tables/catalog-tables.md): The 18 measures the migrations seed

## 🔭 Caelundas Database

**The calendar's shape.** The Postgres schema for
[caelundas-cli](../caelundas-cli/README.md) and caelundas-api: the TypeORM
entities, the one migration, and the service that rebuilds the read model.

This package is the single definition of what a Caelundas event _is_. The
command line writes through these entities and the API reads through them, so
neither carries its own idea of the schema. It names no SQLite, and registers
nothing on a connection.

## Usage

```ts
import { CaelundasDatabaseModule, CalendarEvent } from "@codebase/caelundas-db";
```

`CaelundasDatabaseModule` connects to `caelundas_development`.`caelundas` as
`caelundas_username` through
[`@codebase/persistence`](../../common/persistence/README.md)'s
`DatabaseModule.forRoot`, with its shared plural snake-case naming strategy.
`databaseDataSource`, in `src/modules/database/data-source.constants.ts`,
is the same configuration as a standalone `DataSource`, built with the shared
`createDataSource`, which is what the migration command line runs against.
Neither synchronizes. The module applies the migrations on start; the data
source runs them by hand.

Both read only `CAELUNDAS_POSTGRES_*`, never the root's unprefixed
`POSTGRES_*`, which are the shared container's admin login. The importing
application's `ConfigModule` must be global, and spreads
`postgresEnvironmentSchema({ project: "caelundas" })` into its own schema.

| Variable                      | Default                 |
| ----------------------------- | ----------------------- |
| `CAELUNDAS_POSTGRES_HOST`     | `localhost`             |
| `CAELUNDAS_POSTGRES_PORT`     | `5432`                  |
| `CAELUNDAS_POSTGRES_USERNAME` | `caelundas_username`    |
| `CAELUNDAS_POSTGRES_PASSWORD` | `caelundas_password`    |
| `CAELUNDAS_POSTGRES_DATABASE` | `caelundas_development` |
| `CAELUNDAS_POSTGRES_SCHEMA`   | `caelundas`             |

## The schema

| Entity                   | Table                                              | Holds                                                                                                 |
| ------------------------ | -------------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| `CalendarEvent`          | `calendar_events`                                  | One detected event for one observer location                                                          |
| `Attribute`              | `attributes`, `attribute_edges`, `attribute_trees` | The attribute graph: roots, attributes and their values; the generated `@Graph` edges and a tree view |
| `CalendarEventAttribute` | `calendar_event_attributes`                        | An event carrying an attribute                                                                        |
| `Star`                   | `stars`                                            | A star of the HYG catalog, keyed by its Hipparcos number, with its proper `name` if any               |
| `Constellation`          | `constellations`                                   | One of the 88 IAU constellations                                                                      |
| `ConstellationEdge`      | `constellation_edges`                              | A segment of a constellation's figure (`constellation_id`, `source_node`, `target_node`)              |
| `Measure`                | `measures`                                         | Seeded catalog: a thing measured about a group of events                                              |
| `Metric`                 | `metrics`                                          | Seeded catalog: a number shown, and the root of its expression tree                                   |
| `MetricExpression`       | `metric_expressions`, `metric_expressions_closure` | Seeded closure-table tree: how a metric is composed                                                   |

Entities are named by class: the shared naming strategy makes the tables
plural and the columns snake case, so no entity names a table or a schema.

- **Ids are `uuidv7`s the database assigns,** through
  `@codebase/persistence`'s `PostgresqlUpdatableEntity`, for `calendar_events`,
  `attributes` and the catalog tables. The expression closure table, the join table, the
  star and constellation catalogs, and the edge tables keep their natural
  keys.
- **`calendar_events` upserts on its natural key,** `(name, start, end,
  latitude, longitude)`, so a re-run updates the row it wrote and a second
  place adds rows of its own. It also holds a `note` and the `timezone`.
- **`attributes.slug` is the machine-readable name:** `name` lowercased, each run of
  characters outside a-z and 0-9 replaced by one `-`, leading and trailing `-`
  trimmed. It is unique among siblings, by two partial unique indexes beside the
  name's two.
- **`start` and `end` are `timestamptz`,** carried as `Moment`s in UTC by
  `createMomentTransformer`. **Latitude and longitude are `numeric(9,6)`,**
  carried as the text the driver returns, so the key compares exactly.
- **Whole numbers are `bigint`,** read back as numbers.

### Schema decisions

- **`location` and `color` are not columns.** Every one of the 50,113 development events had
  both null: no detector sets them, the CLI only copied `event.location ?? null` and
  `event.color ?? null` through, the web falls back on its attribute and type colors when an event
  has none, and a location is already its `latitude` and `longitude`. The iCalendar writer
  emitted `LOCATION` and `COLOR` only when set.
- **The local time is stored.** `start` and `end` stay absolute `timestamptz`, and the zone is
  `timezone`. `start_local_day`, `end_local_day` (`date`) and `start_local_hour` (`smallint`) are
  generated columns, `(start at time zone timezone)::date` and `extract(hour from ...)`, which
  Postgres 18 accepts because `timezone(text, timestamptz)` is immutable (only a `::text` cast is
  refused); the entity marks them `insert: false, update: false`, so nothing writes them. The
  duration minutes, temporality and weekday are computed inline; [documentation/tables/analytical-tables.md](documentation/tables/analytical-tables.md) has the expressions.

## The read model

There are no derived attribute tables: an attribute's parents are the rows of `attribute_edges`, its
ancestors and descendants the materialized view `attribute_trees` (every path of the
graph walked once, refreshed first by `refreshViews`), and an event's attributes are
`calendar_event_attributes`. A field has no parent and a value has one, its field.

### What the reads query

The API reads events and their attributes, and the analytical copies
hold the rest. The metrics facts, their filters, groups and dimensions, and the tag
sets view were dropped in `1798200000000`. The functions `window_events`, `expand_keys` and `expand_tags` were dropped with them.
[documentation/tables/analytical-tables.md](documentation/tables/analytical-tables.md) describes what remains.

## The analytical tables

`caelundas_analytical` holds DuckLake copies of `calendar_events`,
`calendar_event_attributes`, `attributes`, `attribute_edges` and `attribute_trees`, under the same names
and columns, except that `calendar_event_attributes` also carries its event's `start`.
The two tables with `start` are partitioned by `year("start")` and sorted by it.
They are not entities, so the entity relationship diagram leaves them out.

Writes to the four source tables mark a change, and a pg_cron job copies all five
tables each minute while there is one, through
`caelundas_analytical.ingest_analytical_data`. See the
[persistence README](../../common/persistence/README.md#analytical-ingest). To
ingest now, or to see what would be copied:

```bash
nx run caelundas-db:ingest --args="--environment local --dry-run"
nx run caelundas-db:ingest --args="--environment staging"
```

The migrations need DuckLake (pg_duckdb and pg_ducklake, with the role granted
`ducklake_superuser`), which every test database has.
They also schedule a pg_cron job, which every project's role may do.

## Migrations

```bash
nx run caelundas-db:migration:generate           # Diff entities → new migration
nx run caelundas-db:migration:run                # Apply pending migrations
nx run caelundas-db:migration:revert             # Roll back the last one
nx run caelundas-db:migration:show               # List applied and pending
```

The `migration` target is the shared one from the root `nx.json` target
defaults, declared here as
`"migration": { "options": { "module": "src/modules/database" } }`.
Each migration has its `-up.sql` and `-down.sql` beside it, linted by `sqlfluff` and
checked by `squawk`. `1795725171000` creates the whole schema; `1796200000000` adds a
`rank` to dimensions, groups, measures and metrics, the source index of `dimension_edges`,
and flips each dimension edge so the coarser dimension is the parent; `1796300000000` removes the
quarter dimension and group, with the facts filtered by it, and links a year over its months; `1796400000000` names each natural key `<table>_natural_key`,
renaming the unique indexes and adding one over the id of `attributes` and `metric_expressions`;
`1796600000000` adds `tags.key`, each tag's slugs along its shortest path joined by `/` (by `_` from `1797400000000`, as in `sign_zodiac_aries`), backfills it, and makes `tags_natural_key` unique on it, so a merge matches tags. `metric_expressions` stays keyed on its id.
`1797300000000` renames `filters.period` to `date` where an earlier version of `1796200000000` left it.
`1798000000000` adds the nullable `stars.name`.
`1798100000000` creates the analytical tables and their ingest. `1798200000000` drops the metrics facts, filters, groups, dimensions and the tag sets view; its `down` recreates them with their seeds. The functions `window_events`, `expand_keys` and `expand_tags` were dropped with them.
`1798300000000` stores the spans the ephemeris limits cut off with an infinite edge in place of
1900-01-01 or 2100-12-31, deleting the repeats that makes; the next ingest copies them to the analytical
tables. Its `down` puts the limits back, but neither the deleted repeats nor the unit tags.
`1798400000000` turns the stored deep tags into flat fields and values: every event keeps each
meaning its old tags and their ancestors had. Readers carry on and writers wait, about 107 seconds on
500,000 events. An unmapped key fails it, a database with no tags is left alone, and its `down` refuses
once an event has a flat tag.
`1798500000000` adds the nullable `tags.section`, the menu heading of a field or the section of a value,
to `attributes` and its analytical copy, and fills it for the known fields and values; the next ingest copies
them. Only about a second of inserts follows it, so tag reads wait only moments: it first waits for a
running ingest, then up to 45 seconds for a read to finish. All pending migrations share one transaction, so a later one must not
take a lock that stops a reader before slow work.
`1798600000000` links stored solar, twilight, lunar and eclipse events to their Sun or Moon and Luminary
from their event type, inserting only, in about 1 second on 500,000 events. A missing body tag such an event
needs fails it, running it again adds nothing, and its `down` removes those events' body links.
`1798700000000` renames `tags`, `tag_edges`, `tag_trees` and `calendar_event_tags` (its `tag_id`) to
`attributes`, `attribute_edges`, `attribute_trees` and `calendar_event_attributes` (`attribute_id`) in both
schemas, with their indexes, constraints, triggers and guard functions, copying no row, and reschedules the
ingest job under the same name. It leaves the old names as updatable views. It waits for a running ingest; a run the job
starts before it commits waits, then fails whole, and the next one copies.
The job changes at once, so if the migration then rolls back, the job fails each minute, copying nothing,
until the migration is run again.
`1798800000000` puts the attributes on two levels below nine roots, renames Event Type to `event-subtype`,
adds the new `event-type` and `sign-division` with their links, renames the `unique-tags` measure and metric
to `unique-attributes`, and drops the eight old-name views. It fails, counting them, on events without exactly
one subtype, and, naming them, on attributes other than the roots left without a parent. It locks `attributes`, `attribute_edges` and
`calendar_event_attributes` against writes, not reads, until it commits: on 2 million events and 25 million
links it took 54 seconds, writing 3 GB of WAL, and its `down` 3 seconds. The views go last, so no reader waits.
`1798900000000` says each thing about an event once. It drops the attributes others imply (`event-subtype`, `sign-division`,
`synodic-cycle`, `synodic-stage`), merges `station` into `direction`, `eclipse` into `eclipse-type`, and the wheel and hexadecan year
divisions into `eighths` and `sixteenths`, and renames `moon-phase`, `solar-apsis`, `lunar-apsis`, `aspect-rank` and `eclipse-frame`.
Renamed attributes keep their ids and links. It fails, counting them, on events without exactly one event type and eclipses
without exactly one eclipse type, and locks as `1798800000000` does. It took under 7 seconds on 61,000 events. Its `down` derives every
removed value from those an event still has, restoring the same links.
`1799000000000` adds the Earth to the bodies, between Venus and Mars, and links it and `body-type_planet` to the stored events
it takes part in: solar, terrestrial and eclipse events, and lunar apsides. It locks no table, and fails, naming it, on an attribute
such events need and lack. Its `down` removes those links and the Earth.
`1799100000000` renames seven values in place so each reads without its attribute's name, such as `lunar-phase_full` to
`lunar-phase_full-moon`, and spells CMB in capitals in the stored events too, so a later detection finds them again.
`1799200000000` renames the Event Type attribute to Kind, its key `event-type` to `kind` and its values' `event-type_…` to `kind_…`,
keeping every id and link.
`1799300000000` creates `push_subscriptions` in a schema of its own, `caelundas_private`, so that neither the read-only login nor
a sync to staging or a local database, which both take the whole `caelundas` schema, ever holds a browser's push address.
Its `down` drops every subscription.
The first carries hand edits
after `generate`: it creates `typeorm_metadata` for the generated columns' and the view's rows (the
generated columns' use `current_database()`), and its files open with the lock and statement timeouts
the other projects' carry, scoped to the migration's transaction with `SET LOCAL`.
It ends by setting the caelundas role's default `search_path` to its schema (`ALTER ROLE ... SET search_path`), which PgBouncer would otherwise drop from the startup parameters, and `down` resets it.
The seed (the measures, the metrics, their expression trees with the
closure rows, then each metric's `expression_id`) and the two functions `expand_keys` and `expand_tags`
and the seed of the dimensions, their edges, the `groups` and the table comment are further additions, placed before the view. The `tag_edges_guard` and `tags_root_guard` triggers (no cycle, no repeated name or slug among siblings or roots) are hand edits too, placed before the closure view.

`1798100000000` is written entirely by hand, since `generate` knows nothing of
DuckLake. It sets the database's own `ducklake.default_table_path` before the
first DuckLake table, and creates the tables, their `_source` views (`start` on
the attribute links, and the attribute tree walked live, since a refresh of `attribute_trees` marks
no change), the change triggers, the procedure, and the job. It freezes a copy of
the SQL of persistence's `AnalyticalIngestService.install` rather than importing it,
because TypeORM loads a migration natively and a later change to the helper must
not change what ran. Its job is scheduled from the `cron` database through a
second connection, so it is not in the extracted `.sql` pair. A column added to
one of the five tables needs the same column on its analytical copy, in the same
migration.

## Drawing the attribute tree

```bash
nx run caelundas-db:render-attribute-tree
nx run caelundas-db:render-attribute-tree --args="--truncate-depth 2 --output-markdown attributes.md --overwrite"
```

The `render-attribute-tree` target runs the `persistence` `render-tree-data` command
over `Attribute` in `facets.entities.ts`, a `@Graph` entity whose generated `attribute_edges` join its own
rows, so an attribute with two parents is drawn under each (one node and two edges in the
flowchart, a listing under each parent in the file tree). `render-attribute-graph` runs
`render-graph-data` over the same entity and draws the edges alone, arrow from parent
to child. It prints a Mermaid flowchart, or with `--diagram filetree`
Mermaid's beta file tree, which needs Mermaid 11.14 or later. Both
are committed, and the flowchart is the default. `--args` takes the
command's filter, sort, depth, breadth, paging, and output options. An attribute's
`icon` and `note` are drawn with its name, and siblings come in their `rank`. The
`--overwrite` flag lets a rerun replace `attributes.md`, because an existing output
file is otherwise refused, as `postgresql-export` refuses an existing `--file`.

The target loads no `.env` file, so export the connection variables in your
shell first. For the local container, run this from the workspace root to load
them from `configuration/.env.default`:

```bash
set -a; . projects/caelundas/caelundas-db/configuration/.env.default; set +a
```

`CAELUNDAS_POSTGRES_USERNAME`, `CAELUNDAS_POSTGRES_PASSWORD`, and
`CAELUNDAS_POSTGRES_DATABASE` are required. `CAELUNDAS_POSTGRES_HOST`,
`CAELUNDAS_POSTGRES_PORT`, and `CAELUNDAS_POSTGRES_SCHEMA` default to
`localhost`, `5432`, and `caelundas`.

The shell builds the connection URI from them, so a password containing any
reserved URI character (`@`, `:`, `/`, `%`, `?`, or `#`) or whitespace must be
percent-encoded; an unencoded `#` starts a fragment and truncates the password.
The URI is passed on the command
line as `--source-uri`, as it is for `postgresql-export` and
`postgresql-import`, so other local users can read it, password included, with
`ps`. The command masks it in everything it prints or logs.

## Drawing the constellation lines

```bash
nx run caelundas-db:render-constellation-graph --args="--limit 31"
nx run caelundas-db:render-constellation-graph --args="--filter constellationId=UMa"
```

`ConstellationEdge` is a hand-written `@Graph({ directed: false })` edge: each row
joins two stars by Hipparcos number (`source_node`, `target_node`, from
`@GraphSource()` and `@GraphTarget()`) and belongs to a constellation through its
own `constellation_id`, marked `@GraphLabel()`. The generated edge form has no owner
column, since not every graph has subgraphs, so the constellation's figure uses
this form. Callers save a `Constellation` with its `edges`, and read
`Constellation.edges` with `relations`. A star reaches its edges through
`Star.outgoingEdges` and `Star.incomingEdges`. `@GraphLabel()` on
`Constellation.name` titles each figure's box through the relation of
`constellation_id`, and on `Star.hipparcosNumber` labels each star's node through
the relation of `source_node`. The `render-constellation-graph` target
runs the `persistence` `render-graph-data` command over `ConstellationEdge`, with
the same connection variables and `--args` as the attribute tree above. Each
connected group of stars is a neighborhood, drawn as its own Mermaid subgraph
titled with its constellation's name, and its lines are drawn without the
label. Constellations that share a star are one neighborhood and keep their
labels on the lines. A single constellation is one neighborhood, so it draws
with no subgraph.

Mermaid draws at most 500 edges and all constellation lines exceed it, so
page with `--limit 31`, which draws every 31 neighborhoods as a diagram of its
own, or add `--page 1`, repeating `--page` for several, to draw only those. Or pick one constellation with
`--filter constellationId=UMa`.

## Committed diagrams

[`attribute-tree-flowchart-data.md`](documentation/diagrams/attribute-tree-flowchart-data.md),
[`attribute-tree-filetree-data.md`](documentation/diagrams/attribute-tree-filetree-data.md),
[`attribute-graph-data.md`](documentation/diagrams/attribute-graph-data.md) and
[`constellation-graph-data.md`](documentation/diagrams/constellation-graph-data.md)
hold the diagrams of a local database, named `{entity}-{tree|graph}-data.md`,
with the attribute tree's `--diagram` between them. Each opens with an index of links and
holds one small diagram per root group (an attribute shared by several parents is drawn
once, in orange, with all its parent edges), so none is one tall stack; the file tree
is a plain text tree, an attribute under several parents listed once and marked `(also under …)`. Regenerate them with the
connection variables set (`render-attribute-graph --args="--output-markdown
projects/caelundas/caelundas-db/documentation/diagrams/attribute-graph-data.md --overwrite"` draws the edges):

```bash
nx run caelundas-db:render-attribute-tree --args="--diagram flowchart --output-markdown projects/caelundas/caelundas-db/documentation/diagrams/attribute-tree-flowchart-data.md --overwrite"
nx run caelundas-db:render-attribute-tree --args="--diagram filetree --output-markdown projects/caelundas/caelundas-db/documentation/diagrams/attribute-tree-filetree-data.md --overwrite"
nx run caelundas-db:render-constellation-graph --args="--output-markdown projects/caelundas/caelundas-db/documentation/diagrams/constellation-graph-data.md --overwrite"
```

## Drawing the metric expressions

```bash
nx run caelundas-db:metric-expressions         # rewrite the block from the local database
nx run caelundas-db:metric-expressions:check   # fail when the file differs
```

The `metric-expressions` target runs the `caelundas-cli` `metric-expressions`
command, which reads `metrics` and `metric_expressions` through
`CAELUNDAS_POSTGRES_*` (export them as for the diagrams above) and rewrites the
marker block of
[`metric-expressions.md`](documentation/diagrams/metric-expressions.md): a table of every
metric's slug, name, unit and expression in infix form, then one Mermaid
flowchart per unit, each metric a small subgraph in rows. Operators are hexagons, measures rectangles named with
their slug, and metrics read by another metric stadiums; each
edge to an operand carries its position. The prose around the markers is yours.
The `check` configuration compares without writing, and like the rest of the
render targets it needs the local database, so it is not a CI gate.

## Test

```bash
nx run caelundas-db:vitest:unit
nx run caelundas-db:vitest:integration   # needs Docker
```

The integration suites start a throwaway Postgres 18, run the real migrations,
insert base rows, refresh, and assert the view's grains, hash, attribute columns and
event names, the seeded catalog and trees, and that every metrics rollup answers
each metric as the raw events do.

## Conformetry

This project was generated from the [nestjs-database-project](../../../configuration/ic-suite/conformetry-templates/nestjs-database-project) conformetry template.
