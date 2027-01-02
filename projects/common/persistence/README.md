# 🐘 Persistence

The shared package every database-backed project connects through, to Postgres, a command line that moves tables between Postgres databases, one that reports how far a database is normalized, and one that draws their trees and graphs as Mermaid flowcharts.

## Purpose

Affirmancy, Lexico, meanderaw, and caelundas each keep their tables in Postgres. This
package holds the one way they connect, so the environment variables, the
connection options, and the naming of each Postgres project's database,
schema, and role are written once:

| Context        | Database                | Schema      | Role                                        |
| -------------- | ----------------------- | ----------- | ------------------------------------------- |
| Local Docker   | `<project>_development` | `<project>` | `<project>_username` / `<project>_password` |
| Testcontainers | `<project>_testing`     | `<project>` | the same                                    |

The schema carries no environment, so a migration generated locally applies
anywhere unchanged.

Run `pnpm exec nx run <project>-db:start` to start the shared local PostgreSQL
container and wait for it to be healthy. This creates a missing workspace `.env`
from `.env.default`, preserves existing containers and volumes, and does not
run migrations or ingest data. Docker must be running.

The Compose init script creates each project's role, database, and schema, and it
runs only when the `postgres_data` volume is first created. Every project gets
DuckLake: pg_duckdb and pg_ducklake in its database, and the `ducklake_superuser`
grant to its role. The cluster's `postgres` chart does the same for each project
it lists. Every project's role also gets the `cron_scheduler` grant. pg_cron and `cron_scheduler`
are created once, in the `cron` database (`cron.database_name` in the settings file).

Limitation: in these databases, a restore that drops and recreates
tables (`postgresql-import --clean --ddl`, `postgresql-sync --mode replace`)
fails for a table the target lacks. The extensions' `ALTER TABLE` event triggers
reject the `ALTER TABLE IF EXISTS <missing table>` it emits; tables that exist
restore normally. So migrate a sync or import target first, then sync:

```bash
nx run caelundas-db:migration:run   # the local database
nx run caelundas-db:sync -- --source production --target local
```

A volume that already exists predates
the extensions and must be recreated once with
`nx run persistence:postgres:recreate`, which rebuilds the image and then removes
its data. Reusing the
volume instead needs `REINDEX DATABASE` per database, since the Debian image's
glibc collation differs from the Alpine image's.

### Recreating one project's local database

Every `*-db` project has a `recreate` target. It replaces that project's local
database with an empty one that has its role, schema, extensions, and grants,
and leaves every other project's data alone. Use it to add a project to an
existing volume, or when a local schema no longer matches its migrations:

```bash
pnpm exec nx run sempientor-db:recreate
pnpm exec nx run sempientor-db:seed       # create the tables again
```

It first recreates the shared container on the current settings, keeping its
volume, so connections to every local database drop for a few seconds. The old
database's DuckLake files stay on the volume, under
`/var/lib/postgresql/data/ducklake`, and its pg_cron jobs stay scheduled, so they
fail until the migrations run again.

### Repairing an older volume

A volume created when only some projects had DuckLake needs it added to the
rest once, on the rebuilt image. It is safe to repeat; name only the projects the
volume holds:

```bash
for project in affirmancy caelundas enumerrans lexico meanderaw sempientor; do
  docker exec -i postgres sh -c "psql -v ON_ERROR_STOP=1 -U \"\$POSTGRES_USER\" -d ${project}_development" <<SQL
CREATE EXTENSION IF NOT EXISTS pg_duckdb;
CREATE EXTENSION IF NOT EXISTS pg_ducklake;
GRANT ducklake_superuser TO ${project}_username;
SQL
done
```

A volume from before the roaring bitmap extension left the image keeps
`roaringbitmap` in `enumerrans`, with no library behind it, so a dump of that
database does not restore. After running the migrations, drop it once as the
admin:

```bash
docker exec postgres sh -c 'psql -U "$POSTGRES_USER" -d enumerrans_development -c "DROP EXTENSION IF EXISTS roaringbitmap;"'
```

`sempientor` also needs the `vector` extension in its schema. The extension is
not trusted, so the project role cannot create it: the admin creates it after
the schema, connected to the project's database. The script above does this
through `POSTGRES_EXTENSIONS`; to run just that step by hand:

```bash
docker exec postgres sh -c 'psql -U "$POSTGRES_USER" -d sempientor_development -c "CREATE EXTENSION vector SCHEMA sempientor;"'
```

Key exports and responsibilities:

- `postgresEnvironmentSchema`: The zod fragment for a project's six
  `<PROJECT>_POSTGRES_*` variables, with defaults
- `postgresConnection`: The connection those variables describe, read from any
  environment record
- `postgresDataSourceOptions`: TypeORM options: snake case, schema as search
  path, `synchronize` and `migrationsRun` off
- `PostgresqlModule.forRoot`: The NestJS module wiring TypeORM from those
  variables through `ConfigService`
- `createDataSource`: The `DataSource` a project's TypeORM command-line entry
  exports, from the same options
- `PostgresqlIdentifiableEntity` …: Base entities: a `uuidv7()` id, then created,
  updated, and soft-deleted columns
- `startPostgresContainer`: From `@codebase/persistence/testing`: a migrated
  Postgres 18 container laid out like local Docker, DuckLake included
- `startDatabaseTestingModule`: From `@codebase/persistence/testing`: a Nest
  testing module connected to such a container
- `AnalyticalIngestService`, from `AnalyticalIngestModule`: `install` and
  `uninstall` keep a project's [analytical tables](#analytical-ingest) in step
  with its transactional ones
