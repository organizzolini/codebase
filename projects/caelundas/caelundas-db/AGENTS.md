# CaelundasDb: NestJS Database Project

## Database source

- Keep TypeORM entities in `<module>.entities.ts` files under `src/`, several per file.
- Register entities in `DATABASE_ENTITIES` in
  `src/modules/database/data-source.constants.ts`.
- Keep project migrations under `migrations/`; the runtime never runs or
  synchronizes them.
- **Exception:** `DatabaseModule` applies the pending migrations at start, under
  an advisory lock, reading the `CAELUNDAS_DATABASE_MIGRATIONS` glob, so every
  migration must stay a file an image can build.
  Migrations must stay expand-only, since old pods run while the first new
  pod migrates. The squash re-timestamped the schema, so reset a local database
  that applied the earlier migrations with `nx run persistence:postgres:recreate`.
- A local database whose `migrations` table says all applied but whose tables
  lack a column an entity declares (a migration edited after it ran): `pg_dump`
  each table first (`-Fc --data-only -t <table>`), run
  `drop schema caelundas cascade; create schema caelundas`, start the API to
  re-apply the migrations, then restore `tags` before `tag_edges` as one `psql`
  script with `search_path` set, since the guard triggers use unqualified table
  names and `pg_restore`'s empty path fails them. Refresh the materialized views,
  then run `nx run caelundas-cli:start:refresh-metrics`, which takes tens of
  minutes at 1.4M links.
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
catalog tables, and the refresh of the materialized views. The facts are written by `caelundas-cli`'s `FactsService`.
`caelundas-cli` writes through it and `caelundas-api` reads through it.

## Architecture Overview

- **Framework**: NestJS + TypeORM, on `@codebase/persistence`: `DatabaseModule.forRoot`,
  `createDataSource`, `PostgresqlUpdatableEntity`, and the Testcontainers harness behind
  `@codebase/persistence/testing`. This project owns no connection logic.
- **Database**: `caelundas_development`.`caelundas` as `caelundas_username`, read through
  `CAELUNDAS_POSTGRES_*` only. No SQLite, and nothing registered on a connection.
- **Naming**: entities are named by class and never name a table; the shared plural
  snake-case strategy in `persistence` makes `CalendarEvent` the table `calendar_events`.
  Do not write a naming strategy here.

```text
src/
  index.ts                               # Public exports
  modules/database/                      # The database module
    database.module.ts                   # CaelundasDatabaseModule
    database.service.ts                  # isConnected, refreshViews
    database.constants.ts                # The project key
    data-source.constants.ts             # Entities, migrations, databaseDataSource
    modules/                             # *.entities.ts per module, several tables or views each
      calendar-events/                   # Calendar events and their tags, coordinate transformers
      facets/                            # Tags, dimensions, groups, filters: FacetEntity and CatalogEntity
      facts/                             # The facts and the tag sets
      measures/                          # Measures
      metrics/                           # Metrics and their expression trees
      skyfield/                          # The star and constellation catalog, bigint transformer
migrations/                              # The migrations, each with its .sql pair
```

## Rules

- **Every table's id is a database-assigned `uuidv7`,** except the expression closure table, the
  join table, the star and constellation catalogs and the edge tables, which keep
  natural keys.
- **The tags are a directed acyclic graph.** `Tag` is `@Graph({ edge: "TagEdge", nodes: () => Tag })`,
  so `tag_edges` (`source_node` the parent, `target_node` the child, primary key the pair, cascading) is
  generated, never hand-written. A tag with no incoming edge is a root; a tag may have several parents
  (Venus is under `body_planet_inner_personal` and under `body_planet_polarity_benefic`, Aries under `sign_zodiac`, Fire, Cardinal and Positive). `tags.parent_id` and TypeORM's `@Tree` closure
  table are gone. `tag_trees` is a materialized view, `(ancestor_id, descendant_id)` over a recursive
  walk of every path with the tag itself included and each pair once, refreshed first (concurrently) by
  `refreshViews`; read ancestors and descendants from it, never from a path. A `tag_edges_guard`
  trigger refuses an edge that closes a cycle, joins a tag to itself or gives a parent two children of
  one name or slug, and a deferred `tags_root_guard` constraint trigger refuses two roots of one name or
  slug. Both are hand edits of the migration, since the entity cannot declare them.
