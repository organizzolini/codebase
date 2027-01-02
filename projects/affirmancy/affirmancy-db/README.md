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

Run `nx run affirmancy-db:seed`; see the
[persistence README](../../common/persistence/README.md#seeding-a-local-database).

### Entity relationship diagram

The entity relationship diagram is generated from every TypeORM entity file
under `src/`. Do not edit the diagram between its markers by hand.

```bash
nx run affirmancy-db:erd:write
nx run affirmancy-db:erd:check
```

See [documentation/entity-relationship-diagram.md](documentation/entity-relationship-diagram.md) for the generated diagram.

### Repeated facts

`nx run affirmancy-db:normalization-measure:write` records which tables repeat a fact, and
`nx run affirmancy-db:normalization-measure` prints what is new or gone since.
`nx run affirmancy-db:normalization-compare --base=origin/main` prints what a branch's
migrations add and remove. They need Docker, for a throwaway container with the
migrations. The `normalization-measure` and `normalization-compare` options in
[project.json](project.json) say where the rows to test come from. Without any, a
report lists only what the schema hints at, and no normal form. See the
[persistence README](../../common/persistence/README.md#what-each-finding-means)
for what each finding means.

The rows come from the `affirmancy-cli` `seed` command, which fills the container,
so your local database is never read. See
[documentation/normalization.md](documentation/normalization.md) for the report.

## Key Files

- [project.json](project.json): Nx targets and project tags
- [src/modules/database/data-source.constants.ts](src/modules/database/data-source.constants.ts): Entity list and CLI data source
- [src/modules/database/database.module.ts](src/modules/database/database.module.ts): NestJS database module
- [src/modules/database/database.service.ts](src/modules/database/database.service.ts): Database service
- [documentation/entity-relationship-diagram.md](documentation/entity-relationship-diagram.md): Generated entity relationship diagram
- [documentation/normalization.md](documentation/normalization.md): Generated report of repeated facts

## Conformetry

This project was generated from the [nestjs-database-project](../../../configuration/ic-suite/conformetry-templates/nestjs-database-project) conformetry template.
