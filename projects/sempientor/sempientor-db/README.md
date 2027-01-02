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

### Morphemes and coinages

`morphemes` holds every piece of words of a language: roots, prefixes, suffixes and the rarer kinds, unique on `language`, `form` (spelled without hyphens) and `kind`, so `er` as a prefix and as a suffix are two rows. `word_morphemes` links each word's split to its morphemes in word order; `morpheme_speech_parts` counts the words that split on a morpheme per part of speech.

- `morpheme_senses` and `morpheme_sense_members` are keyed to `morphemes` and `word_morphemes`; every sense has a morpheme and `selected_parts_of_speech`, and every member has a `word_morpheme_id`. A sense also stores its centroid in `embedding` (with `embedding_model`), the normalized mean of its members' embeddings, which `syntax` matches against.
- `coinages` holds one reading of a composed form per survey, with its score, flags, gloss embedding and `review_decision`, and `coinage_parts` holds its morphemes in word order. The tie between a reviewed coinage and its definition is enforced by the application only.
- The affix, morphemization, candidate and resume tables were dropped by the contract migration; see the [CLI README](../sempientor-cli/README.md) for the commands that fill the tables above.

### Natural keys

Every table has a unique constraint named `<table>_natural_key`, which the merge sync matches rows by; the class JSDoc in each entity file says what it holds. An upsert names the columns (`on conflict (survey_id, form)`), never the constraint. A semantic gap's `form` is the label of its cell, such as `size:2/5 | heat:5/5`.

Two keys hold ids, so they match rows only between copies of one database, not between databases filled separately:

- **`coinages`**: `parts_key` lists each part's morpheme and sense ids. A merge inserts such a coinage again beside the target's own. A sense's position cannot stand in for its id: re-clustering moves a kept sense to another position, and the next run would give one sense's coinage, with its review, to another sense.
- **`surveys`**: `parameters` are stored as written, so a survey given a seed or a pole by sense id does not match. One given `king#noun#0` does.

### Embeddings

`senses.embedding` is a nullable `halfvec(4096)` beside `embedding_model`, `embedding_dimensions` and `embedding_version`, which record what produced it. The migration creates an HNSW index on `l2_normalize(subvector(embedding, 1, 1024))::halfvec(1024)` with `halfvec_cosine_ops`, the 1024-dimension slice of the similarity funnel. Both need the pgvector `vector` extension in the `sempientor` schema, which the project role cannot create: see the [persistence README](../../common/persistence/README.md), and pass `extensions: ["vector"]` to `startDatabaseTestingModule` in an integration test. The column is `select: false`, so load it with an explicit `select`.

### Seeding a local database

Run `nx run sempientor-db:seed`; see the
[persistence README](../../common/persistence/README.md#seeding-a-local-database).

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