- **`calendar_events` upserts on its natural key** `(name, start, end, latitude,
longitude)`; never insert an event without it. Its columns are `name`, `note`, `start`,
  `end`, `timezone`, `latitude`, `longitude`; `location` and `color` were dropped (no
  producer set them and nothing needs them), and `start`/`end` are absolute instants whose
  zone is `timezone`.
- **A span the ephemeris limits cut off has an open edge,** stored as infinity: see [Open edges](#open-edges).
- **`tags.slug` is the machine-readable name,** `name` lowercased, each run of characters
  outside a-z and 0-9 replaced by one `-`, leading and trailing `-` trimmed (`Forming` is
  `forming`, `Post-Beltane` is `post-beltane`), unique among siblings like the
  name, by the two guard triggers (the same name may repeat elsewhere in the tree).
- **`tags.is_filterable`, `is_groupable`, `is_sortable` and `is_selectable` say what the web's menus offer,**
  `boolean not null default true` each, one set per tag whatever number of parents it has. They never say what
  is valid: a saved link or view that filters, groups, sorts or selects a tag whose flag is false still works.
  `caelundas-cli` declares them (`TAG_MENU_EXCLUSIONS`) and `TagsService` writes them on create and updates them
  on a rerun. `tags.is_default_group` (same type and default) says the tag is one of the defaults events group
  by when no level is picked; the attribute roots Body and Temporality are false.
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
  [documentation/metrics-facts.md](documentation/metrics-facts.md)). TypeORM keeps each generated column's
  expression in `typeorm_metadata`, which the migration fills with `current_database()` so the rows match
  whatever database it runs in. There are no `tag_nodes` or `calendar_event_tag_nodes` tables: read a tag's
  depth, root, path and rank from `tags`, `tag_edges` and `tag_trees`; a tag with several parents has
  a path for each, and a depth means the shortest.
- **`calendar_event_facts` is one measure at one filter a row,** `(filter_id, measure_id, measurement)`, in the
  unit of the measure, a plain table `FactsService.refresh(manager)` of `caelundas-cli` brings up to date, after `refreshViews` (upsert the new or changed,
  delete the gone; a refresh that changes nothing writes nothing). Only the measures that merge across days are
  stored (`events`, `perfective-events`, `progressive-events`, `duration`, `first-start`,
  `last-start`; a zero has no row), over every stored event, and never the six that do not
  (`unique-names`, `unique-tags`, `covered-duration`, the longest, shortest and median progressive duration),
  which the API reads from the events. A perfective event lasts no minutes and every other event is
  progressive, so the old `progressive-duration` equalled `duration` and was merged into it. `dimensions` are
  the ways events are sliced (`name`, `day`, `week`, `month`, `year`, `tag`); the time ones are a
  graph in `dimension_edges` (a `@Graph` edge: day to week and month, month to year), and
  `tag` is flat, its values the rows of `tags`. `groups` are sets of dimensions (`group_dimensions`), one
  dimension each for now, and stay a table for the dimensions that will not mirror a group. `filters`
  instantiate a group by pinning a `date`, a `tag_id` or an `event_name` (never a copied name): a day
  filter has no parent, and a tag filter sits beneath its day's filter and carries the day's `date` so a
  range of days is an index range; tag filters are not nested, since a tag may have several parents.
