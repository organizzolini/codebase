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

## Key Files

- [project.json](project.json): Nx targets and project tags
- [src/modules/database/data-source.constants.ts](src/modules/database/data-source.constants.ts): Entity list and CLI data source
- [src/modules/database/database.module.ts](src/modules/database/database.module.ts): NestJS database module
- [src/modules/database/database.service.ts](src/modules/database/database.service.ts): Database service
- [documentation/entity-relationship-diagram.md](documentation/entity-relationship-diagram.md): Generated entity relationship diagram

## Conformetry

This project was generated from the [nestjs-database-project](../../../configuration/ic-suite/conformetry-templates/nestjs-database-project) conformetry template.

## 🏺 Meanderaw Database

**The meander's shape.** The Postgres schema for
[meanderaw-cli](../meanderaw-cli/README.md) and the apps that read the meanders: the TypeORM
entities for a meander row, the catalog of characteristics, the tags and saved views, and the
bridges from a meander to each, with the migrations that build their tables.

The tables are built by migration, never by synchronizing. `DatabaseModule` applies the
pending migrations as an application starts; `nx run meanderaw-db:migration:run` does so by
hand.

Each write marks the database, and a job copies the meanders, tags and views each minute into
DuckLake tables in `meanderaw_analytical`, so Postgres needs `pg_duckdb`, `pg_ducklake` and
`pg_cron`.

### Tag query timings

Medians on an idle machine, with synthetic data at the full draw's size: 1,484,759 meanders and
41,573,252 links, meanders numbered in `rows` order. They ran in the repository's Postgres image,
at 2 CPUs, 3 GB of memory and 2 DuckDB threads, through `queryAnalytical`.

| Query                                                  | Time          |
| ------------------------------------------------------ | ------------- |
| First page of `rows = 4`                               | 40 ms         |
| Group `rows = 4`, or everything                        | 15 to 60 ms   |
| Sort `rows = 4`, or everything                         | 160 to 180 ms |
| Page, count or group a pattern of 10 to 14 conditions  | 275 to 330 ms |
| Copy every table into DuckLake, at the ingest's 256 MB | 13 to 16 s    |

Each condition reads every link of its tag, so one that most meanders meet adds about 30 ms.
Three choices keep it there:

- Number meanders in `rows` order. In any other, a pattern took about 700 ms.
- Match conditions on `meander_tags` alone, and read `meanders` only for the 50 numbers on the
  page. Reading its columns first ran out of the query's 384 MB.
- Keep DuckLake's default row groups. Smaller ones doubled the time.
