# EnumerransDb: NestJS Database Project

## Quick Start

**Type**: Node.js database package (NestJS + TypeORM + PostgreSQL)

**Purpose**: A Node.js package containing the EnumerransDb database schema and migrations.

## Development

### Entities and migrations

Keep entity classes under `src/` in `<module>.entities.ts` files, several per file. Add
each entity to `DATABASE_ENTITIES` in
`src/modules/database/data-source.constants.ts`; the shared
`createDataSource` helper reads this list for TypeORM's migration commands.
Keep migrations under `migrations/`. They are never run or synchronized on
application startup.

**Exception:** `DatabaseModule` here does apply the pending migrations when an
application starts, under an advisory lock, so replicas starting together migrate one
at a time. `ENUMERRANS_DATABASE_MIGRATIONS` is the glob it reads (`.ts` beside the
source, `.js` in an image), and the API and the CLI bundle the folder. It never
synchronizes the schema.

### Tags and analytical copies

`number_tags` links a number to its tags, and the view `tag_trees` lists every
tag's descendants, itself included. `tags.is_disabled` marks a tag with no known
members.

`enumerrans_analytical` mirrors `numbers` (sorted by `value`), `number_tags`
(sorted by `tag_id`, `value`), `tags`, `tag_edges` and `tag_trees` in DuckLake.
A write to a source table marks a change, and the pg_cron job copies the tables
within about a minute, as the shared
[analytical ingest](../../common/persistence/README.md#analytical-ingest) does.
The migrations therefore need a database with `pg_duckdb` and `pg_ducklake`.

### Entity relationship diagram

The entity relationship diagram is generated from every TypeORM entity file
under `src/`. Do not edit the diagram between its markers by hand.

```bash
nx run enumerrans-db:erd:write
nx run enumerrans-db:erd:check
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
