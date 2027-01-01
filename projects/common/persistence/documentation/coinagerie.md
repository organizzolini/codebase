<!-- coinagerie:start -->

## 🪙 Coinagerie

The words this project uses, regenerated with this project's `coinagerie-measure:write` Nx target.

- **acyclic**: The mark of a directed acyclic graph, an edge entity marked `@DirectedAcyclicGraph()`, whose edges run from source to target and form no cycle.
- **admin**: The Testcontainers login on the `postgres` database, given as `admin` by `startPostgresContainer`, the only role that may schedule a pg_cron job for another role.
- **also**:
- **analytical**: The DuckDB and DuckLake extension set, pg_duckdb and pg_ducklake, built into `persistence-postgres:local` and switched on per database; `analytical.conf` in the chart's files folder holds its server settings, and the `analytical` option of `startPostgresContainer` in `postgres-container.utilities.ts` gives a test database it.
- **binder**: A `QuerySqlBinder` in `query-sql.entities.ts`: what binds one query SQL statement's values as placeholders and names its common table expressions.
- **cainfo**: The certificate-authority file apt or git trusts, apt's `Acquire::https::CaInfo` and git's `GIT_SSL_CAINFO`, set by `infrastructure/docker/trust-ca-bundle.sh` only while a build step has the `ca-bundle` secret.
- **cardinality**: The relation category that distinguishes one-to-one, one-to-many, many-to-one, and many-to-many links in the ERD model.
- **cert**: Certificate, as in `SSL_CERT_FILE`: the file of certificate authorities a build trusts behind a gateway that re-signs TLS.
- **cloth**: A link value of the query SQL fixture that no record holds, in `query-sql.fixtures.ts`.
- **clover**:
- **collation**: The `collate "C"` clause `compileFacet` puts on a text column's heading order, so Postgres sorts by bytes as DuckDB does.
- **collide**: A new source row, matched on the match key, taking a primary key another target row already holds; `PostgresqlMergeRowsService` refuses it with `primaryKeyCollisionMessage`.
- **creatable**: The entity base layer that adds create-time columns, sitting second in the identifiable, creatable, updatable, deletable chain.
- **db**: A stray fragment for database; this package's code and docs use the full word, so the headword carries no local role.
- **degree**:
- **deletable**: The entity base layer that adds soft-delete support, last in the identifiable, creatable, updatable, deletable chain.
- **department**: A fixture entity with a customized table name and nullable text column, defined by `ErdDepartment` in `department.entities.ts`.
- **describable**:
- **determinant**: The columns whose value settles the value of others, named `determinant` on a `PostgresNormalizationCandidate`.
- **district**:
- **duck**:
- **duckdb**:
- **ducklake**:
- **emotable**:
- **employee**: A fixture entity with an inherited identifier and a many-to-one department relation, defined by `ErdEmployee` in `employee.entities.ts`.
- **entrypoint**: The Postgres image's startup script, which runs `/docker-entrypoint-initdb.d` on an empty volume; `databases.sh` there creates the project databases, and `recreate-database.sh` runs it again for one.
- **errand**: A root in the render tests' sample tree, the fixture label `--page` tests draw alone.
- **estimate**: The planner's row count of a table, as `estimatedRows`, read by `PostgresqlNormalizationCatalogService`; zero before the first analyze.
- **excess**: The dependent values beyond the first within each group of a determinant, summed as `excess` on a `PostgresNormalizationMeasure`; 0 when the dependency holds exactly.
- **filetree**:
- **forest**: The rows of a tree table taken together, whose roots `--limit` and `--page` count and page.
- **gamma**: A placeholder project name in the extractor's unit test fixtures, with no meaning beyond the test.
- **gap**:
- **grade**: How sure a normalization finding is, from `declared` to `suspected`, as `PostgresNormalizationGrade`; also the property of the query SQL fixture's entities that is stored as a linked number, 0 where none is linked, in `query-sql.fixtures.ts`.
- **guid**: Zod's name for text shaped as a UUID of any version, which `QUERY_SQL_VALUE_SCHEMAS` accepts for a `uuid` value.
- **hardness**: The attribute of the query SQL fixture that is stored as a linked number, 0 where none is linked, in `query-sql.fixtures.ts`.
- **heavy**: A `heft` flag of the query SQL fixture's entities, for a weight of 6 or more, in `query-sql.fixtures.ts`.
- **heft**: The property of the query SQL fixture's entities that is stored as flags, `light` or `heavy`, in `query-sql.fixtures.ts`.
- **identifiable**: The entity base layer that adds a primary id, first in the identifiable, creatable, updatable, deletable chain.
- **imply**: Said of a candidate that a finding with fewer determining columns already covers, which `isListsImplied` leaves out.
- **incomparable**: A column whose type Postgres cannot sort, such as `json` or `point`, so `listIncomparable` finds it and no test reads it.
- **ingest**: Copying a schema's tables into their DuckLake analytical twins, by the procedure `AnalyticalIngestService.install` creates and schedules with pg_cron; `ingest-analytical-data` runs it on demand.
- **initdb**:
- **isready**:
- **jobid**: The id pg_cron gives a scheduled job, in `cron.job` and `cron.job_run_details`, which the DuckLake tests poll and then unschedule.
- **jobname**: The name a pg_cron job is scheduled under, unique per role, which the scheduling test reads back from `cron.job`.
- **keyless**:
- **kid**:
- **kin**: The property of the query SQL fixture's entities that is stored as links, `near` or `far`, in `query-sql.fixtures.ts`.
- **lake**: The DuckLake fixture table in the test schema, as in `lake_a`, which copies from the plain Postgres table of the same letter.
- **large**: The fixture table of 120,000 rows in the normalization dependencies test, big enough to be read through a small sample first.
- **launcher**: pg_cron's background process that starts, watches and cancels job runs; `pauseCronJob` allows for its lag.
- **letter**:
- **maintain**: Kept in step by Postgres or TypeORM, as `maintained` says of a generated column or closure table.
- **maintenance**: DuckLake's background upkeep, which flushes, compacts and expires a table's files; off in test containers.
- **material**: The link attribute of the query SQL fixture, whose values such as `wood` stand for entities, in `query-sql.fixtures.ts`.
- **mem**: A stray fragment for memory; the one place it appears is the Compose service's `mem_limit` key, and the docs use the full word, so the headword carries no local role.
- **migrator**:
- **mislabelled**:
- **nameable**:
- **neighborhood**: One weakly connected group of nodes in a drawn graph, each tree of a forest or connected group, which gets its own Mermaid subgraph when the diagram has two or more.
- **nullability**: Whether a database column accepts SQL `NULL`; the
  `postgresqlErdColumnSchema` flag is rendered by `renderColumn` in
  `postgresql-erd.utilities.ts`.