- **`calendar_event_tag_sets` is the materialized view the event path reads,** an event's `tag_ids` and
  `ancestor_tag_ids` as sorted GIN-indexed arrays, refreshed concurrently first. Filtering by a tag matches
  `tag_ids || ancestor_tag_ids`. Everything else an event row needs comes from `calendar_events`. The groups,
  filters, columns, sizes and the catalog are in [documentation/metrics-facts.md](documentation/metrics-facts.md)
  and [documentation/catalog-tables.md](documentation/catalog-tables.md); keep them current when they change.
  A view's `@Index` is created by the migration like a table's.
- **Two plpgsql functions give the planner honest row counts.** `expand_keys(text[])` (`ROWS 2`) expands the
  keys of a level into one row, or one null row for none, and `expand_tags(uuid[])` (`ROWS 6`) expands an
  array of tags. The API's metrics statements call them in place of `unnest` over a computed array, whose
  estimate of ten rows each multiplied level by level into millions and sent the planner to disk sorts, merge
  joins and JIT. They are plpgsql so Postgres does not inline them and lose the estimate; they live in the
  migration beside the view.
- **`measures`, `metrics` and `metric_expressions` are seeded reference data.** `measures` and
  `metrics` are catalogs (`slug`, `name`, `icon`, `note`, `unit`), a metric's `expression_id`
  roots its closure-table expression tree (no owner column, a `metric` node reads another metric
  through `metric_id`), and a measure stored in the facts carries its `aggregate` (`sum`, `min` or `max`),
  `expression` and `predicate`, SQL over `calendar_events` as `e` that the CLI's refresh and the API's
  reads build their statements from. They are seeded by the migration, never written from user input.
- **Natural keys are named `<table>_natural_key`** (the sync merges on them). `tags` key on `key`, a tag's slugs joined by `_` along its shortest path (ties by text), such as `sign_zodiac_aries`: `slug` repeats across the tree, and a tag under several parents takes the same key whichever path declares it. `caelundas-cli` computes it for a new tag (`TagPathsService.tagKey`); a migration backfilled the rest. The migration's SQL and `tagKey` choose the same path, so a backfilled and a fresh database agree. `metric_expressions` stays keyed on `id`: a node has no content column, and its parent is an id that differs per database, so a merge duplicates its trees. `filters_natural_key` is `NULLS NOT DISTINCT`, which TypeORM cannot declare.
- **Eleven migrations.** `1795725171000` creates the whole schema, the functions, the triggers, the tag trees and tag sets views and the seed included, and sets the role's default `search_path`, which PgBouncer drops from the startup parameters. `1796200000000` gives dimensions, groups, measures and metrics the `rank` every facet has, adds the source index the `@Graph` edge of `dimension_edges` declares, and points each dimension edge from the coarser dimension to the finer, so a parent is the one a dimension rolls up from, as in `tag_edges`. It also renames `filters.period` to `date`, but that was added after it had run in production; the `stars`, `constellations` and `constellation_edges` tables stay as they are. `1796300000000` removes the quarter: its dimension, its group, the facts filtered by it, and the edges through it, so a year sits directly over its months. `1796400000000` renames the unique indexes to `<table>_natural_key` and adds the two id keys. `1796600000000` adds `tags.key`, backfilled from the edges, and rebuilds `tags_natural_key` over it; it fails, naming the count, if a tag is unreachable or two share a key, and deletes nothing. `1797300000000` does that rename where it never ran. `1797400000000` merges the synodic stages beneath `planetary_synodic`, moves the sign dimensions beneath `sign_zodiac`, and rewrites the `/` in tag keys to `_`. `1797800000000` makes the minor and specialty aspects, the compound classes and the body classes filterable. `1797900000000` creates `constellation_boundaries`, the shared IAU borders: one row per border of a pair (`first_constellation_id`, `second_constellation_id`, a 0-based `sequence` for pairs with several disjoint borders), its `points` as `jsonb` `[rightAscensionHours, declinationDegrees]` J2000 vertices, and two `ON DELETE CASCADE` foreign keys to `constellations`. `1798000000000` adds the nullable `stars.name`, which stays null until the `skyfield` command next runs. `1798100000000` opens the spans the ephemeris limits cut off: it lets `start_local_hour` be null, deletes the repeats of a span stored at two clipped edges (the earliest id stays), sets the clipped edges infinite, moves those spans off their unit tag, and gives `window_events` and the measures their `isfinite` tests. Run `refresh-metrics` after it. Its one `squawk-ignore`, for the dropped `not null`, sits in the migration's SQL, so extraction writes it to `-up.sql`. Never edit a migration that has run: TypeORM records it by name, so a database that ran it never sees the edit; add the next one with `nx run caelundas-db:migration:generate`, then apply the hand edits the README lists.

