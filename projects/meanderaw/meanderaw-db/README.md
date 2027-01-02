# MeanderawDb: NestJS Database Project

## Quick Start

**Type**: Node.js database package (NestJS + TypeORM + PostgreSQL)

**Purpose**: A Node.js package containing the MeanderawDb database schema and migrations.

## Development

### Entities and migrations

Keep entity classes under `src/` in `<module>.entities.ts` files, several per file. Add
each entity to `DATABASE_ENTITIES` in
`src/modules/database/data-source.constants.ts`; the shared
`createDataSource` helper reads this list for TypeORM's migration commands.
Keep migrations under `migrations/`. They are never run or synchronized on
application startup.

**This project differs:** `DatabaseModule` applies the pending migrations as an
application starts, so a migration only adds while old pods run. Nothing is ever
synchronized.

### Seeding a local database

Run `nx run meanderaw-db:seed`; see the
[persistence README](../../common/persistence/README.md#seeding-a-local-database).

### Entity relationship diagram

The entity relationship diagram is generated from every TypeORM entity file
under `src/`. Do not edit the diagram between its markers by hand.

```bash
nx run meanderaw-db:erd:write
nx run meanderaw-db:erd:check
```

See [documentation/entity-relationship-diagram.md](documentation/entity-relationship-diagram.md) for the generated diagram.

### Repeated facts

`nx run meanderaw-db:normalization-measure:write` records which tables repeat a fact, and
`nx run meanderaw-db:normalization-measure` prints what is new or gone since.
`nx run meanderaw-db:normalization-compare --base=origin/main` prints what a branch's
migrations add and remove. They need Docker, for a throwaway container with the
migrations. The `normalization-measure` and `normalization-compare` options in
[project.json](project.json) say where the rows to test come from. Without any, a
report lists only what the schema hints at, and no normal form. See the
[persistence README](../../common/persistence/README.md#what-each-finding-means)
for what each finding means.

They need the `cluster-reader` kubeconfig too, since the rows come from production
through the read-only `meanderaw_reader` login. See
[documentation/normalization.md](documentation/normalization.md) for the report.

## Key Files

- [project.json](project.json): Nx targets and project tags
- [src/modules/database/data-source.constants.ts](src/modules/database/data-source.constants.ts): Entity list and CLI data source
- [src/modules/database/database.module.ts](src/modules/database/database.module.ts): NestJS database module
- [src/modules/database/database.service.ts](src/modules/database/database.service.ts): Database service
- [documentation/entity-relationship-diagram.md](documentation/entity-relationship-diagram.md): Generated entity relationship diagram
- [documentation/normalization.md](documentation/normalization.md): Generated report of repeated facts
- [documentation/timings.md](documentation/timings.md): API timings at the full draw's size, and how to repeat them

## Conformetry

This project was generated from the [nestjs-database-project](../../../configuration/ic-suite/conformetry-templates/nestjs-database-project) conformetry template.

## 🏺 Meanderaw Database

**The meander's shape.** The Postgres schema for
[meanderaw-cli](../meanderaw-cli/README.md) and the apps that read the meanders: the TypeORM
entities for a meander row, the attributes and their
expression trees, and the links from a meander to each, with the migrations that build
their tables.

The tables are built by migration, never by synchronizing. `DatabaseModule` applies the
pending migrations as an application starts; `nx run meanderaw-db:migration:run` does so by
hand.

Each write marks the database, and a job copies the meanders and attributes each minute into
DuckLake tables in `meanderaw_analytical`, so Postgres needs `pg_duckdb`, `pg_ducklake` and
`pg_cron`.
