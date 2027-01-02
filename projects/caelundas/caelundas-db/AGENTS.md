# CaelundasDb: NestJS Database Project

## Database source

- Keep each TypeORM entity in its own `<entity>.entities.ts` file under `src/`, with a
  table name, a table comment and a `<table>_natural_key` unique constraint.
- Register entities in `DATABASE_ENTITIES` in
  `src/modules/database/data-source.constants.ts`.
- Keep project migrations under `migrations/`; the runtime never runs or
  synchronizes them.
- **Exception:** `DatabaseModule` applies the pending migrations at start, under
  an advisory lock, reading the `CAELUNDAS_DATABASE_MIGRATIONS` glob, so every
  migration must stay a file an image can build.
  Migrations must stay expand-only, since old pods run while the first new
  pod migrates. The squash re-timestamped the schema, so reset a local database
  that applied the earlier migrations with `nx run caelundas-db:recreate`.
- A local database whose `migrations` table says all applied but whose tables
  lack a column an entity declares (a migration edited after it ran): `pg_dump`
  each table first (`-Fc --data-only -t <table>`), run
  `drop schema caelundas cascade; create schema caelundas`, start the API to
  re-apply the migrations, then restore `attributes` before `attribute_edges` as one `psql`
  script with `search_path` set, since the guard triggers use unqualified table
  names and `pg_restore`'s empty path fails them. Refresh the materialized views.
- Preserve project-specific entities and migrations when updating shared
  configuration.

## Entity relationship diagram

Run `nx run caelundas-db:erd:write` to update
`documentation/entity-relationship-diagram.md`. Run
`nx run caelundas-db:erd:check` to verify it. Do not edit the generated
content between the PostgreSQL entity relationship diagram markers.

## CaelundasDatabase: Postgres Schema Library

## Quick Start

**Type**: NestJS library (`type:package`), published to no registry

**Purpose**: The Postgres schema Caelundas shares: entities, the migrations, the metrics
catalog tables, and the refresh of the materialized views. `caelundas-cli` writes through it and `caelundas-api` reads through it.

## Architecture Overview

- **Framework**: NestJS + TypeORM, on `@codebase/persistence`: `DatabaseModule.forRoot`,
  `createDataSource`, `PostgresqlUpdatableEntity`, and the Testcontainers harness behind
  `@codebase/persistence/testing`. This project owns no connection logic.
- **Database**: `caelundas_development`.`caelundas` as `caelundas_username`, read through
  `CAELUNDAS_POSTGRES_*` only. No SQLite, and nothing registered on a connection.
- **Naming**: every `@Entity` states its table's `name` and a `comment` saying what a row is,
  both literal strings. The name is the plural snake case of the class (`CalendarEvent` is
  `calendar_events`), as the shared strategy in `persistence` names the columns.
  Do not write a naming strategy here.

```text
src/
  index.ts                               # Public exports
  modules/database/                      # The database module
    database.module.ts                   # CaelundasDatabaseModule
    database.service.ts                  # refreshViews
    database.constants.ts                # The project key
    data-source.constants.ts             # Entities, migrations, databaseDataSource
    modules/                             # One class per *.entities.ts, each file named after its class
      attribute/                         # Attributes and the materialized view of their tree
      calendar-event/                    # Calendar events, coordinate transformers; modules/ holds their attribute links
      constellation/                     # The star and constellation catalog, bigint transformer
      facet-entity/                      # The abstract bases FacetEntity and CatalogEntity
      measure/                           # Measures
      metric/                            # Metrics and their expression trees
migrations/                              # The migrations, each with its .sql pair
```

## Rules

- **Every table's id is a database-assigned `uuidv7`,** except the expression closure table, the
  join table, the star and constellation catalogs and the edge tables, which keep
  natural keys.
