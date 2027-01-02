# LexicoDb: NestJS Database Project

## Quick Start

**Type**: Node.js database package (NestJS + TypeORM + PostgreSQL)

**Purpose**: A Node.js package containing the LexicoDb database schema and migrations.

## Development

### Entities and migrations

Keep entity classes under `src/` in `<module>.entities.ts` files, several per file. Add
each entity to `DATABASE_ENTITIES` in
`src/modules/database/data-source.constants.ts`; the shared
`createDataSource` helper reads this list for TypeORM's migration commands.
Keep migrations under `migrations/`. They are never run or synchronized on
application startup.

**Exception:** `DatabaseModule` here does apply the pending migrations when an
application starts, under an advisory lock, so replicas starting together
migrate one at a time. Add each new one to `LEXICO_DATABASE_MIGRATIONS`, beside
`DATABASE_ENTITIES`. It never synchronizes the schema.

### Seeding a local database

Run `nx run lexico-db:seed`; see the
[persistence README](../../common/persistence/README.md#seeding-a-local-database).

### Entity relationship diagram

The entity relationship diagram is generated from every TypeORM entity file
under `src/`. Do not edit the diagram between its markers by hand.

```bash
nx run lexico-db:erd:write
nx run lexico-db:erd:check
```

See [documentation/entity-relationship-diagram.md](documentation/entity-relationship-diagram.md) for the generated diagram.

### Repeated facts

`nx run lexico-db:normalization-measure:write` records which tables repeat a fact, and
`nx run lexico-db:normalization-measure` prints what is new or gone since.
`nx run lexico-db:normalization-compare --base=origin/main` prints what a branch's
migrations add and remove. They need Docker, for a throwaway container with the
migrations. The `normalization-measure` and `normalization-compare` options in
[project.json](project.json) say where the rows to test come from. Without any, a
report lists only what the schema hints at, and no normal form. See the
[persistence README](../../common/persistence/README.md#what-each-finding-means)
for what each finding means.

They need the `cluster-reader` kubeconfig too, since the rows come from production
through the read-only `lexico_reader` login. See
[documentation/normalization.md](documentation/normalization.md) for the report.

## Key Files

- [project.json](project.json): Nx targets and project tags
- [src/modules/database/data-source.constants.ts](src/modules/database/data-source.constants.ts): Entity list and CLI data source
- [src/modules/database/database.module.ts](src/modules/database/database.module.ts): NestJS database module
- [src/modules/database/database.service.ts](src/modules/database/database.service.ts): Database service
- [documentation/entity-relationship-diagram.md](documentation/entity-relationship-diagram.md): Generated entity relationship diagram
- [documentation/normalization.md](documentation/normalization.md): Generated report of repeated facts
- [documentation/analytical-tables.md](documentation/analytical-tables.md): The DuckLake copies and their ingest

## Conformetry

This project was generated from the [nestjs-database-project](../../../configuration/ic-suite/conformetry-templates/nestjs-database-project) conformetry template.

## 📖 Lexico Entities

**The dictionary's shape.** TypeORM entities, PostgreSQL migrations, and the
shared enumerations for [Lexico](../lexico-web/README.md).

This package is the single definition of what a Latin word _is_ in this suite.
[lexico-cli](../lexico-cli/README.md) writes
through these entities, and [lexico-api](../lexico-api/README.md)
reads through them, so neither carries its own idea of the schema.

The entities are the database's model only: nothing here is a GraphQL type.
lexico-api declares its own GraphQL object types, each checked at compile time
against the entity it exposes, so a consumer with no GraphQL server, such as
lexico-cli, never depends on `@nestjs/graphql`.

## Usage

```ts
import { DatabaseModule, Lexeme, Word } from "@codebase/lexico-db";
```

`DatabaseModule` connects to `lexico_development`.`lexico` as
`lexico_username` through [`@codebase/persistence`](../../common/persistence/README.md)'s
`DatabaseModule.forRoot`, with its shared plural snake-case naming strategy.
`lexicoDataSource`, in `src/modules/database/data-source.constants.ts`,
is the same configuration as a standalone `DataSource`, built with the shared
`createDataSource`, which is what the migration command line runs against.
Neither synchronizes. `DatabaseModule` applies the pending
`LEXICO_DATABASE_MIGRATIONS` when it starts, in one transaction under an
advisory lock, so instances starting together take turns.

Both read only `LEXICO_POSTGRES_*`, never the root's unprefixed `POSTGRES_*`,
which are the shared container's admin login. The importing application's
`ConfigModule` must be global.

| Variable                   | Default              |
| -------------------------- | -------------------- |
| `LEXICO_POSTGRES_HOST`     | `localhost`          |
| `LEXICO_POSTGRES_PORT`     | `5432`               |
| `LEXICO_POSTGRES_USERNAME` | `lexico_username`    |
| `LEXICO_POSTGRES_PASSWORD` | `lexico_password`    |
| `LEXICO_POSTGRES_DATABASE` | `lexico_development` |
| `LEXICO_POSTGRES_SCHEMA`   | `lexico`             |

## The schema

### Dictionary

| Entity            | Holds                                                  |
| ----------------- | ------------------------------------------------------ |
| `Word`            | A lemma — the form a reader looks up                   |
| `Lexeme`          | A lexical entry, joined to words through `WordLexeme`  |
| `Form`            | One inflected form, joined to words through `WordForm` |
| `Inflection`      | How a lexeme inflects                                  |
| `PrincipalPart`   | The principal parts a verb or noun is cited by         |
| `Translation`     | An English sense                                       |
| `Pronunciation`   | Classical and ecclesiastical variants                  |
| `LexemeEmbedding` | A lexeme's meaning vector, for search by meaning       |
| `QueryEmbedding`  | A searched query's meaning vector, cached              |

`Form` and `Inflection` are both **single-table hierarchies**, because Latin
morphology does not fit one flat row. A form is an `AdjectivalForm`,
`AdverbForm`, `FiniteVerbForm`, `GerundForm`, `InfinitiveForm`, `NominalForm`,
`ParticipleForm`, or `SupineForm`; an inflection is an `AdjectiveInflection`,
`AdverbInflection`, `NounInflection`, `PrepositionInflection`,
`VerbInflection`, or `UninflectedInflection`.

`Lexeme` also holds its `firstLetter` and its `alphabetical` sort key (no case,
macrons, ligatures or leading hyphen), both generated from the lemma, and its
`frequency`, the library tokens spelled as one of its words. `lexico-cli`'s
`LexemeFrequencyService.refresh()` brings frequencies up to date after an import. A merging `lexico-db:sync` takes the source's counts, so recount after it:
`nx run lexico-cli:start:literature --args="--relink"`.

### Literature

| Entity   | Holds                                                      |
| -------- | ---------------------------------------------------------- |
| `Author` | A classical author                                         |
| `Text`   | One work                                                   |
| `Line`   | A line of that work                                        |
| `Token`  | One word occurrence, linking a line back to the dictionary |

### Ingestion

What [lexico-cli](../lexico-cli/README.md) scrapes and cleans, kept so a later
run need not fetch it again. These tables have no analytical copies and are not
in the API.

| Entity           | Holds                                                  |
| ---------------- | ------------------------------------------------------ |
| `WiktionaryPage` | A scraped Wiktionary page, one per word, case included |
| `LibrarySource`  | A file scraped from a library source                   |
| `LibraryText`    | A cleaned library text, filed by source and author     |

### Base classes

The two embedding entities and the three ingestion entities are overwritten in
place, so extend
[`@codebase/persistence`](../../common/persistence/README.md)'s
`PostgresqlUpdatableEntity`, without soft deletion. Every other entity but
`Inflection` extends its `PostgresqlDeletableEntity` directly. It
declares the columns — a `uuid` id the database assigns with `uuidv7()`, then
the created, updated, and soft-deleted timestamps and their nullable `*By`
columns — so no entity restates them.
Rows restored from before the move keep their version 4 ids; new rows get
version 7.

No entity names a schema: it comes from `LEXICO_POSTGRES_SCHEMA`.

## Grammatical enumerations

Every grammatical axis is exported both as a runtime value array and as a
union type — `formCaseValues` / `FormCase`, `verbConjugationValues` /
`VerbConjugation`, and so on for gender, number, person, tense, mood, voice,
degree, and declension. Validation, GraphQL enums, and exhaustive switches all
read from the same source.

The shared plural snake-case naming strategy in `@codebase/persistence` maps
entity and column names to the database's own convention, so table names stay
predictable across migrations.

## Migrations

```bash
nx run lexico-db:migration:generate           # Diff entities → new migration
nx run lexico-db:migration:run                # Apply pending migrations
nx run lexico-db:migration:revert             # Roll back the last one
nx run lexico-db:migration:show               # List applied and pending
nx run lexico-db:migration:extract-sql-all    # Emit .sql alongside each migration
```

The `migration` target is the shared one from the root `nx.json` target
defaults, declared here as
`"migration": { "options": { "module": "src/modules/database" } }`,
which names the folder holding `data-source.constants.ts`; the migrations
live in the project root's `migrations/`;
its SQL extraction script lives in
[`@codebase/persistence`](../../common/persistence/README.md).
`generate` also extracts the SQL and formats the result, so a generated
migration lands ready to review. Every migration ships a `-up.sql` and
`-down.sql` next to its TypeScript, which is what makes a schema change
readable in a diff — those files are linted by `sqlfluff` and checked by
`squawk` like any other SQL in the repository.

## Analytical copies

`lexico_analytical` holds DuckLake copies of `lexemes`, `inflections`,
`lexeme_embeddings`, and the library's `texts`, `authors` and `works`, kept
current by a pg_cron job; see
[documentation/analytical-tables.md](documentation/analytical-tables.md). The
migrations therefore need a database with DuckLake, as the
[persistence README](../../common/persistence/README.md) sets up; every test
database has it.

## Moving local data out of `postgres`.`public`

Lexico's tables used to live in the shared container's default `postgres`
database under `public`. A Docker volume from before
each project got its own database still holds them there. Moving them into `lexico_development`.`lexico` is a
one-time step, run from the workspace root against the running container,
with `pg_dump`, `pg_restore`, and `psql` 18 on the path. It copies rows
rather than moving them: `public` is left in place, and dropping it is the
maintainer's call once the counts below match.

1. **Back up everything first**, and confirm the file is not empty:

   ```bash
   PGPASSWORD=postgres pg_dump -h localhost -p 5432 -U postgres -Fc -d postgres \
     -f data/complete.dump
   ls -l data/complete.dump
   ```

2. **Create the role, database, and schema** if the volume predates them,
   with the Compose init script. Skip it if the objects already exist, because
   it empties an existing `lexico_development`; never
   run `persistence:postgres:recreate`, which deletes the volume:

   ```bash
   pnpm exec nx run lexico-db:recreate
   ```

3. **Dump `public`'s rows alone** with the database command line, naming
   Lexico's tables so TypeORM's own bookkeeping — its metadata and, on a
   volume where the old migration ever ran, its migrations table — stays
   behind; the new migration writes both for `lexico`. The path is relative
   to `projects/common/persistence`, where the command runs. See
   [Moving data between databases](../../common/persistence/README.md#moving-data-between-databases):

   ```bash
   pnpm exec nx run persistence:start:postgresql-export --args="--source-uri postgresql://postgres:postgres@localhost:5432/postgres --schema public --table authors --table forms --table inflections --table lexemes --table lines --table principal_parts --table pronunciations --table texts --table tokens --table translations --table word_forms --table word_lexemes --table words --data --file ../../../data/lexico-public.dump"
   ```

4. **Build the empty schema** with the migration, as `lexico_username`:

   ```bash
   nx run lexico-db:migration:run
   ```

5. **Restore the rows into `lexico`.** `pg_restore` cannot rename a schema, so
   render the archive's `-n public` entries as SQL and point each `COPY` and
   `ALTER TABLE` line at `lexico`; no data line can start with either, since
   every table's first column is a `uuid`. It runs as the admin login because
   `texts` references itself, and loading such a table's rows takes
   `--disable-triggers`, which only a superuser may use:

   ```bash
   PGPASSWORD=postgres pg_restore --data-only --disable-triggers -n public \
     -f - data/lexico-public.dump \
     | sed -E 's/^(COPY|ALTER TABLE) public\./\1 lexico./' \
     | PGPASSWORD=postgres psql -h localhost -U postgres -d lexico_development \
       --single-transaction -v ON_ERROR_STOP=1 -q
   ```

6. **Compare every table's row count** in both schemas; `diff` printing
   nothing means every table matches:

   ```bash
   row_counts() {
     PGPASSWORD=postgres psql -h localhost -U postgres -d "$1" -At -v schema="$2" <<'SQL'
   SELECT
     table_name,
     (xpath('/row/c/text()', query_to_xml(
       format('SELECT count(*) AS c FROM %I.%I', table_schema, table_name),
       FALSE, TRUE, ''
     )))[1]::text::bigint AS row_count
   FROM information_schema.tables
   WHERE table_schema = :'schema'
     AND table_type = 'BASE TABLE'
     AND table_name NOT IN ('migrations', 'typeorm_metadata')
   ORDER BY table_name;
   SQL
   }

   diff <(row_counts postgres public) <(row_counts lexico_development lexico)
   ```

7. **Recount the frequencies**, which the restore leaves at 0. This also marks
   the [analytical copies](documentation/analytical-tables.md) as changed, since
   a restore with triggers disabled does not:

   ```bash
   nx run lexico-cli:start:literature --args="--relink"
   ```

Restored rows keep their version 4 ids; rows written afterwards get the
`uuidv7()` default.

## Testing

```bash
nx run lexico-db:vitest:unit
nx run lexico-db:vitest:integration   # Against a Testcontainers PostgreSQL
```

Integration tests start a throwaway Postgres 18 through
[`@codebase/persistence/testing`](../../common/persistence/README.md), laid out like local
Docker: `lexico_username` owning `lexico_testing` with a `lexico` schema. The
schema is built by running the real migrations, never by synchronizing, and
the suite asserts the entities have nothing left to change, so entity mappings
and migrations are verified against the database rather than against a mock.

## Related

- 🐺 [lexico-web](../lexico-web/README.md) — the web application
- 🚰 [lexico-cli](../lexico-cli/README.md) — fills these tables
- 🎨 [presentation](../../common/presentation/README.md) — the interface

## License

MIT — see [LICENSE](../../../LICENSE).