- **oak**: A link value of the query SQL fixture that implies `wood`, in `query-sql.fixtures.ts`.
- **pause**: Deactivating a pg_cron job, which cancels its current run, before a test runs the job's command; `pauseCronJob` does it.
- **pgsslmode**: The variable naming whether a Postgres client tool connects over TLS; `disable` through the forward, whose tunnel `kubectl` already encrypts. Set by `postgresProcessEnvironment` in `postgresql-credentials.service.ts`.
- **possible**: The mark of a copied column that may keep an earlier value on purpose, `possibleSnapshot` on a `PostgresNormalizationFinding`.
- **predicate**: A `--filter` once its column is resolved, the comparison of one column with one value that becomes one WHERE term.
- **provenance**:
- **psql**:
- **purity**: The chance that two rows alike in a determinant agree in the dependent, pdep(X→Y), from which `PostgresqlNormalizationDependenciesService` scores a near dependency.
- **qualifier**: The schema a `schema.table` name carries before its dot, which `--table` checks against `--schema`.
- **quit**: The psql command that stops a sourced extension script, so `cron_scheduler--1.0.sql` loads only through `CREATE EXTENSION`.
- **race**: The throwaway project the migration concurrency test names, whose two instances start together on a fresh database.
- **reaper**: The helper container testcontainers starts to remove a run's containers afterwards, pulled from `REAPER_CONTAINER_IMAGE`.
- **recycle**: Restarting a session's DuckDB with `ducklake.recycle_ddb()`, which reloads the DuckLake catalogue that a rollback wiped.
- **redeclared**: A subclass property that repeats a base class's endpoint name, which counts once rather than as a second endpoint.
- **redeclaring**: A subclass property that gives a base class's endpoint a new name, which leaves two endpoints for one role.
- **relabelled**:
- **repair**: Rolling back a failed analytical query and recycling its session, so the pooled connection answers again.
- **routine**:
- **scheduler**: The `cron_scheduler` role and the extension that creates it, whose members may schedule pg_cron jobs as themselves; every project's role joins it.
- **serial**: A PostgreSQL integer type that supplies sequential values, mapped
  to Mermaid `int` by `POSTGRESQL_ERD_TYPE_MAP` in
  `postgresql-erd.constants.ts`.