- **The attributes are a graph two levels deep:** roots (such as Body), the attributes beneath each (Body Type),
  and the values of one attribute each (Mars). A level is read from the depth, never stored. Keys are unique:
  `root_<slug>`, `<attribute>` and `<attribute>_<value>`. `Attribute` is `@Graph({ edge: "AttributeEdge", nodes: () => Attribute })`,
  so `attribute_edges` (`source_node` the parent, `target_node` the child, primary key the pair, cascading) is
  generated, never hand-written; the schema still allows any acyclic graph. An event links every value
  that applies to it, and never an attribute or a root. `attributes.parent_id` and TypeORM's `@Tree` closure
  table are gone. `attribute_trees` is a materialized view, `(ancestor_id, descendant_id)` over a recursive
  walk of every path with the attribute itself included and each pair once, refreshed first (concurrently) by
  `refreshViews`; read ancestors and descendants from it, never from a path. An `attribute_edges_guard`
  trigger refuses an edge that closes a cycle, joins an attribute to itself or gives a parent two children of
  one name or slug, and a deferred `attributes_root_guard` constraint trigger refuses two roots of one name or
  slug. Both are hand edits of the migration, since the entity cannot declare them.
- **`calendar_events` upserts on its natural key** `(name, start, end, latitude,
  longitude)`; never insert an event without it. Its columns are `name`, `note`, `start`,
  `end`, `timezone`, `latitude`, `longitude`; `location` and `color` were dropped (no
  producer set them and nothing needs them), and `start`/`end` are absolute instants whose
  zone is `timezone`.