- **`documentation/diagrams/metric-expressions.md` is generated** between its markers by
  `nx run caelundas-db:metric-expressions` (the `caelundas-cli` `metric-expressions` command, kept
  there because this project's callidescope limits leave no room for it) from the local database
  (`:check` compares); do not edit the block, and rewrite it when a metric or its expression changes.

## Open edges

The one rule every Caelundas project follows. The ephemeris data runs from 1900 to
2100, and a span that began before it or ends after it has an **open edge**: a
`start` of `-infinity` or an `end` of `infinity`, never a date in 1900 or 2100. An
instant is never open. Because the edge is an infinity, comparing, sorting,
filtering and clipping need no special case. It changes form only here:

| Boundary | What it does | Where |
| --- | --- | --- |
| Detection to database | Opens a span's edge at an ephemeris limit | `CalendarEventsService.openEdges` in `caelundas-cli` |
| Database to code | Reads `±Infinity` (`CalendarInstant`), and the local day as the text `-infinity` or `infinity` | `createMomentTransformer`, `createLocalDayTransformer` here |
| API to JSON | Answers null, as JSON has no infinity | `SelectionService.apply` in `caelundas-api` |
| JSON to page | Reads null as a day outside any event, which every view draws and sorts | `mapBatchEventPage` in `caelundas-web` |
| Page to text | Writes `∞` | `OPEN_EDGE_TIMES` in `caelundas-web` |

Two questions have no answer for an infinity, and the code that asks them tests for
one first (`isfinite`, `Number.isFinite`):

- **Which day or hour is it on?** None, so an event is in no group of its open edge.
  A `during_` group and a bar reach as far as the days shown.
- **How much does it add up to?** An open span counts in the `events` measure, not in
  `progressive-events` or `duration`, and carries `temporality_progressive` with no
  unit beneath it. Clipped to a period it does have a length, which that period's
  `duration` counts. To a filter, sort or group its length is longer than any number.

## Infrastructure

`infrastructure/terraform/database` is the Terraform module that creates the `caelundas` namespace, attaches the `ghcr-pull` image-pull Secret to its default service account so every Caelundas pod (`caelundas-api`, `caelundas-web`, and `caelundas-cli`) pulls private images with it, and generates the `caelundas_username` role's password as the `caelundas-postgres` Secret in both the platform namespace (where the postgres chart reads it) and `caelundas` (where the apps do). The Terraform root in `infrastructure/terraform/main.tf` instantiates it after `modules/kubernetes` creates the platform namespace.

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

Run `nx run caelundas-db:sync -- --source <endpoint> --target <endpoint>` to move
this project's tables between `local` and its `production` or `staging`
databases in the cluster, over a `kubectl port-forward` that closes afterwards.
Merging is the default and deletes nothing; add `--mode replace` to drop and
recreate the tables and `--dry-run` to preview. Run the dry run first, as
nothing asks for confirmation. See the
[persistence README](../../common/persistence/README.md#syncing-with-the-cluster).

A sync does not refresh the materialized views `tag_trees` and
`calendar_event_tag_sets`, and `--mode replace` cannot drop the tables they read
(`tags`, `calendar_events`, `calendar_event_tags`), so merge those. After a
sync, run `refresh materialized view concurrently tag_trees` and the same for
`calendar_event_tag_sets` in the target, which `refreshViews` does.
