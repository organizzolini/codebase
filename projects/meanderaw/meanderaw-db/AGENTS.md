# MeanderawDb: NestJS Database Project

## Database source

- Keep TypeORM entities in `<module>.entities.ts` files under `src/`, several per file.
- Register entities in `DATABASE_ENTITIES` in
  `src/modules/database/data-source.constants.ts`.
- Keep project migrations under `migrations/`; the runtime never runs or
  synchronizes them.
- **Exception:** `DatabaseModule` applies the pending migrations at start, under an advisory
  lock, and never synchronizes. Register each in `MEANDERAW_DATABASE_MIGRATIONS`,
  and keep it safe while old pods run: add only, and drop something in a later
  release.
- Preserve project-specific entities and migrations when updating shared
  configuration.

## Infrastructure

The `meanderaw` namespace, its `ghcr-pull` image-pull Secret, and the `meanderaw_username` role's password come from [infrastructure/terraform/database](infrastructure/terraform/database/main.tf), which calls the `database` Terraform module every deployed project shares, described in [persistence](../../common/persistence/AGENTS.md#infrastructure). The one Terraform root, in [infrastructure](../../../infrastructure/README.md), calls the folder; it is never applied alone.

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
      attribute/                         # Attributes and their expression trees
      meanderaw-database-aggregates/     # Aggregate count entities and rebuild service
testing/
  characteristics.ts                     # characteristicRecord fixtures for the tests
  meanders.ts                            # meanderRecord fixture for the tests
```

## Rules

- **Migrations build the schema, never synchronization.** Change `Meander`, then run
  `nx run meanderaw-db:migration:generate` and `nx run meanderaw-db:migration:run`.
- **Natural keys are named `<table>_natural_key`** (the sync merges on them): `meanders` on `code`, `characteristics` on `key`, both NOT NULL. `attributes` on `slug`, and `attribute_expressions` on `id`, as no column identifies a node. Every other table has a natural primary key.
- **Migration timestamps never change.** A migration that has run is history.
- **Meanders link to values only**, through the `Meander.attributes` relation, never a field.
- **Write meanders or attributes inside `MeanderawDatabaseService.inWriteTransaction`**, so two writers take turns.
- **Every query is sorted**: a statement that can return several rows ends in an `ORDER BY` that decides the order completely.
- **The DuckLake copies** in `meanderaw_analytical` are filled by the ingest the newest migration installs. A new column needs its copy's column too.
- **The package has no dependency on `meanderaw-cli`.** Evaluator types stay in the CLI;
  the record's attributes are typed loosely here until #2277 replaces it.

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
nothing asks for confirmation. A merge translates the ids in `meander_attributes`
and the trees, but deletes nothing: the target keeps its replaced trees until the
next draw removes them. See the
[persistence README](../../common/persistence/README.md#syncing-with-the-cluster).
