# AffirmancyDb: NestJS Database Project

## Quick Start

**Type**: Node.js database package (NestJS + TypeORM + PostgreSQL)

**Purpose**: A Node.js package containing the AffirmancyDb database schema and migrations.

## Development

### Entities and migrations

Keep entity classes under `src/` in `<module>.entities.ts` files, several per file. Add
each entity to `DATABASE_ENTITIES` in
`src/modules/database/data-source.constants.ts`; the shared
`createDataSource` helper reads this list for TypeORM's migration commands.
Keep migrations under `migrations/`. They are never run or synchronized on
application startup.

### Checked text columns

Postgres checks every row, so a bad value fails the insert. A `slug` is lower
kebab case (`the-fool`). An `emoji` is only emoji: pictographs, a variation
selector, skin tones, keycap digits, flags and zero-width joined sequences; null passes
where the column is optional. A `symbol` is a text glyph: no white space, no
U+FE0F and nothing from the emoji-only blocks, so a zodiac sign is stored as
U+2648 followed by U+FE0E, never as an emoji. The entities declare the checks and
`database.constants.ts` holds the patterns.

### Stored results

The database stores only the end results of a run: the `affirmations` that passed
validation, each with its subject and the `thread_id` of the run. Everything else
about a run (sources, documents, model messages, failed attempts, token usage)
lives in LangGraph checkpoints, found by that thread id. Write affirmations with
`GenerationService.addAffirmations`.

### Seeding a local database

`nx run affirmancy-db:seed` migrates the local database, through the
`migration` target that comes with the first migration. A project with a
production database also sets `POSTGRESQL_SEED_SOURCE` to `production` in the
`seed` target's `options.env`, which then loads rows through the `sync` target.
It declares what is loaded in the same target's `options.args`, as `--filter`
templates; see the
[persistence README](../../common/persistence/README.md#seeding-a-local-database).

### Entity relationship diagram

The entity relationship diagram is generated from every TypeORM entity file
under `src/`. Do not edit the diagram between its markers by hand.

```bash
nx run affirmancy-db:erd:write
nx run affirmancy-db:erd:check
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
