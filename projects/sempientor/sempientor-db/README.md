# SempientorDb: NestJS Database Project

## Quick Start

**Type**: Node.js database package (NestJS + TypeORM + PostgreSQL)

**Purpose**: A Node.js package containing the SempientorDb database schema and migrations.

## Development

### Entities and migrations

Keep entity classes under `src/` in `<module>.entities.ts` files, several per file. Add
each entity to `DATABASE_ENTITIES` in
`src/modules/database/data-source.constants.ts`; the shared
`createDataSource` helper reads this list for TypeORM's migration commands.
Keep migrations under `migrations/`. They are never run or synchronized on
application startup.

### Coinages and decisions

The tie between a coinage and an approved `review_decisions` row, and between their two definitions, is enforced by the application only; the database holds no constraint for it.

### Embeddings

`senses.embedding` is a nullable `halfvec(4096)` beside `embedding_model`, `embedding_dimensions` and `embedding_version`, which record what produced it. The migration creates an HNSW index on `l2_normalize(subvector(embedding, 1, 1024))::halfvec(1024)` with `halfvec_cosine_ops`, the 1024-dimension slice of the similarity funnel. Both need the pgvector `vector` extension in the `sempientor` schema, which the project role cannot create: see the [persistence README](../../common/persistence/README.md), and pass `extensions: ["vector"]` to `startDatabaseTestingModule` in an integration test. The column is `select: false`, so load it with an explicit `select`.

### Entity relationship diagram

The entity relationship diagram is generated from every TypeORM entity file
under `src/`. Do not edit the diagram between its markers by hand.

```bash
nx run sempientor-db:erd:write
nx run sempientor-db:erd:check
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