- `QuerySqlEntityService`, `QuerySqlFilteringService`,
  `QuerySqlGroupingService`, `QuerySqlPaginationService`,
  `QuerySqlPropertiesService`, `QuerySqlSelectingService`,
  `QuerySqlSortingService`, each from its module: Turn a part of a query into
  [SQL](#query-sql) over a project's attribute map
- `AnalyticalIngestService.query`: Reads the analytical tables at the memory cap, four
  queries at a time across every API and replica. The rest wait: each query first takes
  one of four advisory locks in the `cron` database, the one all of them share, so
  Postgres slows down under load rather than running out of memory. Sixteen clients
  repeating the heaviest queries beside three ingests peaked at 1.2 GB of its 3 GB,
  where all at once they crashed it. Each statement is bounded at 60 s. It then frees
  the query's memory, since each pooled session would otherwise keep it, and repairs the
  session when a query fails, or drops it when the repair fails. It takes
  `{ sort, sql, threads }`: `sort` is the statement's [final
  `order by`](#why-a-statement-needs-a-sort), and `threads` its DuckLake threads,
  `ducklake.threads` when unset
- `AnalyticalIngestService.readSnapshot`: The id of the database's latest DuckLake snapshot, which
  moves whenever a copy changes, so an answer built from the copies can be kept
  until it does. One catalog covers every schema of a database
- `AnalyticalAnswersService.keep`, from `AnalyticalAnswersModule`: Wraps the build of such
  an answer into its reader, which builds again only once the copies change. Each is also
  built as the application starts, so no visitor waits for it. Call it in a constructor
- `SET_DUCKLAKE_MEMORY_LIMIT_SQL`: Caps a session's DuckLake queries at
  `duckdb.max_memory`

### Postgres extension image

`infrastructure/docker/Dockerfile` builds pg_duckdb, pg_ducklake, and pg_cron
for the cluster's Postgres minor on Debian trixie, as two targets: `extension`
(`lib/` and `share/` at the root, for a CloudNativePG image volume) and `local`
(the official `postgres` image plus the extensions and pgvector), tagged
`persistence-postgres:local`. Compose builds the `local` target itself, and the
Testcontainers harness starts that tag when it exists. Otherwise it pulls the image CI
published for the commit's Docker files, which needs linux/amd64 and a login to ghcr.io.
Build it on any other machine, and after every change to the Docker files:

```bash
pnpm exec nx run persistence:postgres-image:build   # both targets, host platform
pnpm exec nx run persistence:postgres-image:test    # start the local image, create each extension
```

Compiling the bundled query engine takes a long time on a cold layer cache.

Behind a gateway that re-signs TLS, as in a Claude Code cloud session, the build
must trust its certificates. When `SSL_CERT_FILE` is set, the `build`
configuration passes that file as the optional build secret `ca-bundle`, which
each downloading step trusts through `infrastructure/docker/trust-ca-bundle.sh`,
leaving no copy or setting in the image. Both compose files pass the same
secret, from `SSL_CERT_FILE`, and an empty one when it is unset, so
`postgres:up` and `postgres:recreate` build there too. Pulling the image instead needs a `read:packages` login, which a cloud session
may lack.

To skip the compile, pull the `local` target that each release pushes as
`ghcr.io/organizzolini/persistence:local`, for linux/amd64. The package is private,
so first run `docker login ghcr.io` with a token that has `read:packages`:

```bash
pnpm exec nx run persistence:postgres-image:pull   # tags it persistence-postgres:local
```

The release's `push-images` step pushes it with the extension image, in one
`docker:push`, so it changes only when an image input does. No pull request
pushes that tag, so a branch that changes the Dockerfile has to build its own. The
release does not test it: CI's `🐘 Postgres Image` job runs `postgres-image:test`
before it publishes an image, and the test legs a merge requires fail without one.

The image also carries `cron_scheduler`, this repository's own SQL-only extension,
in `infrastructure/docker/cron-scheduler`. It gives the `cron_scheduler` role the
right to schedule pg_cron jobs. It is an extension because a CloudNativePG
`Database` can declare extensions but not grants on a schema or function. To change
its grants, add a `cron_scheduler--<from>--<to>.sql` script, raise `default_version`
in its control file, and set the extension's `version` in the chart: CloudNativePG
updates an installed extension only to a version it names. An existing local volume
needs `ALTER EXTENSION cron_scheduler UPDATE`.

Each extension is pinned by commit in that Dockerfile, so bump one by hand:
Dependabot does not watch them.

The `extension` target is published as `ghcr.io/organizzolini/persistence`,
for linux/amd64 only, through the project's `docker` target and its
`infrastructure/docker-compose.yml`, whose extension tag defaults to `extension`
and whose second service is the `local` image. A new tag restarts the shared Postgres, so the
release's `push-images` step moves it only when what goes into the image changes: the
`inputs` of the `docker` target in `project.json`, which are the Dockerfile,
`trust-ca-bundle.sh`, `cron-scheduler`, and that Compose file. It then pushes and tags this package's version
(`package.json`); otherwise the deployed tag stays. Add any new file either image copies or mounts in
to those inputs, which a unit test checks. CI's `🐘 Postgres Image` job runs `persistence:postgres-image:publish`,
which tests the `local` image and pushes it as
`ghcr.io/organizzolini/persistence:postgres-<git tree of infrastructure/docker>`. The test legs
pull that image when a test starts a database, and wait for the job only while the tag is missing.
The job ends at once when the tag exists, except on a push to `main` that changes the folder. It
also exports every layer to the registry cache `buildcache-<the same tree>`, which the release's
Compose build reads, so it does not compile DuckDB cold and runs with different images never
overwrite each other's. Only runs on `main` also write the shared `buildcache` tag, which every
build falls back to. The `ghcr-pull` Secret in
the `organizzolini` namespace, which the root project's
`infrastructure/terraform/modules/database/modules/image-pull-secret` writes, lets the cluster pull that image.

`infrastructure/helm/postgres/files/analytical.conf` holds the settings the
image needs, in `postgresql.conf` syntax: the preload list, DuckDB's memory and
threads, pg_cron's database, and the DuckLake data path on the data volume.
The memory setting, `duckdb.max_memory`, bounds pg_duckdb only. pg_ducklake has no
memory setting, so a DuckLake query's DuckDB may use 80% of the container's memory
until the session runs `SET_DUCKLAKE_MEMORY_LIMIT_SQL`. pg_cron runs its jobs in
background workers, which need no password. Compose
passes each line to Postgres as a `-c` flag, the Testcontainers harness does the
same, and the chart reads the same file. Change the settings there only, then
update the tests that pin their values: the chart's `tests/postgres_test.yaml` and
`postgresql-container.ducklake.integration.test.ts`. Some settings
[restart the cluster](../../../infrastructure/AGENTS.md#postgres-runbooks).

### DuckLake transactions and pg_cron

`testing/scenarios/postgresql/postgresql-container/postgresql-container.ducklake.integration.test.ts` pins
the behavior the analytical ingest relies on, against a container from the
analytical image with fixture tables only:

- Two DuckLake tables written in one transaction are invisible to a reader until
  the commit, then both visible. A repeatable-read reader keeps one snapshot
  across a commit that lands between its reads.
- A read-committed reader can see a split across two statements. Plain tables
  split the same way, so this is Postgres's per-statement snapshot, not DuckLake.
- A `pg_cron` job scheduled with `cron.schedule_in_database` for the project's
  role runs a DuckDB query against a DuckLake table and succeeds.

First use of DuckDB on a fresh connection costs more than the second query on
the same connection. Measured on Apple Silicon, in Testcontainers (Compose's
limits do not apply), five fresh connections per run over three runs: the first
query took 18.7–63.7 ms (median 32.9 ms), the second 1.1–5.8 ms (median 3.0 ms).
Repeat it with:

```bash
cd projects/common/persistence
pnpm exec vitest run --config configuration/vitest.config.ts --silent=false testing/scenarios/postgresql/postgresql-container/postgresql-container.ducklake.integration.test.ts
```

The timings print as `first DuckDB query per fresh connection (ms)`.

### Why a statement needs a sort

With two DuckLake threads, a second thread can read a Postgres table, such as
DuckLake's own catalog. An unsorted query returns rows while that thread still
reads, and Postgres code is not safe to run on two threads at once, so a backend
can crash, which restarts Postgres for every project it serves. A final sort
finishes all reading before the first row.

So `AnalyticalIngestService.query` requires `sort`, the terms of the final `order by`, and
appends it: leave it out of `sql`. End the terms in a column that no two rows of
the result share. They are written into the SQL as they are, so they come from
code, never from a reader's input. A page keeps its own `order by` beside its
`limit`, inside the statement.

### Analytical ingest

A migration keeps DuckLake copies of its tables in `<schema>_analytical`. It
cannot import `@codebase/persistence`, so it freezes a copy of the SQL below:
[caelundas-db's migration `1798100000000`](../../caelundas/caelundas-db/migrations/1798100000000-migration.ts)
is the example. In `up`, set the DuckLake path before the first `USING ducklake`
table, create each table under the same name as its source, and schedule the job
last. In `down`, unschedule it last.

`AnalyticalIngestService` installs the same ingest for tests and other callers
that are not migrations:

```ts
await analyticalIngestService.install(queryRunner, schema, [
  "event",
  "event_tag",
]);
// … CREATE TABLE <schema>_analytical.event (…) USING ducklake, and the rest
await analyticalIngestService.uninstall(queryRunner, schema); // keeps the tables
```

It installs:

- The database's own `ducklake.default_table_path`, `<shared>/<database>`, so two
  databases never share files. It refuses when a DuckLake table already exists
  without one.
- Statement triggers on each source table that mark the schema changed. A listed
  view or materialized view takes none, since PostgreSQL refuses them, and is
  still copied: its base tables, listed too, mark the change. A materialized view
  refreshed after its base tables changed leaves no mark, so give it a `_source`
  view that reads those tables live.
- The procedure
  `<schema>_analytical.ingest_analytical_data(schema, tables, only_if_changed, rebuild)`,
  which replaces every listed table's rows in one transaction.
- A pg_cron job, `ingest_analytical_data/<database>/<schema>`, which calls it each
  minute with `only_if_changed => true`, at repeatable read, so every table comes
  from one snapshot.

A table with columns its source lacks reads from a
`<schema>_analytical.<table>_source` view, when there is one. Do not build other
views on the analytical tables: a rebuild replaces the table.

The procedure:

- Copies an enum column as text, since pg_ducklake cannot read one: give the
  analytical column `text`. Such a table's rows are first staged in a temporary
  table. Only plain enum columns are staged, not arrays of enums or domains over
  them.
- Rebuilds a table whose files are missing, as after a restore, or every table
  with `rebuild => true`: an empty table like it, with the same partition and sort
  keys, then every table reloaded.
- Deletes the files of rewrites whose snapshots are over 10 minutes old, on the
  next rewrite. Otherwise each rewrite would keep a full copy.
- Caps its DuckDB at 256MB, spilling to `<database path>/.spill`, then returns the
  session to `duckdb.max_memory`.

Measured in a 1 GiB, 2 CPU container with `shared_buffers = 256MB`: 5 million
events and 30 million tag links, partitioned by year, ingested in 23–25 s. The
backend peaked at about 350 MiB of anonymous memory, and each rewrite wrote
360 MB of files.

The job runs as the project's role, which needs the right to schedule its own jobs.
A role can never schedule one for another. Members of the `cron_scheduler` role have
that right, and every project's role joins it: in the chart, in
Compose, and in the Testcontainers harness. Only a local volume created earlier needs
it by hand, once, on the rebuilt image. This grants it to every project role there:

```bash
pnpm exec nx run persistence:postgres-image:build
pnpm exec nx run persistence:postgres:up   # restarts on the new image, keeping the volume
pnpm exec nx run persistence:postgres-ensure   # waits until it is healthy
docker exec -i postgres sh -c 'psql -U "$POSTGRES_USER" -d cron' <<'SQL'
CREATE EXTENSION IF NOT EXISTS cron_scheduler;
SELECT format('GRANT cron_scheduler TO %I', rolname) FROM pg_roles WHERE rolname LIKE '%\_username' \gexec
SQL
```

The job is committed in the `cron` database at once: if its migration then rolls
back, the job fails each minute until the migration succeeds.

Lexico's migrations need the same grants and DuckLake. The chart gives both to
every project it lists, but it does not list Lexico yet: add Lexico's role and
databases to the chart before migrating a cluster database.

## Usage

Spread the fragment into the application's environment schema. Every
variable is prefixed with the project's name, so the root's unprefixed
`POSTGRES_*` — the shared container's admin login — never reach it:

```ts
import { postgresEnvironmentSchema } from "@codebase/persistence";

export const environmentSchema = z.object({
  ...postgresEnvironmentSchema({ project: "lexico" }),
});
```

| Variable                   | Default              |
| -------------------------- | -------------------- |
| `LEXICO_POSTGRES_HOST`     | `localhost`          |
| `LEXICO_POSTGRES_PORT`     | `5432`               |
| `LEXICO_POSTGRES_USERNAME` | `lexico_username`    |
| `LEXICO_POSTGRES_PASSWORD` | `lexico_password`    |
| `LEXICO_POSTGRES_DATABASE` | `lexico_development` |
| `LEXICO_POSTGRES_SCHEMA`   | `lexico`             |

The root `.env`'s unprefixed `POSTGRES_DB`, `POSTGRES_USER`, and
`POSTGRES_PASSWORD` keep the official Postgres image's own names, which the
shared container and its healthcheck read.

Each project keeps its own database module at
`src/modules/<project>-database/`, so the class conformetry derives from the
folder is `<Project>PostgresqlModule` and imports `PostgresqlModule` with no
alias. It connects through `PostgresqlModule.forRoot`, beside a global
`ConfigModule` that validates the same schema:

```ts
@Module({
  exports: [PostgresqlModule],
  imports: [
    PostgresqlModule.forRoot({
      entities: [Meander],
      project: "meanderaw",
    }),
  ],
})
export class MeanderawDatabaseModule {}
```

`forRoot` takes `migrations` optionally: given, it applies the pending ones at
start under an advisory lock; omitted, the runtime runs none. Beside the
module, at `src/modules/<project>-database/data-source.constants.ts`, export
the command-line data source from the same options, with the migrations. A
constants file allows no default export, so name it after the project; the
TypeORM command line finds the file's one `DataSource` export by itself:

```ts
export const meanderawDataSource = createDataSource({
  entities: [Meander],
  migrations: ["migrations/*.ts"],
  project: "meanderaw",
});
```

Neither ever synchronizes: the schema changes only through migrations, which
the command line runs on their own and `forRoot` applies at start only when
given. Every table is named in
plural snake case (`CalendarEvent` is `calendar_events`), and a many-to-many join
table from both plural names sorted alphabetically (`lexemes_words`).

### Base entities

Each table's entity extends the narrowest base it needs, so a table without
soft deletion carries no `deletedAt`:

| Base                           | Adds                                                                |
| ------------------------------ | ------------------------------------------------------------------- |
| `PostgresqlIdentifiableEntity` | `id`, a `uuid` the database assigns with Postgres 18's `uuidv7()`   |
| `PostgresqlCreatableEntity`    | `createdAt` (`timestamptz`) and a nullable `createdBy` (`uuid`)     |
| `PostgresqlUpdatableEntity`    | `updatedAt` (`timestamptz`) and a nullable `updatedBy` (`uuid`)     |
| `PostgresqlDeletableEntity`    | `deletedAt` (`timestamptz`, soft delete) and a nullable `deletedBy` |

They are plain TypeORM, with no GraphQL; a project that exposes them over
GraphQL adds its `@Field` decorators in a thin layer of its own. Nothing
fills the `*By` columns but the application, so a command-line writer with
no user identity leaves them empty. No entity names a schema: it comes from
`<PROJECT>_POSTGRES_SCHEMA`.

### Walking a graph

`GraphRepository` reads the rows of a node entity as the graph their edges make: a
tree, a directed acyclic graph, or one with cycles. Provide it in place of
`TypeOrmModule.forFeature` and inject it as usual:

```ts
GraphRepositoryModule.forFeature([Tag]); // then @InjectRepository(Tag) private readonly tags: GraphRepository<Tag>
```

| Method                             | Returns                                                          |
| ---------------------------------- | ---------------------------------------------------------------- |
| `findRoots`, `findLeaves`          | The nodes with no parents, or no children                        |
| `findParents`, `findChildren`      | The nodes one edge above or below                                |
| `findAncestors`, `findDescendants` | Every node above or below, each once, never the start            |
| `findPaths`                        | The paths from one node down to another                          |
| `findShortestPath`                 | One with the fewest edges, or `null`                             |
| `findConnectedComponents`          | Each part of the graph no edge joins to the rest, in two queries |

An edge runs from a source, the parent, to a target, the child (`directed: true`
only). Nodes come back flat, each once; a path or a component comes back as
`{ nodes, edges }`, each edge with its label and weight, for the caller to nest or
draw as it needs. The first six take a node, a key, or a list of either where they take
one, and no walk passes through a node that is not stored, or
a node or edge deleted by a date.

`findPaths` gives the shortest first, passes no node twice, and stops at `maximumDepth` edges (16) and `limit`
paths (100). TypeORM's `TreeRepository` counts a node among its own descendants; this
does not.

It walks the edge table `@Graph({ edge, nodes })` generated. `withEdges` walks another, for
a node joined by several or by one declared by hand:

```ts
new GraphRepository(NumberEntity, dataSource.manager).withEdges(DivisorEdge);
```

`manager.withRepository(tags)` walks inside a transaction.

`PostgresqlConnectionService.refreshMaterializedViews(manager, [View])` refreshes views
concurrently, naming each from its entity.

### Shared columns

Six mixins add one column, and the check that guards it, to any abstract
entity. Each takes the class to extend and returns an abstract class, so
they compose in a chain and the order of the chain is the order of the
columns:

| Mixin          | Adds                                                                                  | Options                   |
| -------------- | ------------------------------------------------------------------------------------- | ------------------------- |
| `Nameable`     | `name`, a unique Title Case `varchar`                                                 | `length` (128)            |
| `Sluggable`    | `slug`, a unique kebab case `varchar`, checked by `slug_kebab_case`                   | `length` (128), `unique`  |
| `Emotable`     | `emoji`, a `varchar` of emoji characters, checked by `emoji_characters`               | `length` (32), `required` |
| `Describable`  | `note`, a `text`                                                                      | `required`                |
| `Sortable`     | `rank`, a `bigint` read as a number                                                   | none                      |
| `Symbolizable` | `symbol`, a nullable text glyph of 32 characters, checked by `symbol_text_characters` | none                      |

```ts
export abstract class Subject extends Sluggable(
  Sortable(Nameable(Emotable(SymbolicEntity, { required: true }))),
) {}
```

`unique: false` leaves the slug's uniqueness to the entity, for one that names
its own constraint, such as `<table>_natural_key`. `required` types the property as `string` and makes the column not null;
otherwise it is nullable. The check constraint names and the patterns behind
them (`EMOJI_CHECK_*`, `SLUG_CHECK_*`, `SYMBOL_CHECK_*`) are exported too, for
an entity that checks another column against the same pattern. The checks are
real Postgres constraints, and the integration test runs them against a
container.

### Migrations

The `migration` target is defined once, in the root `nx.json` target
defaults. A database project opts in with one option, `module`, naming its
own database module's folder, which every configuration reads its two
conventional paths from:

```jsonc
// project.json
"migration": {
  "options": { "module": "src/modules/database" }
}
```

| Path                                | Holds                                                      |
| ----------------------------------- | ---------------------------------------------------------- |
| `<module>/data-source.constants.ts` | The `createDataSource(...)` the TypeORM command line reads |
| `migrations/`                       | Each generated migration, and its extracted `.sql`         |

| Command                                         | Does                                                            |
| ----------------------------------------------- | --------------------------------------------------------------- |
| `nx run <project>:migration:generate`           | Generates a migration from the entities, extracts it, and lints |
| `nx run <project>:migration:run`                | Applies every pending migration                                 |
| `nx run <project>:migration:revert`             | Reverts the latest migration                                    |
| `nx run <project>:migration:show`               | Lists applied and pending migrations                            |
| `nx run <project>:migration:extract-sql-latest` | Extracts the latest migration's SQL for sqlfluff and squawk     |
| `nx run <project>:migration:extract-sql-all`    | Extracts every migration's SQL                                  |

The command line runs migrations as their own step; the module applies them at
start only when `forRoot` is given some.
The extraction runs through this project's `typeorm-migration-sql` command, which
the two `extract-sql-*` targets run in `write` mode. Run it alone with
`nx run persistence:typeorm-migration-sql`: `check` by default reports drift, comparing
normalized SQL because the committed files are lint-fixed and formatted, and
`write` rewrites each migration's sibling `-up.sql` and `-down.sql` files. The
`extract-typeorm-migration-sql` alias still works.

The extracted SQL is linted only once the project opts in to it as well: a
`framework:typeorm` tag, and three more empty entries beside `migration`:

```jsonc
// project.json
"tags": ["framework:typeorm"],
"targets": {
  "migration": { "options": { "module": "src/modules/database" } },
  "sqlfluff-format": {},
  "sqlfluff-lint": {},
  "squawk": {}
}
```

`migration:generate` ends by running `lint-code:write`, which fails on the
empty JSDoc blocks TypeORM writes into a new migration. Describe the class
and its `up` and `down` methods, then run `lint-code:write` again.

Every pooled connection pins its session's `search_path` to the project's
schema alone, with no `public` after it, through a startup parameter. A
transaction-mode pooler drops that parameter unless told to track it, so the
postgres chart lists `search_path` in PgBouncer's `track_extra_parameters`,
which covers every project's database, and new ones need nothing of their own.
`runMigrationsLocked` also runs `set local search_path` inside its transaction,
which holds through any pooler.
Unqualified SQL lands in the
project's schema, or fails if that schema is missing, and TypeORM's
`current_schema()` fallback names it too, so a generated column's
`typeorm_metadata` row is planned under the project's schema with no edit.
Two hand edits remain after `migration:generate` writes a project's first
generated column or view:

- Create the metadata table before the first `INSERT` into it, with
  `CREATE TABLE IF NOT EXISTS "<project>"."typeorm_metadata" (...)`, and drop
  it in `down`. TypeORM creates it only when it synchronizes, which never
  happens here.
- Replace the generating database's name, a literal
  `<project>_development` among the parameters of the `INSERT` and the
  `DELETE`, with `current_database()` in their SQL. TypeORM matches the row
  by database when it reads the expression back, so a `_testing` or
  production database would otherwise see the column as changed.

### Integration tests

`@codebase/persistence/testing` starts a throwaway `persistence-postgres:local`
(built by `persistence:postgres-image:build`, or the
[published image](#postgres-extension-image) when it is not built), laid out the way the
local container is: a `<project>_username` role owning a `<project>_testing` database with a
`<project>` schema in it. It then builds the schema by running the project's
real migrations, so every integration suite exercises them too.

A suite that boots Nest modules against the database uses
`startDatabaseTestingModule`. It starts that container, then compiles a
testing module with a global `ConfigModule` and `PostgresqlModule.forRoot`
connected to it, the container's `<PROJECT>_POSTGRES_*` set on `process.env`
over any already there:

```ts
import { startDatabaseTestingModule } from "@codebase/persistence/testing";

const database = await startDatabaseTestingModule({
  entities: [Meander],
  imports: [DrawingModule],
  migrations: [InitialMigration1767225600000],
  project: "meanderaw",
  providers: [DrawCommand],
  validate: (config) => environmentSchema.parse(config),
});

const meanders = database.repository(Meander);
const command = postgresql.module.get(DrawCommand);
// … database.dataSource, database.container

await database.close();
```

Options:

- `project`: Names the role, the `_testing` database, the schema, and the
  variables
- `entities`: Registered with `TypeOrmModule.forFeature`, and connected when no
  `database` is given
- `migrations`: Run by the container before the module boots
- `imports`: The modules under test
- `providers`: The providers under test
- `database`: The project's own `<Project>PostgresqlModule`, imported in place
  of the helper's `forRoot`
- `validate`: The application's environment validation, usually
  `environmentSchema.parse`
- `images`: Overrides the images tried, in order

When the modules under test import the project's own database module, pass
it as `database` too, or the testing module connects twice.
`close` closes the module, stops the container, and restores the whole of
`process.env`, removing any default `validate` filled in.

`startPostgresContainer` alone suits a suite that needs no Nest module:

```ts
import { startPostgresContainer } from "@codebase/persistence/testing";

const container = await startPostgresContainer({
  migrations: [InitialMigration1767225600000],
  project: "meanderaw",
});

// … build a DataSource from postgresDataSourceOptions(container.connection, …)

await container.stop();
```

`connection` is the project's own role, never the container's admin login,
and `environment` is the same connection as `<PROJECT>_POSTGRES_*` variables.
Testcontainers and `@nestjs/testing` are dependencies of this entry, so a
consuming suite imports its types from here rather than redeclaring them.
A test that runs a pg_cron job's command itself, or reverts the migrations behind
it, first calls `pauseCronJob(container.admin, jobName)`: a run in progress
conflicts with the first and deadlocks with the second. It pauses the job, which makes pg_cron
cancel a run in progress up to a second later, waits until no run is still
executing or committing, and throws after 30 s or for a job that is not
scheduled. DuckLake's own upkeep, which would conflict too, is off in every
container.

The entry lives under `testing/`: dependency-cruiser's
`no-test-imports-in-app` lets only a `testing/` path import test tooling, so
import it only from tests and `testing/` harnesses. The container itself is in
`src/modules/postgresql/modules/postgresql-container`, for commands, and stays
out of `src/index.ts`, so no application bundles Testcontainers.
Docker must be running.

A project name must be lowercase letters, digits, and underscores, starting
with a letter, so it can prefix a variable and name a database unquoted.

## Query SQL

One service writes each part of a query. Import its module and inject it:

| Service                     | Writes                                                   |
| --------------------------- | -------------------------------------------------------- |
| `QuerySqlEntityService`     | The heading a record falls under, and its entities       |
| `QuerySqlFilteringService`  | Which records a filter and the opened paths keep         |
| `QuerySqlGroupingService`   | A page of headings, their counts, metrics and properties |
| `QuerySqlPaginationService` | A page of records                                        |
| `QuerySqlPropertiesService` | The joins to entities that show or sort by properties    |
| `QuerySqlSelectingService`  | The columns, measures and metrics those two pages read   |
| `QuerySqlSortingService`    | The terms a page of records is sorted by, ties included  |

A site needs those filtering, grouping and paginating; the others are what they
are built from.

`QuerySqlFilteringService.compileFilter(root, map, binder)` turns a filter tree
into one condition that is true or false, never null, so a record with no value
never matches a plain comparison and always matches its `not`. The `map` says
where the records are (`items`), what breaks sorting's ties (`ties`), and how
each attribute is stored (`read`):

| `kind`     | Stored as                                          | Operators                                                   |
| ---------- | -------------------------------------------------- | ----------------------------------------------------------- |
| `column`   | One column of a `type`                             | `is`, `all-of`, `any`, ranges if ordered, text ones if text |
| `link`     | A link table of each record's value ids, each once | `is`, `all-of`, `any`, ranges over its `numbers`            |
| `number`   | A link table, each value standing for a number     | `is`, `all-of`, `any`, ranges                               |
| `flags`    | A boolean column per value                         | `is`, `all-of`, `any`                                       |
| `custom`   | The project's own `filter`                         | Whatever `filter` takes                                     |
| `property` | The entity of the attribute `of`                   | Those of the property's own storage                         |

The values of `any` are its exceptions. For `link` and `flags`, `is` also takes
`other`: holding none of the values. A `link` may give the `numbers` its values
stand for, which `is` and the ranges then compare. A `number` is `absent`, such
as 0, for a record holding none of its values. An unknown field, an operator the storage
does not take, or a value not of its type throws a `RangeError`.

A `property` keeps the records whose entity matches: the one the map's `entityOf`
gives for the record's heading under `of`. Under a `link` or `flags` attribute a
record may have several entities and one must match, so two conditions may be met
by two of them. A record with no entity matches only a `not`. An attribute with
no entity, or an entity that does not know the property, throws a `RangeError`.

`binder` binds every value, so none reaches the SQL text. Pass its
`parameters` to `AnalyticalIngestService.query` with the statement, and begin a
statement of your own with its `expressions`, the common table expressions a
condition may read. `compileHeading` gives the condition of one opened heading,
and `compileKept` the records a `filter` keeps under each of the opened `paths`,
which the facet and page statements both read.

**One statement reads every opened path.** `compileFacet` and `compilePage` take
`paths`, a list of the headings opened on the way to each page, and read the
records once for all of them. Each row says which path it answers by `path`, its
place in the list. A record under several paths is on each one's page, and every
path has at least one row, its `id` or `slug` null when its page holds nothing.
Measured on 1.5 million records: eight paths take 90 ms, and eight statements 500 ms.

**A statement reads a link table once** for its rules and sorts, whatever they ask. `binder.holds(table, ids)`
is whether a record holds any of the ids, a bit of one `bit_or`, and
`binder.least(table, numbers)` the least number of those it holds. Both are null
for a record holding nothing asked for. `binder.joins(id)` is the pass that
answers them all, joined to each record's `id`: write it after every condition
and term, and after the records' `from`. `compileFacet` and `compilePage` do so.

It also reads an attribute's entities once for every rule on their properties, a
bit each, and a `link` attribute's table once more to find them. What a property
is stored as may itself be a `link` or `number`: `binder.nested()` binds in the
same statement but joins such links to the entity.

```ts
const binder = new QuerySqlBinder();
const condition = await querySqlFilteringService.compileFilter(
  filtering?.root,
  map,
  binder,
);
const { from, id } = map.items;
const sql = `select ${id} from ${from}${binder.joins(id)} where ${condition}`;
```

A column per rule, or a subquery per rule, runs DuckDB out of memory near 64
rules over 20 million links; the bits answer 1,000 in under a second. The pass
names its ids twice, joined and in a `where`, as the join alone reads every file.

`QuerySqlGroupingService.compileFacet(query, map, binder)` is a page of the
headings of `query.field` among the records `filter` and `paths` keep. Its
statement's rows hold `total` (headings with records), `items` (records kept),
`slug`, `count` and one column per metric and property; a page with no heading
keeps one row, its `slug` and `count` null.

- A `flags` or `link` attribute lists its `values` in menu order; a `column` or
  `custom` one its keys in their own order, `slug` being the key as text (a
  whole double without `.0`). A `custom` storage is grouped by its `headings`
  term, its `slug` writing a key otherwise; a text key collates itself `"C"`.
- A `number` lists its numbers, `absent` among them, so it has no `other`. Its
  `slug` writes a key otherwise.
- A `flags` or `link` facet groups the records by the columns its terms read, so
  write each `flags` term as `alias."column"`, without subqueries or string literals of that shape.
- `sorting` orders the headings, each entry in turn: by the facet's own field,
  `count`, a requested metric, or a property of the entity below. A heading with
  no value for a sort follows those with one, ties keep the headings' own order,
  and `other` comes last, whichever way it goes. Anything else throws a
  `RangeError`, so pass only the entries that act on this facet.
- A record under several headings counts once in each.
- A metric is a formula over its measures' quoted names and `"count"`, each
  measure a `sum`, `min`, `max` or `count-distinct` over a record's term. Guard
  divisions with `nullif` and divide doubles. One measure name means one SQL and
  aggregate. Names and SQL come from constants.
- A `count-distinct` counts a heading's different values, 0 when its records hold
  none. A `flags` facet refuses it with a `RangeError`. A `link` facet groups the
  records by the counted term too, since partial counts would count a value again.
- `properties` reads what each heading stands for, whatever the filter. The
  map's `entityOf` gives an attribute's entity: its table (`from`), the `key`
  matching a heading's slug, and each property's terms (`termsOf`), one or two for
  a period. All of that SQL comes from constants, never from a reader.
- A property is sorted by as its storage (`read`) says, so a `custom` one needs a
  `sortKey`. The entities are joined once: before paging when a sort needs them,
  else for the page's headings alone.
- A property's column, named by its slug, holds its values as text: an empty
  array when every term is null, an empty string for the open side of a period,
  and null under `other` or a heading with no entity. A term must already be
  written as filters write it: a whole double reads `2.0` on DuckDB and `2` on
  Postgres.
- Properties of a field without an entity, or unknown ones, throw a `RangeError`;
  one named as a metric or a column above throws an `Error`.

```ts
const binder = new QuerySqlBinder();
const statement = await querySqlGroupingService.compileFacet(
  { field: "color", page: { limit: 50, offset: 0 } },
  map,
  binder,
);
const rows = await analyticalIngestService.query(
  dataSource,
  statement,
  binder.parameters,
);
```

`QuerySqlGroupingService.compileHeadingJoin(field, { alias, binder, map })` is
the headings of `field` beside each of the map's `items`, for a statement that
groups by several facets or its own measures: `join` follows the records'
`from`, and `slug` and `rank` are the terms to group and order by. Those of a
`number` read `binder.joins`. A record has a row for each heading, or one of
nulls. A `flags` attribute is refused, as it is grouped by `compileFacet` alone.

`QuerySqlPaginationService.compilePage(query, map, binder)` is a page of the
records `filter` and `paths` keep, ordered by each facet of `sorting`, then by
`ties`. Its rows hold `total`, `id` and one column per entry of `columns` and of
`properties`; a page with no record keeps one row, its `id` and the rest null.

- `columns` maps each name to a term over a record, built from the `binder` after
  the filter. Name and SQL come from constants. A term that is also a sort key is
  computed once. Terms are computed for every kept record, not only the page's.
- A `column` sorts by its value, text by its bytes; `flags` and `link` by the
  first value held in menu order; `number` by its number; `custom` by its `sortKey` term. Records with
  no value come last both ways.
- A `property` sorts as its own storage does, and `properties` lists the slugs of
  those to show, written as a facet writes them. Its entities are joined once to
  sort and once, to the page alone, to show. A property of a `link` or `flags`
  attribute has several values a record, so either throws a `RangeError`.
- A map's `paging` replaces the plain offset. It gets `source`, the expression
  of each kept record's `id` and sort keys, the `keys` (their names, directions
  and attribute slugs, ties last, a key that is the id named `"id"`), `limit`,
  `offset` and the `binder`. It
  returns `clauses` defining `"pagination"` with `id` and `position`, and
  `total`, a term giving the records' number.

## Generating an entity relationship diagram

`postgresql-erd` reads TypeORM entity files and writes the model as JSON,
Mermaid ER diagram Markdown, or both. `--entities` is repeatable:
a glob that matches nothing beside one that matches fails, and when none matches the
diagram is empty, as for a new project with no entities.
Relative globs and output paths resolve from the persistence project directory:

```bash
pnpm exec nx run persistence:start:postgresql-erd --args="--entities 'src/**/*.entities.ts' --output-json erd.json --output-markdown README.md"
```

`--output-json` and `--output-markdown` are optional individually, but at least
one is required. Markdown output replaces the existing ERD marker block or
appends one after the document's prose. `--check` writes nothing and exits
non-zero, naming every stale or missing output:

```bash
pnpm exec nx run persistence:start:postgresql-erd --args="--entities 'src/**/*.entities.ts' --output-markdown README.md --check"
```

The diagram draws every table TypeORM creates for the entities, not only the
entities. It builds the entities' metadata, without connecting, and adds the
closure table of each `@Tree("closure-table")` entity (`ancestor_id` and
`descendant_id` by default) and the join table of each many-to-many
relation, each as a table of its own with its columns and a many-to-one
relationship, labelled with the column, to the entity each foreign key
references. An edge entity that `@Graph({ edge, nodes })` generates is added the same way,
with its `source_node` and `target_node`. A view entity is drawn
as `<name> (view)` or `<name> (materialized view)`, and the model's `kind`
says so; its column types are the properties' declared types, since the
view's SQL is not read. Entities, and the columns and relations written on them, are
named as their classes and properties name them; the derived tables are named by the
data source's naming strategy, as in the database. When the entities cannot build their
metadata alone, such as when a relation points at an entity no glob matched,
only the derived tables are left out.

The diagram is drawn left to right (`direction LR`). Tables joined by relations
form a group, and when there are two or more groups the marker block opens with an
index of links, then a `##` heading and a diagram per group, titled by its most
related table, with the tables that have no relation together in a last
`Standalone tables` group. One group is one diagram, as before.

## Reporting how far a database is normalized

A table repeats a fact when the same thing is written in many rows, such as a
city beside every zip code. Repeats take space, and an update that misses a row
leaves two answers. `postgresql-normalization` finds them: it reads a schema,
lists the places that may repeat facts, and tests each against the rows. It
prints every table's normal form, its share of repeated cells, and the columns
behind them:

```bash
pnpm exec nx run persistence:start:postgresql-normalization --args="--source-uri postgresql://user:password@localhost:5432/source --schema fixture"
```

```text
`fixture.addresses`: no violation found up to 2NF. Repeated cells: 270 (30%).
  Confirmed
  - `city` follows from `zip`, so it repeats 270 times.

Not tested
- a view: `fixture.city_names`
```

It changes nothing. The schema is read in one read-only transaction and the rows
in another, and both are always rolled back, so a login with only `SELECT` is
enough. All counts describe the same moment, except those of a table that is
truncated, rewritten, or dropped during the run. That can happen because each
query gives its table locks back as soon as it ends, so that a migration waits for one query at most and not for the
whole run. So each table is counted again after its tests. One that lost rows
this way, was dropped, or lacks a column that a test needs is listed as not
tested, and gets no clean result. Findings made before the change stay.

| Option                        | Does                                                                                                                                                                                   |
| ----------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `--source-uri <uri>`          | The running database to read. Give this or `--project`. Passed in argv, so visible to `ps`; its password is masked in every error                                                      |
| `--project <name>`            | Reads the schema that the `migrations/*.ts` of the working directory build, in a throwaway container. See [below](#checking-the-schema-of-a-branch)                                    |
| `--extension <name>`          | Repeatable, with `--project`. An extension to create before the migrations run, such as `vector`                                                                                       |
| `--environment <environment>` | With `--project`, tests the schema on the rows of the project's `production` or `staging` database in the cluster, through its read-only login. See [below](#testing-on-deployed-rows) |
| `--seed-command <command>`    | With `--project`, a shell command that fills the container with rows to test                                                                                                           |
| `--schema <name>`             | Repeatable. A schema to read. Default: the project's own with `--project`, else every one that is not a system schema                                                                  |
| `--table <name>`              | Repeatable. Limits the report to this table, as `schema.table`, or by its name alone when one schema is read. The other tables still count as parents and children                     |
| `--schema-only`               | Reads the catalog and no rows, so the report lists only what Postgres enforces and what the schema [hints at](#what-each-finding-means), and no normal form                            |
| `--minimum-support <n>`       | The average rows per distinct value that a dependency needs, a number of at least 1. Default 2. Raise it when chance looks like a rule                                                 |
| `--maximum-rows <n>`          | Tables with more rows are tested on a sample only, a whole number of at least 1. Default 1,000,000                                                                                     |
| `--examples`                  | Prints, after the report, up to 3 values of each near dependency with the values that disagree. **These are private rows.** They go to stdout alone, never to a file or a log          |
| `--check`                     | Compares with the report recorded in `--output-json`, prints what is new and gone, and changes no recorded file. See [below](#recording-findings-and-checking-against-them)            |
| `--write`                     | Records the report in `--output-json` and `--output-markdown`                                                                                                                          |
| `--output-json <path>`        | Also writes the report as JSON, replacing the file. With `--check` or `--write`, the recorded report, and then required                                                                |
| `--output-markdown <path>`    | Also writes the report as Markdown, replacing the file. With `--check` it is left alone                                                                                                |
| `--output-comparison <path>`  | With `--check`, also writes what is new and gone, as a Markdown section for a pull request. The file is empty when nothing is                                                          |

The report goes to stdout and progress to stderr. Findings never fail the
command: it exits 1 only on an error, such as a refused connection or a schema or
table that is not there. Without `--examples`, no output holds a value from a
row, only names and rounded counts. An output file needs a writable folder that
exists, which is checked before the run starts. Relative output paths resolve
from the persistence project directory.

A run costs the server one connection, which keeps at most one processor busy: no
query runs in parallel. Each column, and each pair of up to 20 columns, takes a
sort of the rows tested, on disk when it does not fit in `work_mem`. In tables
over 100,000 rows, a small sample and then a count of the distinct values first
rule out what need not be sorted, such as every pair with a column that hardly
repeats. One million rows of 20 random columns took 13 to 100 seconds in a local container,
and the full 2 minutes when every pair repeats often enough to need its sort. A
run wrote up to 6 GB of temporary files in all, and under 1 GB at a time.

### Checking the schema of a branch

`--source-uri` reads a database as it is. To read the schema that a branch
proposes, give `--project` instead, from the folder of its database project. It
starts a container, applies the migrations there, reads the result, and removes
the container. Docker must be running:

```bash
cd projects/sempientor/sempientor-db
SWC_NODE_PROJECT=../../common/persistence/configuration/tsconfig.json node --import @swc-node/register/esm-register \
  ../../common/persistence/src/persistence.main.ts postgresql-normalization --project sempientor --extension vector
```

The name is the one that the project's schema and `<PROJECT>_POSTGRES_*` variables
have, so `sempientor` and not `sempientor-db`. An error in a migration names the migration.

A new container has no rows but those that the migrations insert, so nothing is
tested: the run is one with `--schema-only`, and stderr says that it tests no
rows. To test findings, pass `--environment` for the rows of a deployed project, or a
`--seed-command` that loads rows. It runs in a shell in the working
directory, with the container's `<PROJECT>_POSTGRES_*` variables added to the
environment, and what it prints goes to stderr. With `--schema-only` it does not run.

Ctrl-C and `SIGTERM` remove the container too, then exit with 130 and 143. During
the start they wait for it to finish, which takes a few seconds. `SIGTERM` does not
end a seed command that is still running: it loses its database, and ends by itself.

### Testing on deployed rows

With `--environment production` or `staging`, the schema still comes from the
container, and the rows from that database in the cluster:

```bash
cd projects/enumerrans/enumerrans-db
SWC_NODE_PROJECT=../../common/persistence/configuration/tsconfig.json node --import @swc-node/register/esm-register \
  ../../common/persistence/src/persistence.main.ts postgresql-normalization --project enumerrans --environment production
```

It needs `kubectl` and a kubeconfig that may read the `<project>-postgres-reader`
Secret and forward a port, as [`postgresql-sync`](#syncing-with-the-cluster)
does. It reads no other Secret, and logs in as the `<project>_reader` role, which
can only read. The port forward closes with the container, on Ctrl-C too. With
`--schema-only` none is opened.

Tables and columns are matched by name, as the cluster has them when the tests start:

- **Only the branch has it:** "Not tested" says that it is not deployed yet, and
  the report lists only what the schema [hints at](#what-each-finding-means).
  That holds for a whole project too.
- **The reader may not read it:** the same, with that reason.
- **It is linked to such a table or column:** a finding about a foreign key
  needs both ends, so it stays suspected too.
- **Only the cluster has it:** it is left out.

### Recording findings and checking against them

A recorded report lets a pull request show only what it changes. Record one with
`--write`, commit both files, and compare with them later with `--check`, each
time with the other options the same. Every database project has a
`normalization` target that does both, with its options in its `project.json` and
its files in `documentation/`:

```bash
pnpm exec nx run enumerrans-db:normalization:write
pnpm exec nx run enumerrans-db:normalization:check
```

Options after `--` are added, such as
`-- --output-comparison /tmp/comparison.md` to `check`.

The JSON file is the record, which `--check` reads; the Markdown one is for
people. Counts are rounded, so a few rows more or less rarely change a file, and
one that is up to date is not touched. Nor is either when only the columns that
ran out of time differ, since those depend on how fast the server is.

For the same reason, `--write` keeps what it could not repeat. When a table runs
out of its 2 minutes, or a test fails because of a canceled query, a lock, a
full temporary disk, an empty sample, or a change to the table during the run,
its recorded confirmed and almost true findings stay, with
their recorded counts, unless this run contradicts them or the schema lost their
columns. The normal form and the repeated cells of the table are worked out with
them. So the files can list more than the run prints.

`--check` prints the report and then what is new and what is gone. It exits 0
whatever it finds, and 1 on an error, such as a recorded file that it cannot read.
Without a recorded file, every finding is new. Two findings are the same when
their kind, tables, and columns are.

- **New, when rows or Postgres bear it out:** the record does not have it, only
  suspected it, or had it under "Low confidence" and this run does not. Nearly all
  rows are enough.
- **New, when it is only suspected:** the record does not have it, nor one of
  the tables or columns it is about. A table that the record lists as not tested
  counts as there, with all of its columns. An array or JSON column, numbered
  columns, and a comment that says "derived" are also new when the record lacks
  them for a table that it read.
- **Gone:** the record has it, this run did not find it, and one of these proves
  that it is over:
  - The schema lost a table or column that it needs.
  - This run tested it, and the rows contradict it, too often for it to be almost
    true. When only a sample was read, that counts only for a finding that came
    from a sample too.
  - The schema alone showed it, such as an array column, and no longer does.
- **Neither:** everything else. That is a count or a grade that changed, such as
  a confirmed finding that is only almost true now, one that moved to "Low
  confidence", and a recorded finding that
  this run left undecided. It does so when it read no rows of the table, ran out of
  time, or found too few repeated values to rule out luck, when a finding with
  fewer determining columns now covers it, and when it no longer tries it, for example because the
  column became a timestamp or the key grew past 6 columns.

The record covers every table, so neither flag goes with `--table`.

### What each finding means

| Finding               | In the report                                        | What it means                                                                                   | Breaks      |
| --------------------- | ---------------------------------------------------- | ----------------------------------------------------------------------------------------------- | ----------- |
| Repeated group        | "may hold several values in one cell", or "one list" | An array or JSON column, or numbered columns such as `phone_1` and `phone_2`. Listed for review | 1NF         |
| Partial dependency    | "`product_name` follows from `product`"              | Part of a key decides another column, which belongs in a table of that part                     | 2NF         |
| Transitive dependency | "`city` follows from `zip`"                          | A column that is no key decides another, which belongs in a table of its own                    | 3NF or BCNF |
| Shortcut foreign key  | "follows from … through"                             | A foreign key points where a route of 2 or 3 other keys already leads                           | 2NF or 3NF  |
| Copied parent column  | "follows from … through"                             | A child table keeps a value that its parent row already has                                     | None        |
| Stored total          | "matches the number of rows"                         | A `<name>_count` column equals the number of child rows                                         | None        |
| Derived column        | "a maintained copy", or "its comment says"           | A generated column, a closure table, or a column whose comment says "derived"                   | None        |
| Independent lists     | "every … appears with every …"                       | Two unrelated lists share a table, so every pairing is a row                                    | 4NF         |

Findings that state the same fact share a line. A fact is a column that repeats,
so its line names everything the column follows from: columns beside it, and the
route when foreign keys lead to it. Three findings about a token's author become:

```text
  - `author_id` follows from each of these, so it repeats up to 930 times:
    - `text_id` through `author_id` of `lexico.texts`
    - `line_id` through `author_id` of `lexico.lines`
```

"(and the other way around)" means that either column gives the other, so only
one of them is needed, and only one is counted. Tables and lines come in the order
of how many cells repeat, the most first. The JSON file keeps every finding apart,
since `--check` compares them one by one.

Each finding has a grade, and a table lists the surest first:

| In the report | Grade     | What it means                                                                                              |
| ------------- | --------- | ---------------------------------------------------------------------------------------------------------- |
| Confirmed     | Declared  | Postgres or TypeORM enforces it                                                                            |
| Confirmed     | Observed  | It holds in every row, with enough repetition that chance does not explain it                              |
| Confirmed     | Sampled   | It holds in every row of a sample of a large table, so the rest could still disagree. Counts are estimates |
| Almost true   | Near      | A few rows disagree, often because of a mistake in the data. Not counted in the repeated cells             |
| Suspected     | Suspected | Only the schema hints at it, or the rows are too few or too alike to rule out luck                         |

A confirmed or almost true finding moves to a last part, "Low confidence", when it
may say more about how the rows are written than about a rule. The line says why:

- **"holds free text":** a determining text column reads as prose, since its distinct
  values average 5 words or more. A remark such as "irregular in the plural" fits
  so few rows that it seems to decide every other column. Names and titles
  average 1 to 3 words.
- **"most of the repeats are empty strings":** an empty string beside an empty
  string agrees without repeating a fact. Of several determining columns, all
  must be empty. `NULL` never counts as a repeat.

Nothing is left out for it, since either may still be a real finding. But it counts
toward neither the repeated cells nor the normal form. Each run works it out from
the rows alone, so there is nothing to configure or to remember.

The schema hints at every finding but dependencies and independent lists, which
could be any columns. So those are listed only when rows show them. What rows
leave open, by luck or because too few values repeat, is undecided and not listed,
and so is what was not tested.

- **A normal form is a ceiling.** "No violation found up to 3NF" means that
  the tests found nothing below it, not that nothing is there. Near,
  suspected, and low confidence findings do not lower it, nor does what is undecided. No
  form is named for a table without rows or without a unique key, or with
  `--schema-only`.
- **"No dependency was decided"** stands in place of a form when the tests
  neither found nor ruled out a single dependency or pair of lists: too few rows,
  types that Postgres cannot compare, no time left, or no column of a type that
  is [tried](#what-is-not-tested), as with an `id` and two `real` columns.
- **A confirmed finding is a fact about today's rows**, not a rule of the
  business. A copied price that keeps what a customer paid is right to differ
  later, and the report says so when some rows already do.

Luck is ruled out when the chance of it is at most 1 in 1,000:

- **One column decides another:** within each group of equal deciding values, the
  rows after the first must agree. Each does so by luck at most as often as the
  most frequent value occurs, empty included. So 15 rows in 5 groups are enough
  when values vary, and a note filled in one row of 1,000 proves nothing.
- **Independent lists:** at least 2 groups must have several values of both
  lists, and hold most of the rows. Each pairing beyond the fewest that could
  show every value counts as an even chance. So 2 groups of 2 by 2 stay
  undecided, and 2 groups of 3 by 4 do not.
- **Across tables:** each row agrees by luck as often as the most frequent value
  to match occurs. The chance that as many rows do as were found must be low
  enough, whether all agree or only most. So 4 of 7 rows that match a parent's
  value are not reported, and 6 of 7 are almost true.

A finding that repeats no cell is never confirmed, and never almost true.

### What is not tested

Whatever a run leaves out is under "Not tested", with the reason: views,
materialized views, foreign tables, DuckLake tables, tables that the login cannot
read in full, empty tables, and columns of types that Postgres cannot compare,
such as `json` and `point`. Beyond that:

- **Time limits:** each query may take 60 seconds and wait 5 seconds for a lock,
  and all tests of one table share 2 minutes. Foreign keys are tested first, then single
  columns, then pairs. What is left when the time is up is one entry under "Not
  tested", so a slower server may leave more out. A table that runs out before its
  first column is not judged at all.
- **Disk space:** a test that needs more temporary files than the server's
  `temp_file_limit` allows is listed, and ends the tests of its table.
- **Determining columns:** timestamps, floating-point numbers, vectors, and JSON
  are never tried as the column that decides others. Pairs of columns are tried in tables
  with up to 20 such columns, and three or more only as part of a key of up to 6.
  `boolean` columns are tried only as part of a key: flags set from one default
  agree without a rule.
- **Audit columns** of the shared base entities, such as `created_at`, are ignored.
- **`id`, `position`, and `rank`** are never copies of a parent's: each names or
  places a row among its own, so equal ones repeat nothing.
- **TypeORM's own tables**, `migrations` and `typeorm_metadata`, appear nowhere in
  the report, not even here.
- **Schemas with a dot in their name:** tables are named `schema.table`, so
  `--schema` refuses such a schema, and a run over every schema lists its tables
  as not tested.
- **Large tables:** in tables over 100,000 rows, near findings are best effort. A
  small sample first rules out what is clearly false, and it can rule out a near
  dependency too. Over `--maximum-rows`, there are no near dependencies and no
  independent lists at all.
- **5NF** is not tested.

## Moving data between databases

The package is also a command line, `database`, that copies selected tables
between two Postgres databases through `pg_dump` and `pg_restore`. Each
command names its database by URI, so it needs no `<PROJECT>_POSTGRES_*`
variable and opens no connection at startup. Run it through Nx; `start` runs
with the working directory at `projects/common/persistence`, so a relative `--file`
resolves from there, and `*.dump` is gitignored there:

```bash
pnpm exec nx run persistence:start:postgresql-export --args="--source-uri postgresql://user:password@localhost:5432/source --schema fixture --table widgets --data --ddl --file sample.dump"
pnpm exec nx run persistence:start:postgresql-import --args="--target-uri postgresql://user:password@localhost:5432/target --schema fixture --table widgets --data --ddl --file sample.dump"
```

### Moving-data options

| Option               | Command           | Does                                                                              |
| -------------------- | ----------------- | --------------------------------------------------------------------------------- |
| `--source-uri <uri>` | postgresql-export | Required. The database to dump                                                    |
| `--target-uri <uri>` | postgresql-import | Required. The database to restore into                                            |
| `--table <name>`     | both              | Required, repeatable. A table to move                                             |
| `--schema <name>`    | both              | The schema unqualified `--table` names resolve in, like `pg_dump --schema`        |
| `--data`, `--ddl`    | both              | Rows, table definitions (DDL), or both; at least one is required                  |
| `--file <path>`      | both              | Required. The dump to write or read                                               |
| `--overwrite`        | postgresql-export | Replace `--file` when it exists                                                   |
| `--clean`            | postgresql-import | Clear the selected tables before restoring, with no confirmation                  |
| `--dry-run`          | both              | Validate and print the plan without connecting to a database or changing anything |

Qualified names (`schema.table`) are used as written. There is no default
schema: without `--schema`, an unqualified `--table` fails before anything
runs, naming it. Naming one table twice moves it once.

### Export

`postgresql-export` writes a custom-format dump. It passes
`--strict-names` to `pg_dump`, so a table that does not exist fails the run
with a message naming it and the source, never a smaller dump. An existing
`--file` is refused unless `--overwrite` is given.

`pg_dump` writes to a `.partial` file beside `--file`, which replaces it only
once the dump succeeds. A failed `--overwrite` therefore keeps the old dump,
and the partial file is removed. `--dry-run` still checks that `pg_dump` is
installed, then prints the source database, what each table would export, and
whether `--file` would be created or overwritten.

### Import

`postgresql-import` restores the selected tables in one transaction that stops at the
first error, so by default it deletes nothing and a conflict leaves the target
as it was. Before any connection opens it lists the dump and fails when it
lacks the rows or definitions `--data` and `--ddl` ask for. Owners and
grants are not restored; the target's own role owns what it creates.
`--ddl` without `--clean` fails when a selected table already exists on the
target.
`--dry-run` stops there, printing what the dump holds of each table and what
`--clean` would drop or truncate.

`--clean` empties the selected tables first and never asks for confirmation,
in a terminal or out of one. Run `postgresql-import --dry-run` with the same options
before `postgresql-import --clean` to see the tables, database, and host it would clear:

- With `--ddl`, `pg_restore --clean --if-exists` drops and recreates them, and
  the views that read them, as [`replace`](#syncing-with-the-cluster) does.
- With `--data` alone, a `TRUNCATE` on exactly the selected tables empties
  them, without `CASCADE`. When a table outside the selection references one,
  the import refuses and lists the `--table` options to add.

The truncate commits on its own before the restore, so the pair is not atomic:
a restore that fails afterwards leaves the tables empty, and the error says so.
Re-run the import from the same file.
A data-only import of some tables does not restore the values of the
sequences behind them.

### Moving the Lexico dictionary

To move the whole Lexico dictionary through a dump file, name every table.
The list below leaves out `wiktionary_pages`, `library_sources` and
`library_texts`, which hold what `lexico-cli` scraped and which the dictionary
is built from. To move them too, add the three names to `tables` in both
commands.
`--clean --data` truncates only the listed tables, without `CASCADE`, so it
refuses a list that leaves out a table referencing one of them. Export first,
then migrate and import into the database that takes the rows.

The target is a different database from the source. Both sample URIs are the
same local address, so before pasting the pair, change `--target-uri` and point
the migration's `LEXICO_POSTGRES_*` variables at the same database. As written,
it empties and reloads the database just exported.

```bash
tables="$(printf -- '--table %s ' authors forms inflections lexemes lines principal_parts pronunciations texts tokens translations word_forms word_lexemes words)"
pnpm exec nx run persistence:start:postgresql-export --args="--source-uri postgresql://lexico_username:lexico_password@localhost:5432/lexico_development --schema lexico $tables --data --file ../../lexico/lexico-cli/data/lexico.dump"
```

```bash
pnpm exec nx run lexico-db:migration:run
pnpm exec nx run persistence:start:postgresql-import --args="--target-uri postgresql://lexico_username:lexico_password@localhost:5432/lexico_development --schema lexico $tables --data --clean --file ../../lexico/lexico-cli/data/lexico.dump"
```

Run both in one shell, which keeps `tables`. The export refuses to replace an
existing dump without `--overwrite`. A dump holds no enumerated types, so a
database with no migrations refuses `--ddl` for Lexico's tables whatever the
extensions. To restore one dropped table from a dump that has its definition,
keep `--ddl` and leave out `--clean`.

### Requirements

Both commands need the PostgreSQL 18 client tools, `pg_dump` for export,
`pg_restore` for import, and all three with `psql` for an import with `--ddl`,
and check their version before any database work. A
missing tool or another major version fails with the setup script to run:
`scripts/local/software/persistence.sh` installs them with Homebrew, and the
devcontainer installs them too.

### Credentials

A URI's password reaches the client tools only through their `PG*`
environment variables, never their arguments, and is masked in every log line
and error. The tools run with every inherited `PG*` variable removed, and a
URI carrying query parameters is refused, so nothing can set a TLS mode or any
other connection option. The truncate for `--clean --data` connects through
the `pg` driver with no `ssl` option at all. A server that requires TLS is
therefore not reachable through these commands today.

A sync's client tools connect through its port-forward without TLS. Postgres
resets a TLS connection as it closes, and `kubectl` ends the whole forward on a
reset, so the next tool would find nothing there. `kubectl` itself encrypts
what it forwards.

## Seeding a local database

Every `*-db` project has a `seed` target, which gives a machine with nothing but
Docker a migrated local database holding production rows, to test API routes and
take screenshots against. It only ever writes to `local`.

```bash
pnpm exec nx run caelundas-db:seed                                            # this UTC month's events
pnpm exec nx run caelundas-db:seed -- --limit start=2026-03-01 --limit end=2026-03-31
pnpm exec nx run enumerrans-db:seed -- --limit maximum=1000
pnpm exec nx run lexico-db:seed                                               # migrate only
```

The `postgresql-seed` command runs these steps one at a time and stops at the
first that fails:

1. `installation:start:local-services`
2. `persistence:postgres-ensure`
3. `<project>:migration:run`
4. When the target sets `POSTGRESQL_SEED_SOURCE` to `production`, as
   `caelundas-db` and `enumerrans-db` do, it runs
   `<project>:sync -- --source production --target local --refresh-views`, with
   the project's `--filter` and `--table`. Any other target is only migrated.
5. With `--ingest`, `<project>:ingest -- --environment local`, so the analytical
   copies hold the new rows without waiting for pg_cron.

A production seed reads the cluster with the kubeconfig in `KUBECONFIG`, by
default the workspace's `.kube/config`, and fails before step 1 when there is
none. A cloud session writes it from `CLUSTER_READER_KUBECONFIG` with
`pnpm exec nx run installation:start:kubeconfig`.

| Project         | Limits                                       | Loads                                                          | Default                                              |
| --------------- | -------------------------------------------- | -------------------------------------------------------------- | ---------------------------------------------------- |
| `caelundas-db`  | `--limit start=<date>`, `--limit end=<date>` | `calendar_events` overlapping those days, and their attributes | This UTC month; with only `start`, one month from it |
| `enumerrans-db` | `--limit maximum=<number>`                   | `numbers` up to it, their `number_tags`, and their edges       | `maximum` 10,000                                     |

A period's dates are `YYYY-MM-DD`, in order, and `end` needs `start`. A period in
which no event starts fails and names it. Otherwise an event still open at one
end is loaded with every period on that side. Every other table is copied in
full, so counts stored in them, such as enumerrans' `filters`, stay production's.
An `aliquot_edges` row is kept by its
`source`, so its `target` may be past `maximum`. As with any sync, rows already
in the local database stay.

A project declares its limits in its `seed` target, as `--filter` templates in
`options.args` with `{name}` placeholders, and their defaults there as `--limit`
too: a later value for a name wins, so a caller's after `--` replaces the
default. `{start}` and `{end}` alone have a built-in default. Each placeholder
is filled as one quoted SQL literal, and one inside quotes is refused:
`language = {language}`, `date {start}`, or for a list such as `ids=1,2,3`,
`id = any(string_to_array({ids}, ',')::int[])`. A name is a letter, then letters,
digits, `_`, or `-`. A value, which also reaches a shell, holds only letters,
digits, spaces, and `_`, `.`, `:`, `,`, `+`, `-`. A limit no filter
names fails, as does a placeholder with no value. A condition reaches
only the tables whose foreign keys lead to it, so a table with none needs its
own. `--table` names the only tables to sync: `caelundas-db` leaves out the
metric catalog, which its migrations seed and a merge of every table refuses, so
a new table there must be added, which a unit test here checks.

## Syncing with the cluster

`postgresql-sync` moves a project's tables from a source database to a target
database. Each is `local`, the project's `<PROJECT>_POSTGRES_*` database, or
one of its databases in the cluster, `production` or `staging`
(`<project>_production`, `<project>_staging`). Syncing from `production`
to `local` brings cluster data down, `local` to `production` sends it up, and
`staging` to `production` promotes it. A cluster source is read with the
project's read-only login, from the `<project>-postgres-reader` Secret, and a
cluster target is written as the project's own role, from the
`<project>-postgres` Secret; only the Secrets a run needs are read, so copying
from the cluster to `local` needs no write credential. The read-only login may
read only that project's schema, has no write grant on any table, and cannot
read DuckLake tables. It gets its grants when the project's API or CLI starts
against a database and applies its migrations, so a database none has started
against cannot be a source yet. Never give it `pg_read_all_data` or DuckLake
access: DuckDB reads
server files. The command reads the Secrets with `kubectl`, forwards a free
local port to the cluster's `postgres-rw` service once for both ends, moves the
tables, and closes the forward afterwards, whether the run finished, failed, or
was interrupted. `ingest-analytical-data` always writes, so it always uses the
project's role. Every `*-db` project has a `sync` target that names its project:

```bash
pnpm exec nx run caelundas-db:sync -- --source production --target local --dry-run
pnpm exec nx run caelundas-db:sync -- --source local --target staging --mode replace --table calendar_events
pnpm exec nx run caelundas-db:sync -- --source staging --target production
```

| Option                         | Does                                                                                                   |
| ------------------------------ | ------------------------------------------------------------------------------------------------------ |
| `--project <name>`             | Required. The project whose databases to sync; each `*-db` target passes its own                       |
| `--source <endpoint>`          | Required. Where to read from: `local`, `production`, or `staging`                                      |
| `--target <endpoint>`          | Required. Where to write to: `local`, `production`, or `staging`; never the same as `--source`         |
| `--mode <mode>`                | `merge` (the default) or `replace`; see below                                                          |
| `--table <name>`               | Repeatable. A table, or `schema.table`; default is every table but `migrations` and `typeorm_metadata` |
| `--filter <table>=<condition>` | Repeatable, merge only. Copy only the rows of `<table>` meeting a SQL condition; see below             |
| `--refresh-views`              | Refresh the target's materialized views afterwards; see below                                          |
| `--direct`                     | Reach the cluster's databases without a forward, from inside the cluster; see below                    |
| `--dry-run`                    | Say what would change: a merge runs in full, locks included, then rolls back                           |

`--direct` is for a Job inside the cluster, which has no `kubectl`. It reaches
`<project>_production` and `<project>_staging` at the host, port and login of
the `<PROJECT>_POSTGRES_*` variables, so both ends use the project's own role,
and neither may be `local`. Each deployed `*-cli` carries the command for this,
and [`copy-data`](../../../infrastructure/README.md#ingest-and-copy-data-in-the-cluster)
starts the Job.

`--filter` copies part of a table, such as one month of a large one:

```bash
pnpm exec nx run caelundas-db:sync -- --source production --target local --filter "calendar_events=start_local_day >= '2026-01-01' and start_local_day < '2026-02-01'"
```

The condition is SQL the source evaluates, on the limited table: it may name its
columns bare, and must name any other table with its schema. Its parentheses
must balance: `month = 1) or (true` passes the sync's checks and copies every
row. Every synced table
with a foreign key to a limited table copies only the rows whose parents are all
copied, and so on down; a row whose key is null (any column of a composite one)
is kept, and every other table is copied in full. Rows already in the target are
never deleted, so a second month adds to the first. A sync is refused, naming
the table, for `--mode replace`, a table that is not being synced, two filters
on one table, or a foreign-key cycle among the limited tables, a self-reference
included. A condition matching no rows fails the sync. A filtered sync reads the
source in a read-only transaction, one statement per message, so a condition can
neither write a table nor end its statement. A function that acts outside the
transaction, such as `pg_terminate_backend`, `pg_advisory_lock`, or
`pg_logical_emit_message`, still runs, within the login's rights.

`--refresh-views` then refreshes every materialized view in the target's
project schema, so whatever reads them shows the synced rows. A view is
refreshed after those it reads, directly or through plain views. It runs after
every successful sync, even one that changed nothing, so views an interrupted
run left stale come right. The synced tables are analyzed first, and each view
is refreshed without `CONCURRENTLY`, which locks its readers out meanwhile but
also fills a view never populated. A view that fails is named; the synced rows,
and the views already refreshed, stay. `--dry-run` names the views and
refreshes none.

`merge` inserts the rows the target lacks and updates the ones whose values
differ, and never deletes. **The source always wins**: a row that differs is
overwritten, even when the target's copy was edited later, and a soft-deleted
target row takes the source's `deletedAt` too. Rows are matched on a table's
natural key: the columns of a unique index named `<table>_natural_key`
(`widgets_natural_key`), else its primary key. The natural key must be a plain,
valid, unique index, and `NULLS NOT DISTINCT` when a key column is nullable;
otherwise the table is refused, naming the index. **A matched row keeps the
target's id.** A new row is inserted with the source's id, so a new row (one
with no match by natural key) whose id a different target row already holds is
refused with a message naming the table. A row that matches by natural key is
updated and its source id is never inserted, so it cannot clash.
Entities whose natural key is their primary key, such as join tables and
tables keyed by a natural primary key, have no index to name and match on it.
`expectNaturalKeys` checks only that an entity declares the name and that its
columns exist; it does not check uniqueness or `NULLS NOT DISTINCT`, which the
merge refuses at run time. A single-table-inheritance subclass (`@ChildEntity`)
is part of its parent's table, so the check skips it and reads the parent's key.

Because ids can differ between databases, **a foreign key is translated**
before its row is matched: Postgres reads each source parent id, finds the
target row for the same natural key, and writes that id into the child. This
needs a one-column foreign key to the parent's one-column primary key. A key
to another unique column is copied as it is, and so is a composite key to a
parent whose ids are not translated (one with a composite primary key, say); a
composite key to a parent that has an id map is refused, naming the child, the
constraint, and the parent.
Parents merge first. A parent left out of `--table` is only looked up in the
target by its natural key, and a child that references a parent the target lacks
is refused with an error naming the child, the foreign key, and the parent. A
nullable self-reference outside the natural key is deferred: written after every table is merged,
after every row exists, so a child may sit on an earlier page than its parent.
Any other self-reference, including one a check constraint reads, is written
with its row, and the table is read parents first.
Two selected tables may also reference each other, as `metrics` and
`metric_expressions` do: the nullable key outside the natural key that closes
the cycle is written as NULL first and patched in the same deferred write, once
every table's ids are known, and the other table merges first. A key a check
constraint reads is written with its row where another key breaks the cycle,
since the check may refuse the NULL. A cycle whose
every key is NOT NULL or in the natural key cannot be written in any order, and
is refused naming the table, the key, and the parent.

Each table is read from the source through one cursor, so a large table
costs one pass, and rows travel as JSON text that Postgres writes and reads, so
numbers, dates, byte strings, and arrays keep their values. A `json` column
(not `jsonb`) arrives in `jsonb` form, with its whitespace and key order
normalized. Before anything is written, a table with neither a natural key nor a primary key is
refused, and so is a table whose columns differ between the two databases; both
messages name the table, and the second names the columns, so run the
migrations on the side that is behind. The whole merge is one transaction, so a
row the target refuses rolls every table back. A real merge then moves each identity or serial counter past the
rows it copied, never back, so the target's next insert does not collide; a
dry run leaves counters alone. Counters move table by table before the commit,
so a failure on a later table leaves earlier counters advanced, which is
harmless: a counter ahead of its rows only skips numbers. `--dry-run` runs the merge and rolls it back,
reporting rows inserted and updated per table.

`replace` drops the tables and creates them again from the source's
definitions and rows, through `pg_dump`, `pg_restore` and `psql`, so the target ends
as the source, extra rows and columns gone. It needs the PostgreSQL 18 client
tools, and the tables the selection leaves out must not reference the ones it
drops. Views and materialized views in the target that read the tables are
dropped with them and put back as they were, in the same transaction, with
materialized views refreshed. When one no longer fits the source's columns, the
whole replace rolls back and the error names the column. A replace fails for a table the target lacks, since every database has
DuckLake; migrate the target first. It also refuses two databases on different
migrations (names older than the first both ran do not count, as a squash leaves them), before dropping anything and on a dry run too, and names what each
side has not run: it would otherwise copy the source's older or newer tables
under the target's own record of migrations. The restore creates each table's triggers
after its rows, so `replace` then deletes no row from each table, in the same transaction, which fires
them: that marks the change the [analytical copies](#ingesting-analytical-data)
refresh on. `postgresql-import --ddl` does the same. `--dry-run` checks that the client tools are installed and the migrations match, and names the
tables it would replace. It reads both migrations tables, the source's catalog to list tables when `--table`
is not given, and, with `--refresh-views`, the target's catalog to name the
views. It does not say which views the replace would put back.

Some limits to know before a first real run:

- **Materialized views are derived data and are not refreshed** without
  `--refresh-views`, but for those a replace puts back.
- **A loop of self-references that cannot be deferred** (inside the natural
  key, NOT NULL, or read by a check constraint) has no row to write first, and
  neither does a row that is its own parent. Both are refused with an error naming the child, the key, and the
  parent, and the merge rolls back. A table with two such keys is ordered by
  the first alone.
- **An interrupted run** (Ctrl-C or a termination signal) closes the forward
  and drops the connections, so a merge's transaction rolls back. A `replace`'s
  temporary dump directory, readable only by its owner, is not removed.

Neither mode asks for confirmation: `--dry-run` is the preview, so run it
first. There is no default source or target, so a run always says which
database it writes to. TypeORM's migrations table is never synced unless named
with `--table migrations`, which suits a `merge` alone, so a sync does not mark a migration as run that the
target has not applied.

## Ingesting analytical data

`ingest-analytical-data` calls a schema's ingest procedure, so its DuckLake
copies in `<schema>_analytical` catch up now rather than at pg_cron's next
minute. The command holds no ingest logic: the procedure copies every table in
one repeatable-read transaction. It reaches a database as `postgresql-sync`
does: `local` is the project's `<PROJECT>_POSTGRES_*` database, and `production`
or `staging` is reached over a port forward that closes afterwards.

```bash
pnpm exec nx run persistence:start --args="ingest-analytical-data --project caelundas --environment staging --schema calendar --dry-run"
pnpm exec nx run persistence:start --args="ingest-analytical-data --project caelundas --environment local --schema calendar --table calendar_event_attributes --replace"
```

| Option                | Does                                                                                                                                              |
| --------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| `--project <name>`    | Required. The project whose database to ingest; `local` reads its `<PROJECT>_POSTGRES_*` variables                                                |
| `--environment <env>` | Required. Where to ingest: `local`, `production`, or `staging`                                                                                    |
| `--schema <name>`     | Required. The source schema; its analytical tables live in `<schema>_analytical`                                                                  |
| `--table <name>`      | Repeatable. A table to copy into `<schema>_analytical` from the schema's table or a `<table>_source` view. Default: every table there with either |
| `--replace`           | Rebuild each table's DuckLake data from the source, rather than only refreshing it                                                                |
| `--dry-run`           | Connect and read: print each table and the rows it would copy, and write nothing                                                                  |

A bad option, or a `--table` with no analytical twin, fails before anything is
written. There is no confirmation, so run `--dry-run` first.

## Drawing diagrams

Three commands read a database table and draw it as a Mermaid flowchart. They
print the diagram on stdout, or write it to files, and they share their
options. Each reads one kind of entity, marked by a decorator:

| Command                              | Reads                                        | Draws                                             | Direction |
| ------------------------------------ | -------------------------------------------- | ------------------------------------------------- | --------- |
| `render-tree-data`                   | a `@Tree` entity's rows                      | the tree, from its roots down                     | `LR`      |
| `render-directed-acyclic-graph-data` | a `@DirectedAcyclicGraph` entity's edge rows | arrows from source to target                      | `TB`      |
| `render-graph-data`                  | a `@Graph` entity's edge rows                | arrows when directed, plain links when undirected | `LR`      |

```bash
pnpm exec nx run persistence:start --args="render-tree-data --source-uri postgresql://user:password@localhost:5432/source --schema tags --entities '../<project>/src/**/tag.entities.ts'"
pnpm exec nx run persistence:start --args="render-directed-acyclic-graph-data --source-uri postgresql://user:password@localhost:5432/source --schema tasks --entities '../<project>/src/**/task-link.entities.ts'"
pnpm exec nx run persistence:start --args="render-graph-data --source-uri postgresql://user:password@localhost:5432/source --schema routes --entities '../<project>/src/**/route-link.entities.ts'"
```

For a real `@Graph`, `nx run caelundas-db:render-constellation-graph` draws the
constellations' lines, and `nx run caelundas-db:render-attribute-tree` draws a `@Graph` as a tree.

`start` runs with the working directory at `projects/common/persistence`, so
relative `--entities` globs and output paths resolve from there.

### Options

Every option is shared by the three commands unless the table says otherwise;
`--diagram` is `render-tree-data` only.

| Option                     | Does                                                                                                                                                                                                  |
| -------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `--source-uri <uri>`       | Required. The database to read from, as `postgresql://user:password@host:port/database`. Passed in argv, so visible to `ps`; masked in every line it prints or logs                                   |
| `--schema <name>`          | Required. The schema the entity tables live in                                                                                                                                                        |
| `--entities <glob>`        | Required, repeatable. The entity files to import, through the repository's swc loader. Each glob must match at least one file                                                                         |
| `--table <name>`           | The table to draw when the globs match several entities of the command's kind; unqualified, or `schema.table` with the schema equal to `--schema`                                                     |
| `--filter <expression>`    | Keeps rows matching `column<op>value`, e.g. `name~=Inbox`; repeatable, and every filter must match. Operators: `=`, `!=`, `~=` (contains, case-sensitive), `<` and `>` (numeric or date columns only) |
| `--sort <expression>`      | Sorts by `column[:asc\|desc]`; repeatable, applied in order. Applied before the caps cut the diagram                                                                                                  |
| `--limit <n>`              | Roots per page, a positive integer; without `--page` every page is its own diagram                                                                                                                    |
| `--page <n>`               | A page of `--limit` roots to draw, from 1; repeat for several, each its own diagram. Needs `--limit`                                                                                                  |
| `--truncate-depth <n>`     | The deepest level drawn, a positive integer. Roots are level 1; the children below a cut level become one `… K more` node                                                                             |
| `--truncate-breadth <n>`   | The most children drawn under one node, a positive integer, in sort order. The rest become one `… K more` node. Roots are never capped                                                                |
| `--output-markdown <path>` | Writes the diagram as Markdown, creating its folders: a fenced block, or an index and a small diagram per section. Warnings last. Not printed                                                         |
| `--output-json <path>`     | Writes the drawn graph as pretty JSON, creating its folders. The diagram is not printed                                                                                                               |
| `--overwrite`              | Replaces an existing `--output-markdown` or `--output-json` file. Without it an existing file is refused and left unchanged                                                                           |
| `--dry-run`                | Checks the options and output paths and lists the entity files it would read. It connects to no database and imports no entity file                                                                   |

`--diagram <flowchart|filetree>` is `render-tree-data` only. `flowchart` (the
default) draws the tree as a flowchart; `filetree` draws a plain text file tree,
one line per node. See [Drawing trees](#drawing-trees).

`--icon-field <name>`, `--note-field <name>` and `--rank-field <name>` are
`render-tree-data` only, and name the entity properties a tree reads from,
`icon`, `note` and `rank` unless given. A row's `note` and `icon` (a lucide
icon slug) are drawn beneath its name in a flowchart, and in a file tree as
the icon in brackets and then the note after a dash, both following the name. With no `--sort`, siblings come in `rank`
ascending and then by `name`. A property the entity lacks is left out, so a tree
with none of them draws as before.

Filters and sorts name columns of the entity, and fail before any connection
opens when a name is unknown. A `<` or `>` on a text column, or a value that is
not a number or a date for its column, fails once the connection is open, since
only then are the column types known. Output paths are checked before the
connection opens: a directory, an existing file without `--overwrite`, a folder
that cannot take a new file, or one path given to both output flags is refused.
A `--table` qualified with a schema other than `--schema` is refused.

### Output and the streams

- On a successful run with no output file and no `--dry-run`, the diagram is the
  only thing on stdout, followed by a newline. Pipe stdout into a file only after
  checking the exit status.
- Warnings go to stderr, one line each, prefixed `⚠️`, whichever output is
  chosen. With `--output-markdown` they are also quoted after the fence.
- With an output file, stdout carries one `📝 Wrote <path>` log line per file.
- Log lines go to stdout, the same stream as the diagram: the dry-run plan, the
  `📝 Wrote` lines, and a failed run's error. A failed run exits with status 1.

### Declaring the entities

#### Trees

A tree is a TypeORM `@Tree` entity with one primary key column. Its node id is
the primary key as text, and its label is the `name` column as text, or the
primary key when the entity has no `name`. Its parents are read through the
storage the `@Tree` names:

| Storage             | Parent of a row is read from                                                                                               |
| ------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| `closure-table`     | The `@TreeParent` join column. Requires `@TreeParent`                                                                      |
| `adjacency-list`    | The `@TreeParent` join column. Requires `@TreeParent`                                                                      |
| `materialized-path` | The segment before the last of the materialized path column, so `a.b.c` has parent `b`. Requires the path column           |
| `nested-set`        | The nearest row whose left bound is below the row's and whose right bound is above it. Requires the left and right columns |

A node entity whose generated `@Graph` edge joins its own rows is a tree as well, and
the one kind in which a node may have several parents: the edge table gives each row's
parents, a node is drawn once with an edge from each parent, and a file tree lists it
under each. Roots are the rows no edge ends at.

The closure table itself is not read: a closure-table tree's parent comes
from its `@TreeParent` column, as an adjacency list's does.

#### Edges: `@DirectedAcyclicGraph` and `@Graph`

A graph has one row per edge, and the decorators take two forms. The first,
below, marks an edge entity you write by hand. The second, under
[generated edges](#generated-edges), marks the graph entity and generates the
edge entity, the way TypeORM's `@Tree("closure-table")` generates its closure
table. In the first form, mark the class and its columns:

- `@DirectedAcyclicGraph()` marks a directed acyclic graph, whose edges run from source to target.
- `@Graph()` marks a graph, directed unless `@Graph({ directed: false })`.
- `@GraphSource()` and `@GraphTarget()` each mark exactly one column, the two
  endpoints. Both are required.
- `@GraphLabel()` and `@GraphWeight()` each optionally mark one column. A label
  is drawn as text on its edge; a weight is drawn after the label.

The decorators are exported from `@codebase/persistence`:

```ts
import { Column, Entity, PrimaryColumn } from "typeorm";

import {
  DirectedAcyclicGraph,
  GraphLabel,
  GraphSource,
  GraphTarget,
  GraphWeight,
} from "@codebase/persistence";

/** Each row says its source task blocks its target task. */
@DirectedAcyclicGraph()
@Entity({ name: "task_links" })
export class TaskLink {
  @PrimaryColumn({ type: "integer" })
  id!: number;

  @Column({ type: "text" })
  @GraphSource()
  source!: string;

  @Column({ type: "text" })
  @GraphTarget()
  target!: string;

  @Column({ nullable: true, type: "text" })
  @GraphLabel()
  label!: null | string;

  @Column({ nullable: true, type: "double precision" })
  @GraphWeight()
  weight!: null | number;
}
```

A class with neither `@DirectedAcyclicGraph()` nor `@Graph()`, or with both, is refused, as is
one with a missing or repeated endpoint or optional column. A subclass that
redeclares a base class's endpoint under the same name counts once; under a
new name it leaves two endpoints for one role, and is refused. The error names
the class and the decorator.

An endpoint is read as text, so node ids are the endpoint values as text. A
declared column that is not a column of the entity fails once the connection
is open.

#### Generated edges

Declare the edge once, on any class, and name the edge entity it generates and
the entity whose rows it joins. Nobody writes the edge class:

```ts
@Entity()
@Graph({ directed: false, edge: "NetworkLine", nodes: () => Station })
export class Network {
  @PrimaryColumn("text")
  code!: string;
}

@Entity()
export class Station {
  @GraphLabel() // labels the station's node
  @PrimaryColumn({ transformer: createBigintTransformer(), type: "bigint" })
  number!: number;

  @GraphOutgoingEdges("NetworkLine")
  outgoingLines?: Relation<GraphEdgeRow<Station>>[];

  @GraphIncomingEdges("NetworkLine")
  incomingLines?: Relation<GraphEdgeRow<Station>>[];
}
```

- **Options:** `edge` names the generated entity, and so its table, by the
  data source's naming strategy (`NetworkLine` is `network_lines`);
  `nodes` returns the node entity, read when the decorator runs, so import it
  before the declaring class and keep the two out of an import cycle;
  `directed` is true unless false; `table` names the table instead of `edge`.
  `sourceColumn` and `targetColumn` name the two key properties, and the naming
  strategy snake-cases each into its column; they default to `sourceNode` and
  `targetNode`. `@DirectedAcyclicGraph` takes `edge`, `nodes`, `table`, and the
  same two.
- **The generated entity** is only the edge between a source node and a target
  node: a composite key of both ends, each column of the type of the key it
  copies, so a `bigint` key with a transformer stays one. Its properties are
  `sourceNode` and `targetNode`, which `--filter` and `--sort` name, and its
  columns are `source_node` and `target_node`. It indexes each end as
  `<table>_<column>`, such as `network_lines_source_node`, and it has a
  many-to-one relation to each node (`source`, `target`), deleting with its row.
  It has no owner column, since not every graph has subgraphs: for edges that
  belong to a subgraph, write the edge entity by hand with its own owner column
  (the first form).
- **Reaching it:** a data source needs the generated class beside the
  node entity. `postgresDataSourceOptions` (so `createDataSource`,
  `PostgresqlModule.forRoot` and the testing module) adds it for every graph in
  its `entities`, so listing the declaring entity is enough;
  `withGeneratedEdges(entities)` does the same for any other data source, adding
  the edge, node, and declaring entities of each graph once, as the drawing
  commands do. The edge has no class to import, so
  callers address it by name: `manager.getRepository("NetworkLine")`.
- **Reverse relations:** on a node entity, `@GraphOutgoingEdges(edge)` lists
  the edges that start at it and `@GraphIncomingEdges(edge)` those that end at
  it, so a node of an undirected graph needs both to find all its edges. Each is
  a one-to-many whose inverse side is the edge's `source` or `target` relation.
  Type the properties with `Relation<GraphEdgeRow<Node>>[]`.
- **Labels:** `@GraphLabel()` on a node entity labels each drawn node with that
  column. Only the drawn nodes are read, in batches of 500 ids, so a large node
  table is never read whole; a node with no row or no label keeps its id.
- **Refused at decoration, naming the class:** a node entity without exactly
  one primary column, `edge` without `nodes` or the reverse, an edge name or
  table that an entity already has, two generating declarations on one class,
  and a class that also marks `@GraphSource` or `@GraphTarget` properties. Use
  one form per class.

The commands pick the declaring entity: `--table networks` picks it among
several, and without `--table` the only one is chosen. `--filter` and `--sort`
name the edge's columns, as in the first form.

A hand-written edge entity may carry an owner column of its own, such as
`constellation_id`, marked `@GraphLabel()` and joined to the owner by a
`@ManyToOne`. The relations decide the labels: the entity the `@GraphSource`
column joins labels each drawn node, and the entity the `@GraphLabel` column
joins titles each neighborhood with its own `@GraphLabel`.

### Drawing trees

`render-tree-data` reads the whole tree, then applies, in order: `--filter`,
`--sort`, `--limit` and `--page`, then `--truncate-depth` and `--truncate-breadth`.

- **Roots** are the rows whose parent is null or is not in the table. A row
  whose parent is missing is drawn as a root and warned about, naming the
  parent.
- **`--filter`** keeps each matching row together with its ancestors and its
  whole subtree, so a match shows where it sits.
- **`--sort`** orders siblings and roots. Without it, rows follow the entity's
  `rank` property then its `name` when it has them (`--rank-field` names
  another), else the primary key, which is a `uuidv7` in the caelundas tables and
  so roughly creation order.
- **`--limit` and `--page`** page the roots, each with its descendants. Each
  page is the next roots of the filtered, sorted forest.
- **Caps** hide children beyond `--truncate-depth` or `--truncate-breadth`. Each capped
  parent warns with its id and the count hidden.
- Several `@Tree` entities without `--table` fail, naming each table, before
  any connection opens.
- **`--diagram filetree`** draws the same tree as a plain text tree in a
  `text` fence, not Mermaid: one line per node with `├──`, `└──` and `│` guides,
  then the icon in brackets and the note after a dash. A node with several parents is
  listed once, under the first parent that reaches it, and marked
  `(also under X, Y)` with its other parents, so every node is one line. Nodes of
  a cycle no root reaches are listed as roots. A truncation node shows as its
  `… K more` label. Filters, sorts, caps, paging, and the output flags work
  unchanged; edge labels, weights, and styled roots are not drawn, and there are
  no limit warnings, since no Mermaid limit applies to text.

### Drawing directed acyclic graphs and graphs

`render-directed-acyclic-graph-data` and `render-graph-data` read the edge rows, one per edge from
the source column to the target column, and apply the same options to them.
The edge columns are read as text, and a row with a NULL endpoint is not drawn:
it is counted in one warning per command run.

- **Nodes** are the distinct endpoint values, labelled by the value, in the
  order the sorted edges first name them.
- **`--filter`** keeps edge rows. A node is drawn only if a kept edge touches it.
- **`--sort`** orders edges. Edges then sort by source, target, and primary key,
  so equal data always draws the same diagram. Edge order sets the order of
  roots and of siblings.
- **Roots** in a `@DirectedAcyclicGraph` are the nodes no other kept edge targets; a self-loop
  does not count. A `@Graph` then starts each node still unreached, smallest
  first, so every component is reached. An undirected graph starts each
  connected component at its smallest node.
- **`--limit` and `--page`** page the roots in node order, each with every node
  reachable from it. A `@DirectedAcyclicGraph` component with no root, such as a cycle, is drawn
  only without `--limit`.
- **Cycles** in a `@DirectedAcyclicGraph` warn once per cyclic component, naming its nodes in
  sorted order, and are drawn as they are. A self-loop warns as well. A `@Graph`
  may contain cycles, which draw with no warning.
- **Undirected graphs** draw plain links, `---`. A link read from both ends is
  one link: the first row in sort order is kept, with its label and weight, and
  the other is dropped.
- **Caps** count a node's level as its shortest distance from a root, so a node
  reached by several paths is drawn once.
- `render-directed-acyclic-graph-data` refuses a `@Graph` entity, and `render-graph-data` refuses a
  `@DirectedAcyclicGraph` one, each pointing to the other command.

### Mermaid limits and truncation

Mermaid draws at most 500 edges and 50,000 characters. The renderer warns when a
diagram reaches 90% of either limit, and again when it passes one:

| Count      | Warns "nearing" at | Warns "over" above |
| ---------- | ------------------ | ------------------ |
| Edges      | 450                | 500                |
| Characters | 45,000             | 50,000             |

The diagram is still drawn in full, and the warnings name the count and the
limit. The edge count includes the truncation edges, and the character count is
the length of the Mermaid text. In a Markdown file written in sections, each
section is its own diagram, so the limits are checked per section and a warning
names the section.

A capped parent gets one truncation node, labelled `… K more` with a dashed grey
box, under the parent with id `<parent>/more`. Each one warns with the parent's
id, the number hidden, and the cap that hid them. Roots are drawn with a heavy
blue border, and a node with several parents in a directed graph with an orange
one (class `shared`), its every parent edge drawn. Node ids in the diagram are short positional ids, and labels are
escaped so a quote, pipe, angle bracket, hash, or backtick in a value cannot break the diagram.

### Layout and sections

A flowchart is compact: each node is declared once, with its label, where it
first appears; each source's edges are chained to all its targets
(`n0 --> n1 & n2 & n3`); an undirected graph chains its links into trails
(`n0 --- n1 --- n2`); and each class is named on one `class` line, with only the
`classDef`s the diagram uses. A tree of a hundred nodes takes about as many
lines as it has parents.

When a diagram holds two or more neighborhoods, each is wrapped in a Mermaid
`subgraph` (`nb0`, `nb1`, and so on, in order of its first node), set in rows of
three with invisible `~~~` links, and each draws in the diagram's direction. A
neighborhood is one weakly connected group of nodes: for tree data each
separate tree of the forest, and for graph data each connected group, with
edges read as undirected. A truncation node belongs to its parent's
neighborhood, and a node with no edges is a neighborhood of its own. A diagram
with a single neighborhood has no `subgraph`, and the JSON output never has
them.

The title is the label every edge of the neighborhood shares; those edges are
then drawn without it, since the title says it already, which keeps a
constellation's lines uncluttered. A truncation node's edge has no label and is
not counted. Otherwise, when the edges carry one to three distinct labels, the
title joins them, such as two constellations that share a star, and keeps the
labels on the edges. Failing that, the title is the label of the
neighborhood's first root, or of its first node. Weights stay on their edges.
An edge's label may be the key of an owner row, shown as that row's
`@GraphLabel` when the label column joins the owner by a relation, so the box
reads "Ursa Major" and not "UMa".

With `--output-markdown` (and in a text file tree) the neighborhoods are also
packed, in order, into sections of at most 40 nodes, a larger neighborhood being
a section of its own. A file of two or more sections opens with an index of
links to them, then gives each a `##` heading, titled by its neighborhoods, and
a diagram small enough to read on one screen. With several pages each page is a
`##` heading and its sections `###`. The diagram printed on stdout is always
the whole drawing in one piece.

### Known limits

- **Nested-set parents** are found with a correlated subquery per row, so the
  cost grows with the square of the row count. Expect it to be slow beyond about
  10,000 rows; this was not measured.
- **The whole tree is read** before roots are paged. `--limit` reduces the
  drawing, never the rows read. The rows are read level by level from the roots
  in batches of 500, and then any row no level reached is read by id.
- **A cycle in a tree** raises no warning. Under `--limit` its rows have no
  root and are left out; without `--limit` they are drawn as they are.
- **A weight that is not finite**, such as NaN or Infinity, is read as NULL and
  drawn without a weight, with no warning.
- **`<` and `>`** value and column-kind checks run after the connection opens.
  Unknown column names, and `=`, `!=`, and `~=` on any column, are checked before.
- **The `--source-uri`** is in argv, visible to `ps`, as it is for
  `postgresql-export` and `postgresql-import`.
- **Log lines share stdout** with the diagram, as described under output and
  the streams above.

### Example: the Caelundas attribute tree

The `render-attribute-tree` target in `caelundas-db` runs `render-tree-data` over the
`attributes` table of `facets.entities.ts`, a `@Graph` entity, with the connection built
from `CAELUNDAS_POSTGRES_*` in the shell:

```bash
nx run caelundas-db:render-attribute-tree --args="--truncate-depth 2 --limit 3"
```

The target and its connection variables are described in the
[caelundas-db README](../../caelundas/caelundas-db/README.md#drawing-the-attribute-tree).
The output below is a real run against the local container, with
`--truncate-depth 2 --truncate-breadth 3 --limit 1 --page 2`:

```mermaid
flowchart LR
    classDef root fill:#e8f0fe,stroke:#1a73e8,stroke-width:3px
    classDef truncation fill:#f5f5f5,stroke:#9e9e9e,stroke-dasharray:5 5
    n1["Body<br/><i>globe · The bodies an event involves.</i>"] --> n0["Sun<br/><i>sun · The star at the center, ruling identity and vitality.</i>"] & n2["Moon<br/><i>moon · The Earth's satellite, ruling mood and rhythm.</i>"] & n3["Mercury<br/><i>user · The planet of mind and messages.</i>"] & n4["… 86 more"]
    class n1 root
    class n4 truncation
```

The page is the second root in primary-key order, and `--truncate-depth 2`
draws its children without going deeper. The breadth cap keeps three
children under Body, and each cut writes one warning to stderr.

The directed acyclic graph and graph commands are shown with the illustrative entity above rather
than a live run, since no local table holds edge rows.

## Test

```bash
nx run persistence:vitest
```

## 👔 Conformetry

This project was generated from the [nestjs-service-project](../../configuration/conformetry-templates/nestjs-service-project) conformetry template.
