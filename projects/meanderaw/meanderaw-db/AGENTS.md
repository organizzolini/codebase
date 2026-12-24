# MeanderawDb: NestJS Database Project

## Database source

- Keep TypeORM entities in `<module>.entities.ts` files under `src/`, several per file.
- Register entities in `DATABASE_ENTITIES` in
  `src/modules/database/data-source.constants.ts`.
- Keep project migrations under `migrations/`; the runtime never runs or
  synchronizes them.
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
      meanderaw-database-aggregates/     # Aggregate count entities and rebuild service
      meanderaw-database-patterns/       # Pattern shape counts and batched row streaming
testing/
  characteristics.ts                     # characteristicRecord fixtures for the tests
  meanders.ts                            # meanderRecord fixture for the tests
```

## Rules

- **Migrations build the schema, never synchronization.** Change `Meander`, then run
  `nx run meanderaw-db:migration:generate` and `nx run meanderaw-db:migration:run`.
- **Natural keys are named `<table>_natural_key`** (the sync merges on them): `meanders` on `code`, `characteristics` on `key`, both NOT NULL. Every other table has a natural primary key.
- **Migration timestamps never change.** A migration that has run is history.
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
nothing asks for confirmation. See the
[persistence README](../../common/persistence/README.md#syncing-with-the-cluster).