- **A span the ephemeris limits cut off has an open edge,** stored as infinity: see [Open edges](#open-edges).
- **`attributes.slug` is the machine-readable name,** `name` lowercased, each run of characters
  outside a-z and 0-9 replaced by one `-`, leading and trailing `-` trimmed (`Forming` is
  `forming`, `Post-Beltane` is `post-beltane`), unique among siblings like the
  name, by the two guard triggers (the same name may repeat elsewhere in the tree).
- **`attributes.is_filterable`, `is_groupable`, `is_sortable` and `is_selectable` say what the web's menus offer,**
  `boolean not null default true` each, one set per attribute whatever number of parents it has. They never say what
  is valid: a saved link or view that filters, groups, sorts or selects an attribute whose flag is false still works.
  Every attribute is offered everywhere, save Duration to Sort and Select, whose `duration` is the event column, every value only to Filter and Group, and no root anywhere;
  `caelundas-cli` declares that and `AttributesService` writes it on create and updates it on a rerun.
  `attributes.is_default_group` is true for Kind and Body.
- **`attributes.section` is display only,** nullable: a value's section in its attribute's list. An attribute stores none, as the API answers its root's name. It is never an attribute, picked or in a link.
- **Renames to know:** `stars.hip` is `hipparcos_number`; `constellations.zodiac` is
  `is_zodiac`; `constellation_edges` has `constellation_id` (its owner), and `source_node` and
  `target_node`, the `@Graph` decorator's defaults; it is a hand-written edge entity because the
  generated form has no owner column.
- **Instants are `timestamptz`, coordinates `numeric(9,6)`, whole numbers `bigint`.** Each
  has a transformer in its module's `*.utilities.ts`; `squawk` rejects `integer` in a table.
- **`calendar_events` stores its local time.** `start_local_day` and `end_local_day` (`date`) and
  `start_local_hour` (`smallint`, null for an open start) are `GENERATED ALWAYS AS (...) STORED` from `start`/`end` `at time zone
  timezone` (Postgres 18 treats `timezone(text, timestamptz)` as immutable), declared on the entity with
  `generatedType: "STORED"`, `asExpression`, `insert: false` and `update: false`, so no insert, upsert or
  update ever writes them (the CLI's upsert names its columns). `start_local_day` is indexed. The weekday is
  `extract(dow from start_local_day)`; duration minutes and temporality are computed inline (see
  [documentation/analytical-tables.md](documentation/analytical-tables.md)). TypeORM keeps each generated column's
  expression in `typeorm_metadata`, which the migration fills with `current_database()` so the rows match
  whatever database it runs in. There are no `tag_nodes` or `calendar_event_tag_nodes` tables: read an attribute's
  depth, root, path and rank from `attributes`, `attribute_edges` and `attribute_trees`; an attribute with several parents has
  a path for each, and a depth means the shortest.
- **The metrics facts are gone.** `calendar_event_facts`, `filters`, `groups`, `group_dimensions`, `dimensions`, `dimension_edges` and the `calendar_event_tag_sets` view were dropped in `1798200000000`. The functions `window_events`, `expand_keys` and `expand_tags` were dropped with them. The API reads events and their attributes, and the analytical copies in `caelundas_analytical` hold the rest. [documentation/analytical-tables.md](documentation/analytical-tables.md) describes what remains.
- **`measures`, `metrics` and `metric_expressions` are seeded reference data.** `measures` and
  `metrics` are catalogs (`slug`, `name`, `icon`, `note`, `unit`), a metric's `expression_id`
  roots its closure-table expression tree (no owner column, a `metric` node reads another metric
  through `metric_id`), and a measure carries its `aggregate` (`sum`, `min` or `max`), `expression` and
  `predicate`, SQL over `calendar_events` as `e`; no statement reads them since `1798200000000` dropped the
  facts. They are seeded by the migration, never written from user input.
- **Natural keys are `@Unique("<table>_natural_key", [...])` constraints** (the sync merges on them), on every table but those whose primary key is natural; the database unit test checks each. `attributes` key on `key`: `root_` and a root's slug, an attribute's slug, or that and the value's joined by `_`, such as `sign_aries`; `caelundas-cli` computes it for a new attribute (`AttributePathsService.attributeSlugPath`). `metric_expressions` stays keyed on `id`: a node has no content column, and its parent is an id that differs per database, so a merge duplicates its trees.
- **Twenty-three migrations.** `1795725171000` creates the whole schema, the functions, the triggers, the tag trees and tag sets views and the seed included, and sets the role's default `search_path`, which PgBouncer drops from the startup parameters. `1796200000000` gives dimensions, groups, measures and metrics the `rank` every facet has, adds the source index the `@Graph` edge of `dimension_edges` declares, and points each dimension edge from the coarser dimension to the finer, so a parent is the one a dimension rolls up from, as in `tag_edges`. It also renames `filters.period` to `date`, but that was added after it had run in production; the `stars`, `constellations` and `constellation_edges` tables stay as they are. `1796300000000` removes the quarter: its dimension, its group, the facts filtered by it, and the edges through it, so a year sits directly over its months. `1796400000000` renames the unique indexes to `<table>_natural_key` and adds the two id keys. `1796600000000` adds `tags.key`, backfilled from the edges, and rebuilds `tags_natural_key` over it; it fails, naming the count, if a tag is unreachable or two share a key, and deletes nothing. `1797300000000` does that rename where it never ran. `1797400000000` moves the synodic and sign tags and rewrites `/` in keys to `_`, and `1797800000000` sets more tags filterable. `1797900000000` creates `constellation_boundaries`, the shared IAU borders: one row per border of a pair (`first_constellation_id`, `second_constellation_id`, a 0-based `sequence` for pairs with several disjoint borders), its `points` as `jsonb` `[rightAscensionHours, declinationDegrees]` J2000 vertices, and two `ON DELETE CASCADE` foreign keys to `constellations`. `1798000000000` adds the nullable `stars.name`, which stays null until the `skyfield` command next runs. `1798100000000` adds the `caelundas_analytical` DuckLake copies and their ingest, all by hand. `1798200000000` drops the metrics facts, filters, groups, dimensions and the tag sets view, and its down recreates them, seeds included. The functions `window_events`, `expand_keys` and `expand_tags` were dropped with them. `1798300000000` opens the spans the ephemeris limits cut off: it lets `start_local_hour` be null, deletes the repeats of a span stored at two clipped edges (the earliest id stays), sets the clipped edges infinite, and moves those spans off their unit tag. Its writes mark a change, so the next ingest copies them. Its one `squawk-ignore`, for the dropped `not null`, sits in the migration's SQL, so extraction writes it to `-up.sql`. `1798400000000` moves stored deep tags and links to the flat fields and values, holding the old-to-new key mapping and every tag as `caelundas-cli` writes it: a change to the taxonomy needs its own migration or re-ingest, not an edit here. It does nothing where no tags are stored, fails naming any key it does not map, locks `tags`, `tag_edges` and `calendar_event_tags` against writes (not reads) while it rewrites them (107 s on 500,000 events), and its `down` refuses once an event has a flat tag. It deletes rows the previous release reads, so it is not expand-only. It runs first and takes no lock that stops a reader: keep it so, since every pending migration shares one transaction. `1798500000000` adds the nullable `tags.section` to `tags` and its analytical copy and fills it for the known fields and values; the ingest copies the values. Only about a second of inserts follows it, so its `ACCESS EXCLUSIVE` locks last only moments: it waits for a running ingest, then up to 45 s for readers. `1798600000000` links stored solar, twilight, lunar and eclipse events to their Sun or Moon and Luminary from their event type, inserting only (about 1 s on 500,000 events); it fails naming a body tag such an event needs and lacks, and its `down` removes those events' body links. `1798700000000` renames `tags`, `tag_edges`, `tag_trees` and `calendar_event_tags` (`tag_id`) to the attribute names, in both schemas and in the ingest job, renaming in place, and leaves each old name as a plain view. After it, do not run the previous release's `caelundas-cli`: its refresh of `tag_trees` by name fails on a view. An ingest the job starts while it runs fails whole, and the next one copies. `1798800000000` adds the nine roots and the `sign-division` values, renames Event Type to `event-subtype`, adds a new `event-type`, links each event's type and division, and drops those views. It does nothing to data where no attributes are stored, fails counting events without exactly one subtype and naming any attribute but a root left without a parent, renames the `unique-tags` measure and metric to `unique-attributes`, locks the attribute tables against writes, not reads, while it inserts (48 s of 54 s for 2.1 million links on 2 million events), and drops the views last. A change to the taxonomy needs its own migration. Its `down` restores the earlier keys, links and views. `1798900000000` drops the attributes others imply, merges those that said the same and renames five in place, keeping their ids and links. It fails counting events without exactly one event type or eclipses without exactly one eclipse type, and its `down` derives every removed value again. `1799000000000` adds `body_earth` between Venus and Mars, moving the later bodies' ranks down one, and links it and Planet to stored solar, terrestrial, eclipse and lunar apsis events. It inserts links without locking the tables, fails naming an attribute such an event needs and lacks, and its `down` takes both back. `1799100000000` renames seven values in place, keeping their ids and links, so that each reads without its attribute's name, and spells CMB in capitals in the stored events' `name` and `note` too, since `name` is in their natural key. `1799200000000` renames `event-type` to `kind`, in its values' keys too, keeping ids and links. `1799400000000` turns the unique indexes `attributes_natural_key`, `measures_natural_key`, `metrics_natural_key` and `metric_expressions_natural_key` into constraints over the same indexes, building none, and comments each table. It changes no row, so the previous release keeps working: it waits for a running ingest, then up to 10 s for each table's readers and writers, such as a `caelundas-cli` store, and takes its four `ACCESS EXCLUSIVE` locks last, for moments. Its `down` builds the four indexes again. Never edit a migration that has run: TypeORM records it by name, so a database that ran it never sees the edit; add the next one with `nx run caelundas-db:migration:generate`, then apply the hand edits the README lists.

- **`documentation/diagrams/metric-expressions.md` is generated** between its markers by
  `nx run caelundas-db:metric-expressions` (the `caelundas-cli` `metric-expressions` command, kept
  there because this project's callidescope limits leave no room for it) from the local database
  (`:check` compares); do not edit the block, and rewrite it when a metric or its expression changes.

- **`caelundas_analytical` mirrors five tables** (`calendar_events`, `calendar_event_attributes` with the event's
  `start`, `attributes`, `attribute_edges`, `attribute_trees`) in DuckLake, ingested by pg_cron through a procedure frozen in
  `1798100000000`. A migration that changes one of their columns changes the copy too. See the README.

## Open edges

The one rule every Caelundas project follows. The ephemeris data runs from 1900 to
2100, and a span that began before it or ends after it has an **open edge**: a
`start` of `-infinity` or an `end` of `infinity`, never a date in 1900 or 2100. An
instant is never open. Because the edge is an infinity, comparing, sorting,
filtering and clipping need no special case. It changes form only here:

| Boundary              | What it does                                                                                | Where                                                       |
| --------------------- | ------------------------------------------------------------------------------------------- | ----------------------------------------------------------- |
| Detection to database | Opens a span's edge at an ephemeris limit                                                   | `CalendarEventsService.openEdges` in `caelundas-cli`        |
| Database to code      | Reads `±Infinity` (`CalendarEdge`), and the local day as the text `-infinity` or `infinity` | `createMomentTransformer`, `createLocalDayTransformer` here |
| API to JSON           | Answers null, as JSON has no infinity                                                       | `EventsService.toRecord` in `caelundas-api`                 |
| JSON to page          | Reads null as a day outside any event, which every view draws and sorts                     | `mapBatchEventPage` in `caelundas-web`                      |
| Page to text          | Writes `∞`                                                                                  | `OPEN_EDGE_TIMES` in `caelundas-web`                        |

Two questions have no answer for an infinity. The code that asks them tests for one
first (`isfinite`, `Number.isFinite`), or reads its epoch, which DuckDB answers with
null and every aggregate skips. Never subtract two edges in SQL: DuckDB raises an error.

- **Which day or hour is it on?** None, so an event is in no group of its open edge.
  A `during_` group and a bar reach as far as the days shown.
- **How much does it add up to?** An open span counts in the `events` measure, not in
  `progressive-events` or `duration`, and carries `temporality_progressive` with no
  unit beneath it. Clipped to a period it does have a length, so a `during_`
  group counts it in both. Where events are filtered, sorted or grouped by length, it is longer
  than any number.

## Infrastructure

The `caelundas` namespace, its `ghcr-pull` image-pull Secret, and the `caelundas_username` role's password come from [infrastructure/terraform/database](infrastructure/terraform/database/main.tf), which calls the `database` Terraform module every deployed project shares, described in [persistence](../../common/persistence/AGENTS.md#infrastructure). The one Terraform root, in [infrastructure](../../../infrastructure/README.md), calls the folder; it is never applied alone.

## Commands

```bash
nx run caelundas-db:typecheck-code,lint-code,format-code,deprecate-code,guard-code
nx run caelundas-db:vitest:unit
nx run caelundas-db:vitest:integration   # Docker: a Testcontainers Postgres runs the real migration
nx run caelundas-db:migration:generate   # Needs the shared Postgres or any with the caelundas role
```

See the [write-tests skill](../../../.agents/skills/write-tests/SKILL.md) and the
[write-typescript skill](../../../.agents/skills/write-typescript/SKILL.md).

## Syncing with the cluster

To fill a local database for testing, run `nx run caelundas-db:seed` (add
`-- --limit start=<date> --limit end=<date>` for other days): it migrates, copies this month's
production events, and ingests them. Add a new table to its `--table` list in
`project.json`. See the
[persistence README](../../common/persistence/README.md#seeding-a-local-database).

Without `CLUSTER_READER_KUBECONFIG` the seed fails, as it cannot reach production.
Generate events offline instead: run `nx run caelundas-cli:start` with `START_DATE`
and `END_DATE` set. Keep the range to a few weeks, as detection takes minutes, and
include a date with the events you need, since a rare one such as an eclipse may
fall outside it.

Run `nx run caelundas-db:sync -- --source <endpoint> --target <endpoint>` to move
this project's tables between `local` and its `production` or `staging`
databases in the cluster, over a `kubectl port-forward` that closes afterwards.
Merging is the default and deletes nothing; add `--mode replace` to drop and
recreate the tables and `--dry-run` to preview. Run the dry run first, as
nothing asks for confirmation. See the
[persistence README](../../common/persistence/README.md#syncing-with-the-cluster).

Send new events with `--table attributes --table attribute_edges --table calendar_events --table calendar_event_attributes`, since a merge of every table fails on or duplicates `metric_expressions`. A merge never deletes, so after a roster or naming change:

1. Ingest the old and new code over the same windows into two scratch databases.
   The events in production and the old run but not the new one, by natural key,
   are the ones to delete. Report those in neither run and leave them.
2. Rehearse the deletion, the merge and one ingest on a copy of production at the
   pod's memory limit, then load-test the API on it at its own limits: more events
   can exhaust its heap even when the merge succeeds.
3. Delete by id and natural key in one transaction that checks its counts, then merge.

**Stored compounds from before [#3508](https://github.com/Organizzolini/codebase/issues/3508) are replaced, not renamed.** Pentagrams and hexagrams took their symbols in discovery order, stelliums cut by a run's edge kept a wrong start or end, and compounds changing on a run's first minute were missed. Only a new detection knows the right rows, so re-detect the stored ranges, delete the old rows with the steps above, and merge. Merging without the deletion leaves both copies.

A merge does not refresh the materialized view `attribute_trees`, which reads `attributes` and `attribute_edges`; `--mode replace` of either refreshes it. After a merge, run `refresh materialized view concurrently attribute_trees` in the target, which `refreshViews` does.
