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

`1797200000001` is the baseline: it builds the tables on an empty database and does
nothing where `enumerrans.numbers` exists, or throws if `metric_expressions.path` is
missing there, since that database has to be rebuilt. `1798022796364` drops the tables of the
removed groups and filters. Reverting it recreates them empty, with `filters.numbers`
as `bytea`. `1798039131618` writes the DuckLake copy delta-encoded and uncompressed,
and marks it to be written again.

### Tags and analytical copies

`number_tags` links a number to its tags, and the view `tag_trees` lists every
tag's descendants, itself included. `tags.is_disabled` marks a tag with no known
members.

`enumerrans_analytical.numbers` is a DuckLake copy of `numbers`, sorted by
`value`, with one boolean column per tag (`near-perfect` is `near_perfect`), true
when the number carries that tag or any beneath it. A write to `numbers`,
`number_tags`, `tags` or `tag_edges` marks a change, and the pg_cron job copies
the table within about a minute, as the shared
[analytical ingest](../../common/persistence/README.md#analytical-ingest) does.
The migrations therefore need a database with `pg_duckdb` and `pg_ducklake`.

### Seeding a local database

Run `nx run enumerrans-db:seed`; see the
[persistence README](../../common/persistence/README.md#seeding-a-local-database).

It loads the numbers up to 10,000 with their tags and edges; pass
`-- --limit maximum=<number>` for another bound.

### Entity relationship diagram

The entity relationship diagram is generated from every TypeORM entity file
under `src/`. Do not edit the diagram between its markers by hand.

```bash
nx run enumerrans-db:erd:write
nx run enumerrans-db:erd:check
```

See [documentation/entity-relationship-diagram.md](documentation/entity-relationship-diagram.md) for the generated diagram.

### Repeated facts

`nx run enumerrans-db:normalization-measure:write` records which tables repeat a fact, and
`nx run enumerrans-db:normalization-measure` prints what is new or gone since.
`nx run enumerrans-db:normalization-compare --base=origin/main` prints what a branch's
migrations add and remove. They need Docker, for a throwaway container with the
migrations. The `normalization-measure` and `normalization-compare` options in
[project.json](project.json) say where the rows to test come from. Without any, a
report lists only what the schema hints at, and no normal form. See the
[persistence README](../../common/persistence/README.md#what-each-finding-means)
for what each finding means.

They need the `cluster-reader` kubeconfig too, since the rows come from production
through the read-only `enumerrans_reader` login. See
[documentation/normalization.md](documentation/normalization.md) for the report.

## Key Files

- [project.json](project.json): Nx targets and project tags
- [src/modules/database/data-source.constants.ts](src/modules/database/data-source.constants.ts): Entity list and CLI data source
- [src/modules/database/database.module.ts](src/modules/database/database.module.ts): NestJS database module
- [src/modules/database/database.service.ts](src/modules/database/database.service.ts): Database service
- [documentation/entity-relationship-diagram.md](documentation/entity-relationship-diagram.md): Generated entity relationship diagram
- [documentation/normalization.md](documentation/normalization.md): Generated report of repeated facts
- [documentation/timings.md](documentation/timings.md): API timings at 1,000,000 numbers, and how to repeat them

## Conformetry

This project was generated from the [nestjs-database-project](../../../configuration/ic-suite/conformetry-templates/nestjs-database-project) conformetry template.
