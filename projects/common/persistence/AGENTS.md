# persistence

**Type**: NestJS library package (`@codebase/persistence`) and nest-commander
command line (`postgresql-export`, `postgresql-import`, `postgresql-sync`,
`postgresql-seed`, `postgresql-normalization`, `typeorm-migration-sql`, and the
drawing commands `render-tree-data`, `render-directed-acyclic-graph-data`, and
`render-graph-data`)

**Purpose**: Four jobs. The library is the one way a database-backed project
connects to Postgres: the `<PROJECT>_POSTGRES_*` environment fragment, the
TypeORM options factory, the NestJS module and command-line data source built
from it, and the naming convention behind them. The command line moves
selected tables between databases through `pg_dump` and `pg_restore`, each
database named by a URI, and syncs a project's tables with its database in the
cluster over a `kubectl port-forward`. See the [README](README.md) for the exports, the
naming table, and every command-line option. The third job is drawing: the
drawing commands read a `@Tree` entity, or a `@DirectedAcyclicGraph` or `@Graph` entity's edge
rows, and print them as a Mermaid flowchart on stdout or write them to files.
The README's [Drawing diagrams](README.md#drawing-diagrams) section documents
their options, decorators, and output streams. The fourth is reporting how far a
database, or the schema a branch's migrations build, is normalized; see
[its section](README.md#reporting-how-far-a-database-is-normalized).

This package may import one workspace package, `@codebase/observability`, for its
command line's logger, and never any other, or every database-backed project
inherits that edge. Logging has no workspace dependencies, so the edge makes
no cycle, and lexico-cli, lexico-api, meanderaw-cli, and caelundas-cli
already depend on it; lexico-db gains it only transitively.

- **ORM**: TypeORM against Postgres 18, with `typeorm-naming-strategies`' snake case
- **Env validation**: `zod`, as a fragment each application spreads into its own schema
- **Language**: Strict TypeScript

```text
src/
  index.ts                          # Public API, the library only
  persistence.main.ts               # The command line's entry point
  persistence.module.ts             # MainModule: the command line's root, not PostgresqlModule
  persistence.repl.ts               # NestJS REPL over MainModule
  modules/
    postgresql/
      postgresql.constants.ts         # Variable suffixes and connection defaults
      postgresql.module.ts            # PostgresqlModule.forRoot over TypeOrmModule.forRootAsync
      postgresql.service.ts           # The TypeORM options factory forRoot hands TypeORM
      postgresql.types.ts
      modules/base-entities/        # identifiable → creatable → updatable → deletable
      modules/analytical-ingest/    # AnalyticalIngestService: a migration's DuckLake path, change triggers, ingest procedure, and pg_cron job, and the queries on the copies
        modules/analytical-answers/  # AnalyticalAnswersService: keeps an answer from the copies until they change, built as the application starts
      modules/postgresql-container/  # PostgresqlContainerService and startPostgresContainer: a throwaway migrated Postgres, also the testing entry's
      modules/postgresql-connection/  # postgresEnvironmentSchema, postgresDataSourceOptions, createDataSource, variable names
      modules/postgresql-normalization/  # The postgresql-normalization command: one read-only transaction for the schema and one for the rows, a report on stdout, progress on stderr
        modules/postgresql-normalization-candidates/    # Lists what a schema may repeat, from the catalog alone; its references module lists what crosses tables, and its deployment module tells what a deployed database can test
        modules/postgresql-normalization-catalog/       # Reads tables, keys, and columns, and every relation skipped
        modules/postgresql-normalization-dependencies/  # Tests dependencies and independent lists inside one table; its doubts module tells when free text or empty strings make one look true
        modules/postgresql-normalization-examples/      # Reads the rows `--examples` prints, which no file or log may hold
        modules/postgresql-normalization-links/         # Tests shortcuts, copies, and totals across tables
        modules/postgresql-normalization-query/         # Runs each test under a savepoint, counts tables, and picks samples
        modules/postgresql-normalization-report/        # Judges normal forms, counts repeated cells, and renders text, Markdown, and JSON; its facts module joins findings that state one fact, and its record module tells what is new and gone since a recorded report, and what to record next
        modules/postgresql-normalization-sources/       # Opens the database of --source-uri, or a container with a project's migrations, with seeded rows or those of the cluster, all closed at exit
      modules/shared-columns/       # shared-columns.entities.ts holds Nameable, Sluggable, Emotable, Describable, Sortable, Symbolizable: column mixins beside their check constants
    postgresql-erd/                 # The postgresql-erd command and module
      modules/postgresql-erd-model/   # PostgresqlErdModelService (exported as PostgresqlErdService): reads TypeORM entity metadata into the validated ERD model
      modules/postgresql-erd-render/  # Renders the ERD model as Mermaid and splices it between Markdown anchors
      modules/postgresql-erd-sections/  # Groups ERD tables into sections
    postgresql-sync/                # The postgresql-sync command: --source and --target, each local, production, or staging
      modules/postgresql-merge/     # Matches rows on the `<table>_natural_key` index (else the primary key), translates child foreign keys through each parent's source-to-target id map, upserts through JSON, in one transaction, deleting none
        modules/postgresql-merge-catalog/  # Reads both sides' columns and match key, refuses an unusable natural key
        modules/postgresql-merge-limits/   # Turns --filter conditions and foreign keys into the rows each table copies
        modules/postgresql-merge-links/    # Finds the translatable foreign keys, builds the id maps, orders tables parents first
        modules/postgresql-merge-rows/     # Pages each table: verify, upsert, then the deferred writes
        modules/postgresql-merge-sql/      # Builds the statements, reads nothing
      modules/postgresql-port-forward/  # Reads the project's role Secret and holds one kubectl port-forward open for every cluster database
      modules/postgresql-seed/      # The postgresql-seed command behind every `seed` target: nx run start, migrate, sync, and ingest, with --filter templates
      modules/postgresql-refresh/   # Refreshes the target schema's materialized views after a sync, those read first
      modules/postgresql-transfer/  # PostgresqlTransferService: resolves both ends, lists the tables, then merges or replaces them, dry run included
    graph-repository/               # GraphRepository, a TypeORM Repository with general graph methods over a node entity and its edges, and GraphRepositoryModule.forFeature
    postgresql-utilities/           # pg_dump, pg_restore, psql, truncate, and the table listing behind one service
      modules/postgresql-credentials/
      modules/postgresql-dump/
      modules/postgresql-export/    # The postgresql-export command: options, plan, dry run, atomic write
      modules/postgresql-import/    # The postgresql-import command: options, plan, --clean (no prompt), dry run
      modules/postgresql-tables/
      modules/postgresql-views/     # Finds the views that read a table, which a replace drops and puts back
    query-sql/                      # QuerySqlBinder and the types of a project's attribute map (QuerySqlMap): the one builder of query SQL, on Postgres and DuckDB, naming no project
      modules/query-sql-entity/        # QuerySqlEntityService: the heading a record falls under, and the entities headings stand for
      modules/query-sql-filtering/     # QuerySqlFilteringService: a filter tree as one never-null condition
      modules/query-sql-grouping/      # QuerySqlGroupingService: a sorted page of one grouping facet's headings, counts, metrics and properties
      modules/query-sql-pagination/    # QuerySqlPaginationService: a sorted page of record ids, their total and the query's own columns and properties, by offset or the map's own paging
      modules/query-sql-properties/    # QuerySqlPropertiesService: entities joined to headings or records, to show or order by their properties
      modules/query-sql-selecting/     # QuerySqlSelectingService: the columns, measures and metrics those pages read
      modules/query-sql-sorting/       # QuerySqlSortingService: the term an attribute sorts by, for records and for entities, and a page's sort terms
    render/                         # RenderService: connects, reads, draws, and writes for every drawing command
      modules/render-command/       # RenderCommandService: the run flow every drawing command shares
        modules/render-tree-data/   # The render-tree-data command: draws a @Tree entity
          modules/render-trees/     # Reads a @Tree table in its storage, then filters, sorts, pages, and caps it
        modules/render-directed-acyclic-graph-data/  # The render-directed-acyclic-graph-data command: refuses a @Graph entity
        modules/render-graph-data/  # The render-graph-data command: refuses a @DirectedAcyclicGraph entity
      modules/render-entities/      # @DirectedAcyclicGraph, @Graph (two forms), the endpoint and reverse-relation decorators; globs to entity classes; the @Tree pick
        modules/render-entities-generated/  # The generated edge entity, reverse relations, and decorator metadata records up the class chain
      modules/render-options/       # Options every drawing command shares: connection, filter, sort, paging, caps, outputs
      modules/render-edges/         # Reads an edge table, finds roots and cycles, then pages and caps the edges
      modules/render-nodes/         # Reads the labels of only the drawn nodes and owners, and relabels them through the edge's relations
      modules/render-mermaid/       # Pure renderer: a graph model to Mermaid text, with its limit warnings
    typeorm-migration-sql/          # The typeorm-migration-sql command: check or write each migration's SQL
testing/
  index.ts                          # The @codebase/persistence/testing entry
  command-line-runner.ts            # runCliCommandLine: argv through the real nest-commander runner
  database-testing/                 # startDatabaseTestingModule, the entry's Nest helper, its sample fixtures, and query-sql/: records in Postgres and DuckLake
  fixtures/                         # Entities, migrations, and fixture-persistence.ts (a migrated container for integration tests)
  fixtures/postgresql-erd/          # The postgresql-erd suites' entities (external/ holds the chain of external references)
  natural-key/                      # expectNaturalKeys and its entity fixtures (invalid/ holds the ones it rejects)
  fixtures/graphs/, fixtures/trees/ # @DirectedAcyclicGraph and @Graph edge entities (graphs/generated/ for the generated form), and @Tree entities, for the drawing commands
  scenarios/                        # Entry bootstrap unit tests, postgresql/ (ingest-analytical-data, postgresql-normalization, and the throwaway container's cron, DuckLake, and image suites), and postgresql-export, postgresql-import (clean/ for --clean), and render CLI scenarios
  mocks.ts                          # Vitest mocks
```

## Infrastructure

`infrastructure/helm/postgres` is the shared PostgreSQL chart (CloudNativePG
`Cluster`, `Pooler`, backups), which Argo CD installs from this path and
`deployment:helm-render` renders with every other chart. Its helm-unittest suite
runs in `deployment:helm-test`. Central infrastructure, such as Terraform and
the Argo CD application tree, stays in the root `infrastructure` project.

`infrastructure/docker/docker-compose.yml` is the local Postgres service
(`nx run persistence:postgres:up`, `down`, `recreate`), with its init script
inline. `nx run <project>-db:recreate` runs that script for one project,
replacing its local database and no other; `persistence:postgres:recreate`
deletes every project's data. `infrastructure/terraform/postgres-backups-bucket` and
`postgres-backups-secret` are the Terraform modules the root project's
`modules/linode` and `modules/kubernetes` call for the backups bucket, its key,
and the `postgres-backups` Secret.
The root project's `infrastructure/terraform/modules/database` sets up one
deployed project from its name: its namespace, the `ghcr-pull` Secret on the
namespace's default service account, and the `<project>_username` role's
password, written as the `<project>-postgres` Secret in the platform namespace,
where the chart reads it, and in the project's, where the apps do. It also
writes the read-only `<project>_reader` role's password as the
`<project>-postgres-reader` Secret, in the platform namespace alone. The
Terraform root calls it once per project, so a change reaches every database.
Its nested `modules/image-pull-secret` writes the `ghcr-pull` Secret, there and
for the Postgres cluster itself.

A project's read-only login covers its production and staging databases. It may
read only that project's schema and has no write grant on any table; it gets its
grants when a migrating application of the project (API or CLI) starts
(`runMigrationsLocked`), and it cannot read DuckLake tables. Never give it
`pg_read_all_data` or DuckLake access: DuckDB reads server files as the
database server, so either would expose them.

CI never runs `docker:push`, only a release does, and a failure there stops every
project's release. After changing `infrastructure/docker-compose.yml`, unset
`SSL_CERT_FILE`, as in a release, and pipe `docker compose build --print` into
`docker buildx bake --check -f -` on a `docker-container` builder. It builds
nothing, and refuses with `additional privileges requested` a file outside the
workspace, which a newer Docker Compose than the runner's allows on its own.

## Rules this package holds

- **Never read an unprefixed `POSTGRES_*` variable.** They are the shared
  container's admin login, loaded by Nx into every task.
- **Never let `synchronize` be configured on.** The schema changes only
  through reviewed migrations.
- **Never edit a migration that has run on any shared database.** TypeORM
  records it by name, so production skips the edit, and the missing column fails
  only when a query reads it. Add a new migration that checks for the old shape
  first. Read the cluster's `migrations` table to learn what has run, rather than
  trusting a note that says "unreleased".
- **Test what depends on the pooler through a real PgBouncer.** The test harness
  and local runs connect straight to Postgres, so a setting the pooler drops
  passes every test and fails only in production. Run the version the cluster
  runs, with a pool of one so clients share a server connection, and check
  whether a parameter needs a restart, since a reload ignores some.
- **Pin `search_path` on every function that names a table, a trigger's
  included** (`set search_path to <schema>` in its definition). `sync` and
  `pg_restore` connect without one, so an unqualified body fails there while the
  app works.
- **Write set-based SQL that Postgres can hash.** A small fixture passes with any
  plan; a nested loop over hundreds of thousands of rows never finishes. Delete
  with `not exists`, not `not in (…)`. Join nullable keys as
  `array[a] = array[b]`, which matches nulls, not `is not distinct from`. Read
  `explain` against a full-size local database before a large ingest or sync,
  and assert the plan's join in an integration test.
- **Run `analyze` after a bulk insert that the same command then queries.**
  Until Postgres next analyzes them itself, the statistics describe only the
  earlier rows, so the planner expects about one row for a new key and picks
  nested loops that never finish. Analyze the tables written, inside the same
  transaction. A test proves it only when earlier rows were already analyzed,
  since tables with no statistics plan differently.
- **A command that empties tables an analytical ingest copies takes that ingest's
  lock first**, `pg_advisory_xact_lock(hashtext('<schema>_analytical'))`.
  `TRUNCATE` ignores snapshots, so an ingest already running would copy empty
  tables. If it commits in batches, delete every row of
  `<schema>_analytical.ingest_changes` in each batch but the last, or pg_cron
  copies the half-written tables each minute.
- **Test a migration against populated tables.** An empty database passes a
  `set not null` or a validated check that aborts on real rows. Insert rows in
  the old shape, migrate, then assert what was kept, moved, and deleted.
- **Fill a column added to a DuckLake copy in the same migration**, with an
  `update` of the copy after its `alter table`. Left to the next ingest it is
  null for up to a minute, and the new API reads it at once. A transaction may
  write Postgres tables and the copy together this way.
- **Take the `DataSource` as an argument in a service here**, as
  `AnalyticalIngestService.query` does, rather than injecting it. Only an
  application's root module provides one, so a module that injects it fails
  `codependix-bound`, which starts each module alone.
- **Write DuckLake SQL that Postgres also parses.** pg_duckdb parses a query
  with Postgres before DuckDB runs it, so `x in ($1, $2)` fails; join `x = $1`
  terms with `or` instead.
- **Test a DuckDB query at the shipped `duckdb.max_memory`.** A test that raises
  the cap to pass hides an out-of-memory failure production will hit. Shrink
  the fixture, or change the shipped cap and pod memory together.
- **Size Postgres memory for idle sessions as well as running queries.** Each
  session runs its own DuckDB, which keeps a finished query's memory until its
  limit is lowered, so a pool of sessions can fill the pod with nothing running.
  Free it before the transaction commits, as `queryCapped` does: after that, the
  pooler may hand the session to another client.
- **Add a unique constraint through an index.** `squawk` bans adding one
  directly, so create the unique index first, then adopt it with
  `ADD CONSTRAINT ... UNIQUE USING INDEX ... DEFERRABLE INITIALLY DEFERRED`
  (drop `DEFERRABLE` when the check need not wait for commit).
- **Rename a table with its old name left as a view.** The migration runs while
  the last release still serves, so a bare rename breaks its queries. Create a
  view under each old name in the same migration, and drop the views in a later
  release's migration. A view cannot be refreshed or ingested, so stop any
  command that does either under the old name. `squawk` bans the rename: add a
  `squawk-ignore` with its reason only once the maintainer approves it.
- **Never name a schema in code.** It comes from `<PROJECT>_POSTGRES_SCHEMA`.
- **Run migrations from `PostgresqlModule.forRoot` only when given.** Its
  optional `migrations` apply at start under an advisory lock, as in
  caelundas-db and enumerrans-db; `createDataSource` and
  `startPostgresContainer` take them required. It never synchronizes.
- **Keep Postgres testing helpers with this package.** Export them through
  `@codebase/persistence/testing`; they may use this package's own database
  APIs but must not depend on `@codebase/testing`.
- **Never name a real project in this package's tests.** Use `fixture`, and
  `sample` where a second is needed.
- **Keep the command line connectionless.** `MainModule` holds no
  `PostgresqlModule`, TypeORM, or `ConfigModule`, so it needs no
  `<PROJECT>_POSTGRES_*` variable and opens no connection at startup. Never
  export `MainModule` from `src/index.ts` or `testing/index.ts`.
- **Pass credentials to client tools only through `PG*` environment
  variables,** never argv, and mask every URI and password that reaches a log
  line or an error.
- **Never import GraphQL into the base entities.** Meanderaw and caelundas
  must not depend on it; lexico layers its `@Field` decorators on top.
- **Never let a row's value out of `postgresql-normalization`** but through
  `--examples`, which prints to stdout alone. Its reports are public: they hold
  names and rounded counts.
- **Run every query of `postgresql-normalization` through
  `PostgresqlNormalizationQueryService.run`** once the catalog is read, so that
  a timeout or a lock costs one table and not the run, no table takes more than its
  2 minutes, and no table stays locked
  after its query, where it would hold up a migration.
- **Draw a diagram only through `RenderService`.** It writes the diagram to
  stdout, or to the files named, and the warnings to stderr. Never send the
  diagram through the logger.
- **Give a shared drawing flag its help text once,** in
  `render-options.constants.ts`, so a flag reads the same in every drawing
  command.
- **Check a drawing command's entity kind before connecting.** A `@DirectedAcyclicGraph` command
  refuses a `@Graph` entity, and the reverse, naming the other command.

### Drawing internals

- **Entity columns:** TypeORM records a column under the one class that
  declares it, so `RenderEntitiesService.columnNames` reads each class up the
  inheritance chain in turn.
- **Filters:** `=`, `!=`, and `~=` compare a column's text, so a NULL matches
  only `!=`. `~=` wraps its value in wildcards, with the value's own wildcards
  escaped.
- **Tree caps:** a node past `--truncate-depth` hides all its children, and one past
  `--truncate-breadth` keeps its first children in row order. Each hidden group is
  drawn as one "… K more" truncation node under its parent and warned about.
  Nodes no root reaches, such as a cycle, stay as drawn.
- **Graph trees:** a node entity whose generated `@Graph` edge joins its own rows
  (`@Graph({ edge, nodes: () => Itself })`) is also a `render-tree-data` pick, the way
  a `@Tree` is, for a tree whose nodes may have several parents. `treeTable` reads its
  edge table: a row's `parentId` is its lowest parent id and `otherParentIds` the rest
  (`GraphTreeRow`), so the level-by-level read still finds every row by one parent and
  `buildTreeGraph`, the match walks, paging and the caps follow all of them. A node with
  two parents is one node with two edges in the flowchart, and the file tree lists it once, under
  the first parent that reaches it, marked `(also under X, Y)`.
- **Tree matches:** the ancestor and descendant walks each join a row once, so a
  cycle ends them instead of looping.
- **Mermaid:** `renderGraphMermaid` draws short node ids and escaped labels, each node
  declared once where it first appears, edges chained to every target of a source
  (`n0 --> n1 & n2`), undirected edges as chained trails, one `class` line per style
  (root, truncation, and `shared` for a directed node with several parents), and only the
  `classDef`s used. It never reads a node twice, so 150,000 leaves cannot overflow the stack.
- **File tree:** `--diagram filetree` (`render-tree-data` only; the plan's
  `diagram` defaults to `flowchart`) makes `RenderMermaidService` call
  `renderGraphFileTree`, a plain text tree in a `text` fence (`GraphMermaidRendering.language`),
  not Mermaid. One line per node with `├──` guides; a first walk gives each node its one
  place, so a node with several parents is marked `(also under X, Y)` and a cycle no root
  reaches is listed as roots. It ignores edge labels, weights, markers, and direction, and
  has no limit warnings.
- **Neighborhoods:** with two or more weakly connected groups of nodes (edges
  read as undirected), `renderGraphMermaid` wraps each in `subgraph nb<N>` (with
  `direction` inside, rows of three joined by `~~~`), titled by the label all its edges
  share (then drawn without it), else one to three distinct edge labels joined, else its
  first root's or first node's label. One neighborhood draws unchanged, and the
  `GraphModel` never carries them.
- **Sections:** `RenderService` asks for `sections` only when `--output-markdown` is
  given. `packNeighborhoods` packs neighborhoods in order into groups of at most 40 nodes,
  each a small diagram in `GraphMermaidRendering.sections`; `renderGraphPagesMarkdown`
  writes an index of links and a heading per section when there are two or more (limit
  warnings are then per section). stdout always gets the one whole `diagram`.
- **Checks before connecting:** column names and the `@Tree` pick are read from
  decorators first, so a bad flag or pick never reaches the database.
- **Two forms of one decorator:** `@Graph()` and `@DirectedAcyclicGraph()` mark
  either a hand-written edge entity (with `@GraphSource` and `@GraphTarget`), or,
  with `edge` and `nodes` options, the graph entity, which generates the edge
  entity. `generateEdgeEntity` registers a nameless class, its table, key
  columns, cascading relations and indexes with TypeORM's metadata storage when
  the decorator runs; the class is reachable only through
  `generatedEdgeOf` and `withGeneratedEdges`; `postgresDataSourceOptions` applies
  them to its `entities` (`generatedEntitiesOf`), so a project lists only the
  graph entity. A graph entity is a pick candidate, but the
  command reads the generated class, so `--filter` and `--sort` name its columns.
  The generated edge has no owner column, since not every graph has
  subgraphs, only the source and target columns, which default to `sourceNode`
  and `targetNode` (`source_node`, `target_node`); the `sourceColumn` and
  `targetColumn` options rename them. A graph with subgraphs writes its edge
  entity by hand, with an owner column and relations of its own.
- **Labels:** `RenderCommandService` calls `RenderNodesService.relabel` after
  `RenderEdgesService` has paged and capped the edges, so node labels and neighborhood titles are read for
  only the nodes drawn. `relabel` reads the entities the edge's relations join:
  the source column's labels each node, and the `@GraphLabel` column's titles
  each neighborhood.
- **Reverse relations** register by the generated entity's name, since its class
  does not exist when a node entity is defined, so a data source that builds the
  node entity must also build the declaring entity.

`postgresql-import --clean` never prompts and has no `--yes`; the preview is
`postgresql-import --dry-run`, which names what `--clean` would drop or truncate. Run it
first.

`postgresql-sync` never prompts either: `--dry-run` is the preview, and `merge`, the
default mode, deletes nothing. It names its source and target, with no default for
either, so a run always says which database it writes to. It needs `kubectl` pointed
at the cluster, and opens the forward only after every option is validated. `--direct`, for a Job inside the cluster, opens none and reads both ends with the project's own role. Never
read a Secret value into a log line or an error. `merge` matches rows on the unique index `<table>_natural_key`, else the primary key, and a matched row keeps the target's id; a one-column foreign key to a one-column primary key is translated through a temporary source-id to target-id map before its row is matched. A parent outside `--table` is only read in the target by natural key, and an unresolvable one is a `PostgresMergeError`; a nullable self-reference, or the nullable key outside the natural key that closes a cycle between selected tables, is deferred, written after every table is merged (a cycle of NOT NULL or in-key keys is refused), while a NOT NULL or in-key one needs its parent on an earlier page (same page or later is refused); a composite foreign key to a parent with an id map is refused, else copied. Sequences are not transactional, so only a real merge, never a dry run, advances them, table by table before the commit, so a later failure leaves earlier counters advanced (harmless). `--filter` limits are `PostgresqlMergeLimitsService`'s: a condition per table, then for each chain of keys up to a filtered table a semi-join (all keys NOT NULL) or an anti-join (keeps null keys); never put `or` around such a subquery, which makes Postgres run it per row. Every new read of a source table must apply `PostgresMergeTable.limit`, and a filtered source keeps `queryMode: "extended"` and a read-only transaction. The forward stops on `SIGINT` and `SIGTERM` too, since `finally` does not run when a signal ends the process.

The `start` configurations run the command line with the working directory at
`projects/common/persistence`, so the drawing commands' `--entities` globs and
output paths resolve from there. Both commands need the PostgreSQL 18 client tools; see
the README's [Moving data between databases](README.md#moving-data-between-databases).

`typeorm-migration-sql` extracts the SQL of each TypeORM migration into the
`-up.sql` and `-down.sql` files beside it. Its `check` mode (the default) reports
drift, comparing normalized SQL because the committed files are lint-fixed and
formatted, and `write` rewrites the files. It imports nothing from `integration`, so it adds no
edge to the CI plumbing. Normalizing does not undo sqlfluff's reordering of a join
condition, so write a migration's joins with the earlier table first
(`on earlier.id = later.earlier_id`), or `check` reports drift once the SQL is formatted.

A project with a `migration` target and no migration files fails this sweep, so scaffold a database project without the `migration` target and add it, with `squawk` and `sqlfluff`, in the commit that adds its first migration.
