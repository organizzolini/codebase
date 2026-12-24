# MeanderawDb: NestJS Database Project

## Database source

- Keep TypeORM entities in `<module>.entities.ts` files under `src/`, several per file.
- Register entities in `DATABASE_ENTITIES` in
  `src/modules/database/data-source.constants.ts`.
- Keep project migrations under `migrations/`; the runtime never runs or
  synchronizes them.
- **This overrides the line above, which the project template fixes:**
  `DatabaseModule` applies the pending migrations at start, under an advisory
  lock, and never synchronizes. Register each in `MEANDERAW_DATABASE_MIGRATIONS`,
  and keep it safe while old pods run: add only, and drop something in a later
  release.
- Preserve project-specific entities and migrations when updating shared
  configuration.

## Entity relationship diagram

Run `nx run meanderaw-db:erd:write` to update
`documentation/entity-relationship-diagram.md`. Run
`nx run meanderaw-db:erd:check` to verify it. Do not edit the generated
content between the PostgreSQL entity relationship diagram markers.

## Project-specific guidance

## Quick Start

**Type**: NestJS library (`type:package`), published to no registry

**Purpose**: The Postgres schema meanderaw shares: the `Meander` entity, its
migrations, and the service that persists and reads meander rows.
`meanderaw-cli` writes through it, and the apps that read the meanders will too.

## Architecture Overview

- **Framework**: NestJS + TypeORM, on `@codebase/persistence`: `DatabaseModule.forRoot`,
  `createDataSource`, `PostgresqlUpdatableEntity`, and the Testcontainers harness behind
  `@codebase/persistence/testing`. This project owns no connection logic.
- **Database**: `meanderaw_development`.`meanderaw` as `meanderaw_username`, read through
  `MEANDERAW_POSTGRES_*` only.
- **Naming**: entities are named by class; the shared snake-case strategy in `persistence`
  makes `Meander` the table `meanders`. Do not write a naming strategy here.

```text
migrations/                              # Migrations and their .sql pairs
src/
  index.ts                               # Public exports
  modules/database/                      # The database module
    database.module.ts                   # MeanderawDatabaseModule
    database.service.ts                  # Save, read, and count meander rows
    database.constants.ts                # Project, insert chunk size, bigint transformer
    data-source.constants.ts             # Entities, migrations, databaseDataSource
    modules/
      characteristic/                    # Characteristic catalog, bridge, and record types
      meander/                           # Meander entity and record/shape types
      tag/                               # Tags, their trees and links, and refreshTagTrees
      view/                              # Saved views and PATTERN_DEFINITIONS
      meanderaw-database-aggregates/     # Aggregate count entities and rebuild service
testing/
  characteristics.ts                     # characteristicRecord fixtures for the tests
  meanders.ts                            # meanderRecord fixture for the tests
```

## Rules

- **Migrations build the schema, never synchronization.** Change `Meander`, then run
  `nx run meanderaw-db:migration:generate` and `nx run meanderaw-db:migration:run`.
- **Natural keys are named `<table>_natural_key`** (the sync merges on them): `meanders` on `code`, `characteristics` on `key`, both NOT NULL. Every other table has a natural primary key; `tags` on `slug`.
- **Migration timestamps never change.** A migration that has run is history.
- **`meander_tags` has no foreign keys.** Whoever writes meanders or tags writes their links.
- **Whoever writes meanders assigns `number` in `rows` order** (then columns, then code): `rows` is always filtered, so DuckLake reads only that slice of each tag's links.
- **Write meanders, their tags or views inside `inMeanderWriteTransaction`**, so two writers take turns.
- **Call `refreshTagTrees` after writing `tags` or `tag_edges`**, in the same transaction.
- **The DuckLake copies** in `meanderaw_analytical` are filled by the ingest the newest migration installs, so tests migrate with `analytical: true`. A new column needs its copy's column too.
- **The package has no dependency on `meanderaw-cli`.** Evaluator types stay in the CLI;
  the characteristics column is typed loosely here until #2277 replaces it.

## Commands

```bash
nx run meanderaw-db:migration:run        # Build or update the meanders table
nx run meanderaw-db:migration:generate   # Write the next migration after an entity change
nx run meanderaw-db:vitest:integration   # Integration tests against a Postgres container
```

## Syncing with the cluster

Run `nx run meanderaw-db:sync -- --source <endpoint> --target <endpoint>` to move
this project's tables between `local` and its `production` or `staging`
databases in the cluster, over a `kubectl port-forward` that closes afterwards.
Merging is the default and deletes nothing; add `--mode replace` to drop and
recreate the tables and `--dry-run` to preview. Run the dry run first, as
nothing asks for confirmation. A merge copies `meander_tags` as it is, and its
numbers and tag ids differ between databases, so sync tags with `--mode replace`. See the
[persistence README](../../common/persistence/README.md#syncing-with-the-cluster).