- **shelf**:
- **shm**: `/dev/shm`, a build step's own memory, where `trust-ca-bundle.sh` writes apt's setting so no image layer keeps it.
- **sixteen**:
- **sluggable**:
- **slugger**:
- **smallint**: A PostgreSQL two-byte integer type, mapped to Mermaid `int` by
  `POSTGRESQL_ERD_TYPE_MAP` in `postgresql-erd.constants.ts`.
- **spill**:
- **ssl**: TLS under its older name, in variables such as `SSL_CERT_FILE` and `GIT_SSL_CAINFO` that name the certificates to trust.
- **station**:
- **subclass**: A concrete entity extending an abstract base in the `expectNaturalKeys` fixtures, whose natural key may cover columns the base declares.
- **subgraph**: Part of a graph as its nodes and edges, such as a path or a connected component (`GraphSubgraph`); in a drawn diagram, the Mermaid block that groups one neighborhood's nodes and edges under a title, written `subgraph nb0["Title"]` and closed by `end`.
- **subscriber**:
- **superuser**:
- **symbolizable**:
- **tangle**:
- **texted**:
- **translatable**: A foreign key `PostgresqlMergeLinksService` can rewrite from source ids to target ids: one column to a known one-column primary key, which gets an id map.
- **twin**:
- **under**:
- **undirected**: A graph marked `@Graph({ directed: false })`, whose edges have no direction.
- **uninstall**:
- **unmarked**:
- **unnamed**: An entity with no `@Entity` name in the `expectNaturalKeys` fixtures, so TypeORM's naming strategy names its table and its `_natural_key` constraint.
- **unplaced**: A row that a sort rank does not name, which keeps its place after every ranked row.
- **unquoted**: A schema name written bare in SQL, which only names matching `PROJECT_NAME_PATTERN` can be; `postgresSearchPathOption` and `postgresSetLocalSearchPath` refuse any other.
- **unreached**: A row no root's walk reaches, such as one in a cycle, which the batched loader reads by id.
- **untested**: A candidate Postgres could not test, for a timeout or an incomparable type, raised as `PostgresNormalizationUntestedError` and listed as skipped.
- **untold**: The property of the query SQL fixture's entities that has no sort key, so sorting by it is refused, in `query-sql.fixtures.ts`.
- **updatable**: The entity base layer that adds update tracking columns, third in the identifiable, creatable, updatable, deletable chain.
- **verb**: The verb in a log message that the export log convention test expects after the subject emoji, such as exists.
- **vertex**: A node in the cycle search of a directed acyclic graph's edges, which holds its visit order and the nodes its edges reach.
- **via**: The node a cap walk first reached another node from, kept as `GraphEdgesWalk.via` in `render-edges.types.ts` and set by `walkEdges` in `render-edges-limits.utilities.ts`; roots have none. Everyday "via" means "by way of"; here it is the discovery parent, which an undirected walk uses so a node is not drawn back to where it came from.
- **wood**: A link value of the query SQL fixture, held by its own tag or by `oak`'s, in `query-sql.fixtures.ts`.
- **worth**: Said of a dependency with enough repetition and few enough contradictions to score, as `isWorthScoring` decides.
- **writer**: The session that opens a transaction, writes the DuckLake tables, and commits, while a reader session checks what it can see.

<!-- coinagerie:end -->
