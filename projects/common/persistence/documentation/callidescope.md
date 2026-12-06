<!-- callidescope:start -->

## 🔬 Callidescope

Call stacks traced through `projects/common/persistence`, deepest first. Each frame shows what it takes, what it returns, and what its documentation says.

| Measure | Value |
| --- | --- |
| Callables | 793 |
| Files | 135 |
| Calls traced | 929 |
| Call stacks | 28 |
| Deepest stack | 7 |
| Stacks through recursion | 0 |
| Unfollowable calls | 62 |

### Limits

What this project is judged against, as declared in its own `callidescope.config.ts`.

| Limit | Value |
| --- | --- |
| `maximumCallableDepth` | 7 |
| `maximumCallableBreadth` | 7 |

### Call stacks (depth)

**1. `PostgresqlErdCommand.run`** — depth ≥ 7 · decorated-method

```text
🚀 PostgresqlErdCommand.run(…): Promise<void> [projects/common/persistence/src/modules/postgresql-erd/postgresql-erd.command.ts:140]
   ↳ Generates selected outputs, or checks them without writing.
  └─> readPostgresqlErdModel(fileGlobs: string[]): Promise<PostgresqlErdModel> [projects/common/persistence/src/modules/postgresql-erd/postgresql-erd.utilities.ts:43]
     ↳ Imports matched files and returns validated entity metadata, adding external relation targets as name-only entities.
    └─> map(…)(…): { columns: { name: string; nullable: boolean; primaryKey: boolean; type: string; }[]; name: string; relations: { cardinality: "one-to-one" | "one-to-many" | "many-to-one" | "many-to-many"; name: string; target: string; }[]; tableName: string; kind?: "view" | ... 3 more ... | undefined; } [projects/common/persistence/src/modules/postgresql-erd/postgresql-erd.utilities.ts:61]
      └─> getEntityModel(…): { columns: { name: string; nullable: boolean; primaryKey: boolean; type: string; }[]; name: string; relations: { cardinality: "one-to-one" | "one-to-many" | "many-to-one" | "many-to-many"; name: string; target: string; }[]; tableName: string; kind?: "view" | ... 3 more ... | undefined; } [projects/common/persistence/src/modules/postgresql-erd/postgresql-erd.utilities.ts:277]
         ↳ Builds one entity record from TypeORM's decorator metadata.
        └─> getEntityColumns(…): { name: string; nullable: boolean; primaryKey: boolean; type: string; }[] [projects/common/persistence/src/modules/postgresql-erd/postgresql-erd.utilities.ts:237]
           ↳ Reads column options or emitted property types across an entity's bases.
          └─> map(…)(…): { name: string; nullable: boolean; primaryKey: boolean; type: string; } [projects/common/persistence/src/modules/postgresql-erd/postgresql-erd.utilities.ts:247]
            └─> isEntityClass(value: unknown): value is PostgresqlErdEntityClass [projects/common/persistence/src/modules/postgresql-erd/postgresql-erd.utilities.ts:386]
               ↳ Narrows decorator targets to class constructors.
```

**2. `PostgresqlImportCommand.run`** — depth ≥ 7 · decorated-method

```text
🚀 PostgresqlImportCommand.run(…): Promise<void> [projects/common/persistence/src/modules/postgresql-import/postgresql-import.command.ts:336]
   ↳ Checks the dump, applies any `--clean`, then restores the tables in one transaction. `--dry-run` stops before any…
  └─> PostgresqlImportCommand.truncate(…): Promise<boolean> [projects/common/persistence/src/modules/postgresql-import/postgresql-import.command.ts:225]
     ↳ Empties the plan's tables before a `--clean --data` restore, unless `--ddl` drops and recreates them.
    └─> PostgresqlUtilitiesService.truncate({ connection, tables, }: PostgresTruncateOptions): Promise<void> [projects/common/persistence/src/modules/postgresql-utilities/postgresql-utilities.service.ts:265]
       ↳ Empties tables through the `pg` driver, since `pg_restore` cannot do data-only restores. Commits on its own.
      └─> truncatePostgresTables(query: PostgresQuery, tables: readonly string[]): Promise<void> [projects/common/persistence/src/modules/postgresql-utilities/postgresql-truncate.utilities.ts:28]
         ↳ Empties exactly `tables` in one `TRUNCATE` without `CASCADE`, which fails if an outside table references them.
        └─> map(…)(table: string): string [projects/common/persistence/src/modules/postgresql-utilities/postgresql-truncate.utilities.ts:32]
          └─> quotePostgresTable(table: string): string [projects/common/persistence/src/modules/postgresql-utilities/postgresql-truncate.utilities.ts:16]
             ↳ Quotes a schema-qualified `table` as `"schema"."table"`, doubling any quote inside either part.
            └─> map(…)(part: string): string [projects/common/persistence/src/modules/postgresql-utilities/postgresql-truncate.utilities.ts:19]
```

**3. `PostgresqlSyncCommand.run`** — depth ≥ 7 · decorated-method

```text
🚀 PostgresqlSyncCommand.run(…): Promise<void> [projects/common/persistence/src/modules/postgresql-sync/postgresql-sync.command.ts:148]
   ↳ Syncs the project's tables from the source to the target.
  └─> PostgresqlTransferService.run(plan: PostgresqlTransferPlan): Promise<void> [projects/common/persistence/src/modules/postgresql-sync/modules/postgresql-transfer/postgresql-transfer.service.ts:193]
     ↳ Syncs the plan's tables from source to target, closing the forward however it ends.
    └─> PostgresqlTransferService.connect(plan: PostgresqlTransferPlan): Promise<PostgresqlTransferSession> [projects/common/persistence/src/modules/postgresql-sync/modules/postgresql-transfer/postgresql-transfer.service.ts:85]
       ↳ Opens the forward, then reads the source and target as the plan names them.
      └─> PostgresqlPortForwardService.open({ project, }: PostgresqlPortForwardOptions): Promise<PostgresqlPortForward> [projects/common/persistence/src/modules/postgresql-sync/modules/postgresql-port-forward/postgresql-port-forward.service.ts:209]
         ↳ Opens a forward to the cluster's Postgres, which the caller closes; it also stops at process exit.
        └─> PostgresqlPortForwardService.readRole(project: string): Promise<Pick<PostgresUriConnection, "password" | "username">> [projects/common/persistence/src/modules/postgresql-sync/modules/postgresql-port-forward/postgresql-port-forward.service.ts:92]
           ↳ The role in the `<project>-postgres` Secret.
          └─> PostgresqlPortForwardService.anonymous(…): void [projects/common/persistence/src/modules/postgresql-sync/modules/postgresql-port-forward/postgresql-port-forward.service.ts:100]
            └─> PostgresqlPortForwardService.execFile(…)(failure: ExecException | null, output: string, errorOutput: string): void [projects/common/persistence/src/modules/postgresql-sync/modules/postgresql-port-forward/postgresql-port-forward.service.ts:112]
```

<details>
<summary>25 more call stacks</summary>

**4. `TypeormMigrationSqlCommand.run`** — depth 7 · decorated-method

```text
🚀 TypeormMigrationSqlCommand.run(…): Promise<void> [projects/common/persistence/src/modules/typeorm-migration-sql/typeorm-migration-sql.command.ts:108]
   ↳ Runs the typeorm-migration-sql sync command in check or write mode.
  └─> TypeormMigrationSqlCommand.synchronize(…): Promise<boolean> [projects/common/persistence/src/modules/typeorm-migration-sql/typeorm-migration-sql.command.ts:120]
     ↳ Checks or writes extracted migration SQL and reports success without exiting.
    └─> TypeormMigrationSqlExtractorService.synchronize(…): Promise<boolean> [projects/common/persistence/src/modules/typeorm-migration-sql/typeorm-migration-sql-extractor.service.ts:389]
       ↳ Synchronizes extracted SQL in check or write mode.
      └─> TypeormMigrationSqlExtractorService.targets(…): Promise<TypeormMigrationProjectTarget[]> [projects/common/persistence/src/modules/typeorm-migration-sql/typeorm-migration-sql-extractor.service.ts:444]
         ↳ Every configured migration target in the workspace or one explicit target.
        └─> TypeormMigrationSqlExtractorService.projectJsonPaths(): Promise<string[]> [projects/common/persistence/src/modules/typeorm-migration-sql/typeorm-migration-sql-extractor.service.ts:161]
           ↳ Every project.json one or two levels under the workspace projects/ directory.
          └─> TypeormMigrationSqlExtractorService.childDirectories(directoryPath: string): Promise<string[]> [projects/common/persistence/src/modules/typeorm-migration-sql/typeorm-migration-sql-extractor.service.ts:55]
             ↳ Full paths of the directories directly inside one directory.
            └─> TypeormMigrationSqlExtractorService.map(…)(entry: Dirent<string>): string [projects/common/persistence/src/modules/typeorm-migration-sql/typeorm-migration-sql-extractor.service.ts:59]
```

**5. `PostgresqlErdService.readModel`** — depth ≥ 7 · orphan-root

```text
🚀 PostgresqlErdService.readModel(fileGlobs: string[]): Promise<PostgresqlErdModel> [projects/common/persistence/src/modules/postgresql-erd/postgresql-erd.service.ts:23]
   ↳ Reads TypeORM entity metadata from each matching file.
  └─> readPostgresqlErdModel(fileGlobs: string[]): Promise<PostgresqlErdModel> [projects/common/persistence/src/modules/postgresql-erd/postgresql-erd.utilities.ts:43]
     ↳ Imports matched files and returns validated entity metadata, adding external relation targets as name-only entities.
    └─> map(…)(…): { columns: { name: string; nullable: boolean; primaryKey: boolean; type: string; }[]; name: string; relations: { cardinality: "one-to-one" | "one-to-many" | "many-to-one" | "many-to-many"; name: string; target: string; }[]; tableName: string; kind?: "view" | ... 3 more ... | undefined; } [projects/common/persistence/src/modules/postgresql-erd/postgresql-erd.utilities.ts:61]
      └─> getEntityModel(…): { columns: { name: string; nullable: boolean; primaryKey: boolean; type: string; }[]; name: string; relations: { cardinality: "one-to-one" | "one-to-many" | "many-to-one" | "many-to-many"; name: string; target: string; }[]; tableName: string; kind?: "view" | ... 3 more ... | undefined; } [projects/common/persistence/src/modules/postgresql-erd/postgresql-erd.utilities.ts:277]
         ↳ Builds one entity record from TypeORM's decorator metadata.
        └─> getEntityColumns(…): { name: string; nullable: boolean; primaryKey: boolean; type: string; }[] [projects/common/persistence/src/modules/postgresql-erd/postgresql-erd.utilities.ts:237]
           ↳ Reads column options or emitted property types across an entity's bases.
          └─> map(…)(…): { name: string; nullable: boolean; primaryKey: boolean; type: string; } [projects/common/persistence/src/modules/postgresql-erd/postgresql-erd.utilities.ts:247]
            └─> isEntityClass(value: unknown): value is PostgresqlErdEntityClass [projects/common/persistence/src/modules/postgresql-erd/postgresql-erd.utilities.ts:386]
               ↳ Narrows decorator targets to class constructors.
```

**6. `RenderCommand.run`** — depth ≥ 7 · orphan-root

```text
🚀 RenderCommand.run(_passedParameters: string[], options: GraphCommandOptions): Promise<void> [projects/common/persistence/src/modules/render/modules/render-command/render-command.command.ts:137]
   ↳ Validates the options, then draws the picked entity. `--dry-run` stops after the entity files resolve, before any…
  └─> RenderEntitiesService.prepareTree(plan: GraphPlan): Promise<GraphTreeTarget> [projects/common/persistence/src/modules/render/modules/render-entities/render-entities.service.ts:151]
     ↳ Imports the entities, picks the `@Tree` entity to draw, and checks its columns, before any connection opens.
    └─> RenderEntitiesService.load(globs: readonly string[]): Promise<GraphEntity[]> [projects/common/persistence/src/modules/render/modules/render-entities/render-entities.service.ts:84]
       ↳ Imports the files the globs name and returns the entity classes they define.
      └─> importEntityClasses(files: readonly string[]): Promise<GraphEntity[]> [projects/common/persistence/src/modules/render/modules/render-entities/render-entities.utilities.ts:180]
         ↳ The entity classes `files` define, imported through the module loader, whose swc hook compiles TypeScript.
        └─> filter(…)(value: unknown): value is GraphEntity [projects/common/persistence/src/modules/render/modules/render-entities/render-entities.utilities.ts:188]
          └─> isEntityClass(value: unknown): value is GraphEntity [projects/common/persistence/src/modules/render/modules/render-entities/render-entities.utilities.ts:314]
             ↳ Whether `value` is a class carrying `@Entity`, which TypeORM registers.
            └─> some(…)(table: TableMetadataArgs): boolean [projects/common/persistence/src/modules/render/modules/render-entities/render-entities.utilities.ts:316]
```

**7. `RenderCommand.read`** — depth ≥ 7 · orphan-root

```text
🚀 RenderCommand.read(paging: GraphPaging | undefined): Promise<GraphModel> [projects/common/persistence/src/modules/render/modules/render-command/render-command.command.ts:159]
  └─> RenderEdgesService.load(…): Promise<GraphModel> [projects/common/persistence/src/modules/render/modules/render-edges/render-edges.service.ts:37]
     ↳ Reads a `@DirectedAcyclicGraph` entity's edges as a graph, filtered, sorted, paged, then capped.
    └─> loadEdgesGraph(…): Promise<GraphModel> [projects/common/persistence/src/modules/render/modules/render-edges/render-edges-readers.utilities.ts:75]
       ↳ Reads the edges `view` keeps, batch by batch, as a graph. NULL endpoints are warned about and not drawn.
      └─> buildEdgeGraph(…): GraphModel [projects/common/persistence/src/modules/render/modules/render-edges/render-edges.utilities.ts:18]
         ↳ Builds nodes in first-seen order; a directed graph's roots are unpointed-at nodes, a `@Graph` then roots unreached…
        └─> distinctLinks(rows: readonly GraphEdgesEdge[]): GraphEdgesEdge[] [projects/common/persistence/src/modules/render/modules/render-edges/render-edges.utilities.ts:109]
           ↳ An undirected link's first row in sort order; a row naming the same link from its other end is dropped.
          └─> filter(…)({ source, target }: GraphEdgesEdge): boolean [projects/common/persistence/src/modules/render/modules/render-edges/render-edges.utilities.ts:111]
            └─> edgeKey(directed: boolean, source: string, target: string): string [projects/common/persistence/src/modules/render/modules/render-edges/render-edges.utilities.ts:49]
               ↳ A key naming an edge: undirected, it is the same from either end.
```

**8. `isPostgresqlErdMarkdownCurrent`** — depth ≥ 6 · orphan-root

```text
🚀 isPostgresqlErdMarkdownCurrent(content: string, model: PostgresqlErdModel): boolean [projects/common/persistence/src/modules/postgresql-erd/postgresql-erd.utilities.ts:32]
   ↳ Returns whether the current markdown exactly matches the generated block.
  └─> splicePostgresqlErdMarkdown(content: string | undefined, model: PostgresqlErdModel): string [projects/common/persistence/src/modules/postgresql-erd/postgresql-erd.utilities.ts:125]
     ↳ Splices a fenced Mermaid diagram into its marker block, or appends the block when the markdown has no anchors.
    └─> renderPostgresqlErdSections(…): string[] [projects/common/persistence/src/modules/postgresql-erd/postgresql-erd-sections.utilities.ts:15]
       ↳ One fenced diagram, or an index and a diagram per group of related tables.
      └─> groupPostgresqlErdTables(model: PostgresqlErdModel): PostgresqlErdGroup[] [projects/common/persistence/src/modules/postgresql-erd/postgresql-erd-sections.utilities.ts:74]
         ↳ Splits the tables into groups joined by relations, in model order, with the tables that have no relation gathered in…
        └─> connectTables(…): { degree: Map<string, number>; groupOf: (table: string) => string; } [projects/common/persistence/src/modules/postgresql-erd/postgresql-erd-sections.utilities.ts:40]
           ↳ Joins the tables each relation connects: the table that represents a table's group, and how many relations touch each…
          └─> tableOf(entity: PostgresqlErdModel["entities"][number]): string [projects/common/persistence/src/modules/postgresql-erd/postgresql-erd-sections.utilities.ts:135]
             ↳ The name an entity's relations are drawn against: its table name, else its name.
```

**9. `createDataSource`** — depth 6 · orphan-root

```text
🚀 createDataSource(…): DataSource [projects/common/persistence/src/modules/postgresql/postgresql.utilities.ts:61]
   ↳ The `DataSource` a project's TypeORM command-line entry exports, built from the same options as…
  └─> withGeneratedEntities(…): NonNullable<MixedList<string | Function | EntitySchema<any>> | undefined> [projects/common/persistence/src/modules/postgresql/postgresql.utilities.ts:287]
     ↳ `entities` plus the edge, node, and graph entities that each `@Graph` or `@DirectedAcyclicGraph` among them generates,…
    └─> generatedEntitiesOf(entities: readonly unknown[]): GraphEntity[] [projects/common/persistence/src/modules/render/modules/render-entities/render-entities-generated.utilities.ts:55]
       ↳ The edge, node, and graph entities of each generated edge whose graph is among `entities`, other than those `entities`…
      └─> withGeneratedEdges(entities: readonly GraphEntity[]): GraphEntity[] [projects/common/persistence/src/modules/render/modules/render-entities/render-entities-generated.utilities.ts:126]
         ↳ `entities` plus the edge, node, and graph entities of each generated edge in them, once each.
        └─> generatedEdgeOf(entity: GraphEntity): GraphGeneratedEdge | undefined [projects/common/persistence/src/modules/render/modules/render-entities/render-entities-generated.utilities.ts:41]
           ↳ The edge entity `entity`, or a class it extends, generated, or is one.
          └─> classChain(entity: GraphEntity): object[] [projects/common/persistence/src/modules/render/modules/render-entities/render-entities-records.utilities.ts:17]
             ↳ `entity` and each class it extends, nearest first, up to the first class with no base.
```

**10. `PostgresqlService.createTypeOrmOptions`** — depth 6 · orphan-root

```text
🚀 PostgresqlService.createTypeOrmOptions(): TypeOrmModuleOptions [projects/common/persistence/src/modules/postgresql/postgresql.service.ts:78]
   ↳ TypeORM's options for the project's connection, with the migrations it was given, if any.
  └─> withGeneratedEntities(…): NonNullable<MixedList<string | Function | EntitySchema<any>> | undefined> [projects/common/persistence/src/modules/postgresql/postgresql.utilities.ts:287]
     ↳ `entities` plus the edge, node, and graph entities that each `@Graph` or `@DirectedAcyclicGraph` among them generates,…
    └─> generatedEntitiesOf(entities: readonly unknown[]): GraphEntity[] [projects/common/persistence/src/modules/render/modules/render-entities/render-entities-generated.utilities.ts:55]
       ↳ The edge, node, and graph entities of each generated edge whose graph is among `entities`, other than those `entities`…
      └─> withGeneratedEdges(entities: readonly GraphEntity[]): GraphEntity[] [projects/common/persistence/src/modules/render/modules/render-entities/render-entities-generated.utilities.ts:126]
         ↳ `entities` plus the edge, node, and graph entities of each generated edge in them, once each.
        └─> generatedEdgeOf(entity: GraphEntity): GraphGeneratedEdge | undefined [projects/common/persistence/src/modules/render/modules/render-entities/render-entities-generated.utilities.ts:41]
           ↳ The edge entity `entity`, or a class it extends, generated, or is one.
          └─> classChain(entity: GraphEntity): object[] [projects/common/persistence/src/modules/render/modules/render-entities/render-entities-records.utilities.ts:17]
             ↳ `entity` and each class it extends, nearest first, up to the first class with no base.
```

**11. `anonymous`** — depth ≥ 6 · orphan-root

```text
🚀 anonymous(target: object): void [projects/common/persistence/src/modules/render/modules/render-entities/render-entities.utilities.ts:293]
  └─> generateEdgeEntity(…): GraphGeneratedEdge [projects/common/persistence/src/modules/render/modules/render-entities/render-entities-generated.utilities.ts:89]
     ↳ Generates the edge entity, as `@Tree` does its closure table, and registers it with TypeORM.
    └─> planEdge(…): GraphGeneratedPlan [projects/common/persistence/src/modules/render/modules/render-entities/render-entities-generated.utilities.ts:322]
       ↳ Checks the entities can be joined, then names the edge's columns and table.
      └─> assertOwnEndpointsUnmarked(graph: GraphEntity, edge: string): void [projects/common/persistence/src/modules/render/modules/render-entities/render-entities-generated.utilities.ts:173]
         ↳ Passes unless `graph` marks endpoints of its own, which a generated edge replaces.
        └─> edgePropertiesOf(entity: GraphEntity, role: GraphEdgeRole): string[] [projects/common/persistence/src/modules/render/modules/render-entities/render-entities-records.utilities.ts:45]
           ↳ The property names marked under `role` up the class chain, nearest class first and without repeats, so a redeclared…
          └─> classChain(entity: GraphEntity): object[] [projects/common/persistence/src/modules/render/modules/render-entities/render-entities-records.utilities.ts:17]
             ↳ `entity` and each class it extends, nearest first, up to the first class with no base.
```

**12. `PostgresqlExportCommand.run`** — depth ≥ 5 · decorated-method

```text
🚀 PostgresqlExportCommand.run(…): Promise<void> [projects/common/persistence/src/modules/postgresql-export/postgresql-export.command.ts:232]
   ↳ Validates the options, then dumps the selected tables to `--file`, which a failed dump leaves untouched. `--dry-run`…
  └─> PostgresqlExportCommand.logDryRun(plan: PostgresqlExportPlan): void [projects/common/persistence/src/modules/postgresql-export/postgresql-export.command.ts:79]
     ↳ Logs what the export would do, the `--dry-run` plan: the source, the tables, what is exported of them, and what happens…
    └─> dryRunMessages(…): string[] [projects/common/persistence/src/modules/postgresql-export/postgresql-export.constants.ts:54]
       ↳ Dry-run lines, no password, each opening with an emoji and verb.
      └─> map(…)(table: string): string [projects/common/persistence/src/modules/postgresql-export/postgresql-export.constants.ts:65]
        └─> describePostgresContent({ data, ddl, }: PostgresContent): string [projects/common/persistence/src/modules/postgresql-utilities/postgresql-utilities.utilities.ts:22]
           ↳ Names `content` for a log line: `data`, `DDL`, or `data and DDL`.
```

**13. `renderPostgresqlErdModel`** — depth 5 · orphan-root

```text
🚀 renderPostgresqlErdModel(model: PostgresqlErdModel): string [projects/common/persistence/src/modules/postgresql-erd/postgresql-erd.utilities.ts:96]
   ↳ Renders the validated model as Mermaid ER diagram source.
  └─> flatMap(…)(…): string[] [projects/common/persistence/src/modules/postgresql-erd/postgresql-erd.utilities.ts:105]
    └─> map(…)(…): string [projects/common/persistence/src/modules/postgresql-erd/postgresql-erd.utilities.ts:106]
      └─> renderRelationship(…): string [projects/common/persistence/src/modules/postgresql-erd/postgresql-erd.utilities.ts:457]
         ↳ Renders a relation with table-name endpoints and Mermaid cardinality marks.
        └─> renderMermaidEntityName(name: string): string [projects/common/persistence/src/modules/postgresql-erd/postgresql-erd.utilities.ts:439]
           ↳ Quotes entity names with spaces or Mermaid syntax characters.
```

**14. `PostgresqlModule.dataSourceFactory`** — depth 5 · orphan-root

```text
🚀 PostgresqlModule.dataSourceFactory(dataSourceOptions: DataSourceOptions | undefined): Promise<DataSource> [projects/common/persistence/src/modules/postgresql/postgresql.module.ts:37]
  └─> openDataSource(options: DataSourceOptions): Promise<DataSource> [projects/common/persistence/src/modules/postgresql/postgresql.utilities.ts:77]
     ↳ Opens a data source and applies its pending migrations.
    └─> runMigrationsLocked(dataSource: DataSource): Promise<void> [projects/common/persistence/src/modules/postgresql/postgresql.utilities.ts:252]
       ↳ Applies pending migrations in one transaction holding an advisory lock, so instances starting together migrate one at a…
      └─> postgresSetLocalSearchPath(schema: string): string [projects/common/persistence/src/modules/postgresql/postgresql.utilities.ts:222]
         ↳ Sets a transaction's `search_path` to `schema` alone.
        └─> assertUnquotedSchema(schema: string): void [projects/common/persistence/src/modules/postgresql/postgresql.utilities.ts:298]
           ↳ Refuses a schema name that could not be written unquoted in a search path.
```

**15. `postgresEnvironmentSchema`** — depth 4 · orphan-root

```text
🚀 postgresEnvironmentSchema(…): PostgresEnvironmentShape<Project> [projects/common/persistence/src/modules/postgresql/postgresql.utilities.ts:193]
   ↳ The zod fragment for a project's `<PROJECT>_POSTGRES_*` variables, which each application spreads into its own…
  └─> assertPostgresEnvironmentKeys(…): void [projects/common/persistence/src/modules/postgresql/postgresql.utilities.ts:37]
     ↳ Throws, naming each missing variable, unless `shape` has a key for every `<PROJECT>_POSTGRES_*` variable.
    └─> postgresEnvironmentKeys(project: string): string[] [projects/common/persistence/src/modules/postgresql/postgresql.utilities.ts:179]
       ↳ The `<PROJECT>_POSTGRES_*` variable names a project reads.
      └─> postgresEnvironmentKey(project: string, field: PostgresConnectionField): string [projects/common/persistence/src/modules/postgresql/postgresql.utilities.ts:165]
         ↳ The variable a project reads `field` from, such as `LEXICO_POSTGRES_DATABASE`.
```

**16. `PostgresqlPortForwardService.close`** — depth ≥ 4 · orphan-root

```text
🚀 PostgresqlPortForwardService.close(): Promise<void> [projects/common/persistence/src/modules/postgresql-sync/modules/postgresql-port-forward/postgresql-port-forward.service.ts:218]
  └─> PostgresqlPortForwardService.stop(child: ChildProcess): Promise<void> [projects/common/persistence/src/modules/postgresql-sync/modules/postgresql-port-forward/postgresql-port-forward.service.ts:192]
     ↳ Stops `child`, resolving once it has exited.
    └─> PostgresqlPortForwardService.anonymous(resolve: (value: void | PromiseLike<void>) => void): void [projects/common/persistence/src/modules/postgresql-sync/modules/postgresql-port-forward/postgresql-port-forward.service.ts:194]
      └─> PostgresqlPortForwardService.once(…)(): void [projects/common/persistence/src/modules/postgresql-sync/modules/postgresql-port-forward/postgresql-port-forward.service.ts:195]
```

**17. `DirectedAcyclicGraph`** — depth ≥ 3 · orphan-root

```text
🚀 DirectedAcyclicGraph(names?: Partial<GraphGeneratedNames>): ClassDecorator [projects/common/persistence/src/modules/render/modules/render-entities/render-entities.utilities.ts:67]
   ↳ Marks a directed acyclic graph. With `edge` and `nodes`, it generates the edge entity.
  └─> generatedNamesOf(…): GraphGeneratedNames | undefined [projects/common/persistence/src/modules/render/modules/render-entities/render-entities-generated.utilities.ts:67]
     ↳ The names `options` carries, or `undefined` when it asks for no generation.
    └─> RenderEntitiesEdgeError.constructor(message: string): RenderEntitiesEdgeError [projects/common/persistence/src/modules/render/modules/render-entities/render-entities.constants.ts:107]
```

**18. `Graph`** — depth ≥ 3 · orphan-root

```text
🚀 Graph(options?: GraphEdgeOptions | GraphGeneratedOptions): ClassDecorator [projects/common/persistence/src/modules/render/modules/render-entities/render-entities.utilities.ts:147]
   ↳ Marks a graph, directed unless `directed` is false. With `edge` and `nodes`, it generates the edge entity.
  └─> generatedNamesOf(…): GraphGeneratedNames | undefined [projects/common/persistence/src/modules/render/modules/render-entities/render-entities-generated.utilities.ts:67]
     ↳ The names `options` carries, or `undefined` when it asks for no generation.
    └─> RenderEntitiesEdgeError.constructor(message: string): RenderEntitiesEdgeError [projects/common/persistence/src/modules/render/modules/render-entities/render-entities.constants.ts:107]
```

**19. `TypeormMigrationSqlExtractorService.visit`** — depth 3 · orphan-root

```text
🚀 TypeormMigrationSqlExtractorService.visit(node: ts.Node): void [projects/common/persistence/src/modules/typeorm-migration-sql/typeorm-migration-sql-extractor.service.ts:282]
  └─> TypeormMigrationSqlExtractorService.sqlFromQueryCall(…): string | undefined [projects/common/persistence/src/modules/typeorm-migration-sql/typeorm-migration-sql-extractor.service.ts:209]
     ↳ One migration SQL statement text extracted from a query call node.
    └─> TypeormMigrationSqlExtractorService.sqlLiteral(…): string | undefined [projects/common/persistence/src/modules/typeorm-migration-sql/typeorm-migration-sql-extractor.service.ts:232]
       ↳ SQL text from a query argument literal.
```

**20. `TypeormMigrationSqlExtractorService.visit`** — depth 3 · orphan-root

```text
🚀 TypeormMigrationSqlExtractorService.visit(node: ts.Node): void [projects/common/persistence/src/modules/typeorm-migration-sql/typeorm-migration-sql-extractor.service.ts:304]
  └─> TypeormMigrationSqlExtractorService.statementsFromClass(…): MigrationSqlStatements | undefined [projects/common/persistence/src/modules/typeorm-migration-sql/typeorm-migration-sql-extractor.service.ts:251]
     ↳ SQL statements extracted from a migration class declaration node.
    └─> TypeormMigrationSqlExtractorService.statementsFromMethod(…): string[] [projects/common/persistence/src/modules/typeorm-migration-sql/typeorm-migration-sql-extractor.service.ts:276]
       ↳ SQL statements extracted from one migration method body.
```

**21. `GraphIncomingEdges`** — depth 2 · orphan-root

```text
🚀 GraphIncomingEdges(edge: string): PropertyDecorator [projects/common/persistence/src/modules/render/modules/render-entities/render-entities-generated.utilities.ts:108]
   ↳ Marks a property of a node entity that lists the edge rows of the generated entity `edge` that end at the node.
  └─> reverseRelation(edge: string, inverse: "source" | "target"): PropertyDecorator [projects/common/persistence/src/modules/render/modules/render-entities/render-entities-generated.utilities.ts:442]
     ↳ Registers the one-to-many side of edge `edge`'s `inverse` relation by name, as its class does not yet exist.
```

**22. `GraphOutgoingEdges`** — depth 2 · orphan-root

```text
🚀 GraphOutgoingEdges(edge: string): PropertyDecorator [projects/common/persistence/src/modules/render/modules/render-entities/render-entities-generated.utilities.ts:116]
   ↳ Marks a property of a node entity that lists the edge rows of the generated entity `edge` that start at the node.
  └─> reverseRelation(edge: string, inverse: "source" | "target"): PropertyDecorator [projects/common/persistence/src/modules/render/modules/render-entities/render-entities-generated.utilities.ts:442]
     ↳ Registers the one-to-many side of edge `edge`'s `inverse` relation by name, as its class does not yet exist.
```

**23. `postgresEnvironment`** — depth 2 · orphan-root

```text
🚀 postgresEnvironment({ connection, project, }: PostgresEnvironmentSource): Record<string, string> [projects/common/persistence/src/modules/postgresql/postgresql.utilities.ts:146]
   ↳ `connection` as the project's `<PROJECT>_POSTGRES_*` variables: what to stub into the environment for a…
  └─> postgresEnvironmentKey(project: string, field: PostgresConnectionField): string [projects/common/persistence/src/modules/postgresql/postgresql.utilities.ts:165]
     ↳ The variable a project reads `field` from, such as `LEXICO_POSTGRES_DATABASE`.
```

**24. `GraphLabel`** — depth 2 · orphan-root

```text
🚀 GraphLabel(): PropertyDecorator [projects/common/persistence/src/modules/render/modules/render-entities/render-entities.utilities.ts:157]
   ↳ Marks a property as the label of each edge, optionally.
  └─> edgePropertyDecorator(role: GraphEdgeRole): PropertyDecorator [projects/common/persistence/src/modules/render/modules/render-entities/render-entities.utilities.ts:302]
     ↳ A property decorator that names the property under `role` on its class.
```

**25. `GraphSource`** — depth 2 · orphan-root

```text
🚀 GraphSource(): PropertyDecorator [projects/common/persistence/src/modules/render/modules/render-entities/render-entities.utilities.ts:162]
   ↳ Marks a property as the source endpoint of each edge.
  └─> edgePropertyDecorator(role: GraphEdgeRole): PropertyDecorator [projects/common/persistence/src/modules/render/modules/render-entities/render-entities.utilities.ts:302]
     ↳ A property decorator that names the property under `role` on its class.
```

**26. `GraphTarget`** — depth 2 · orphan-root

```text
🚀 GraphTarget(): PropertyDecorator [projects/common/persistence/src/modules/render/modules/render-entities/render-entities.utilities.ts:167]
   ↳ Marks a property as the target endpoint of each edge.
  └─> edgePropertyDecorator(role: GraphEdgeRole): PropertyDecorator [projects/common/persistence/src/modules/render/modules/render-entities/render-entities.utilities.ts:302]
     ↳ A property decorator that names the property under `role` on its class.
```

**27. `GraphWeight`** — depth 2 · orphan-root

```text
🚀 GraphWeight(): PropertyDecorator [projects/common/persistence/src/modules/render/modules/render-entities/render-entities.utilities.ts:172]
   ↳ Marks a property as the weight of each edge, optionally.
  └─> edgePropertyDecorator(role: GraphEdgeRole): PropertyDecorator [projects/common/persistence/src/modules/render/modules/render-entities/render-entities.utilities.ts:302]
     ↳ A property decorator that names the property under `role` on its class.
```

**28. `anonymous`** — depth 2 · orphan-root

```text
🚀 anonymous(target: object, propertyKey: string | symbol): void [projects/common/persistence/src/modules/render/modules/render-entities/render-entities.utilities.ts:303]
  └─> edgeRecordOf(target: object): GraphEdgeRecord [projects/common/persistence/src/modules/render/modules/render-entities/render-entities-records.utilities.ts:61]
     ↳ The edge record for `target`, created empty on its first decorator.
```

</details>

### Breadth

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `readPostgresqlErdModel` | 7 | `findEntityFiles`, `importEntityFiles`, `map(…)`, `readPostgresqlErdDerivedTables`, `map(…)`, `flatMap(…)`, `map(…)` | `projects/common/persistence/src/modules/postgresql-erd/postgresql-erd.utilities.ts:43` |
| `PostgresqlErdCommand.run` | 7 | `PostgresqlErdCommand.plan`, `readPostgresqlErdModel`, `splicePostgresqlErdMarkdown`, `PostgresqlErdCommand.staleFiles`, `PostgresqlErdCheckError.constructor`, `PostgresqlErdCommand.outputPaths`, `PostgresqlErdCommand.writeFiles` | `projects/common/persistence/src/modules/postgresql-erd/postgresql-erd.command.ts:140` |
| `pickTreeCandidate` | 7 | `filter(…)`, `map(…)`, `RenderEntitiesError.constructor`, `renderEntitiesNoTreeMessage`, `renderEntitiesNoTableMessage`, `renderEntitiesSeveralTreesMessage`, `map(…)` | `projects/common/persistence/src/modules/render/modules/render-entities/render-entities.utilities.ts:215` |

<details>
<summary>326 more callables</summary>

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `drawFlowchart` | 7 | `fanOut`, `trails`, `trailsOf`, `loneNodes`, `subgraphLines`, `gridRows`, `flowchartText` | `projects/common/persistence/src/modules/render/modules/render-mermaid/render-mermaid-flowchart.utilities.ts:28` |
| `renderGraphMermaid` | 7 | `flowchartContext`, `packNeighborhoods`, `findNeighborhoods`, `drawFlowchart`, `map(…)`, `groupWarnings`, `map(…)` | `projects/common/persistence/src/modules/render/modules/render-mermaid/render-mermaid.utilities.ts:52` |
| `PostgresqlExportCommand.plan` | 7 | `PostgresqlExportCommand.requireOption`, `PostgresqlExportCommand.selectContent`, `parsePostgresUri`, `PostgresqlExportOptionsError.constructor`, `existingFileMessage`, `maskPostgresCredentials`, `qualifyTableNames` | `projects/common/persistence/src/modules/postgresql-export/postgresql-export.command.ts:89` |
| `PostgresqlImportCommand.plan` | 7 | `PostgresqlImportCommand.requireOption`, `PostgresqlImportCommand.selectContent`, `parsePostgresUri`, `PostgresqlImportOptionsError.constructor`, `missingFileMessage`, `qualifyTableNames`, `maskPostgresCredentials` | `projects/common/persistence/src/modules/postgresql-import/postgresql-import.command.ts:135` |
| `PostgresqlMergeService.describe` | 7 | `PostgresqlMergeService.map(…)`, `PostgresqlMergeService.map(…)`, `PostgresqlMergeService.filter(…)`, `PostgresqlMergeService.filter(…)`, `PostgresqlMergeService.map(…)`, `PostgresqlMergeService.filter(…)`, `columnMismatchMessage` | `projects/common/persistence/src/modules/postgresql-sync/modules/postgresql-merge/postgresql-merge.service.ts:156` |
| `PostgresqlMergeService.transfer` | 7 | `PostgresqlMergeService.queryOn`, `quotePostgresTable`, `PostgresqlMergeService.orderOf`, `PostgresqlMergeService.columnsOf`, `PostgresqlMergeService.mergeTable`, `PostgresqlMergeService.declareCursorSql`, `PostgresqlMergeService.upsertBatchSql` | `projects/common/persistence/src/modules/postgresql-sync/modules/postgresql-merge/postgresql-merge.service.ts:315` |
| `PostgresqlMergeService.merge` | 7 | `PostgresqlMergeService.open`, `PostgresqlMergeService.begin`, `PostgresqlMergeService.transfer`, `PostgresqlMergeService.finish`, `PostgresqlMergeService.abort`, `PostgresqlMergeService.explain`, `PostgresqlMergeService.close` | `projects/common/persistence/src/modules/postgresql-sync/modules/postgresql-merge/postgresql-merge.service.ts:373` |
| `PostgresqlMergeService.upsertBatchSql` | 7 | `PostgresqlMergeService.map(…)`, `PostgresqlMergeService.map(…)`, `PostgresqlMergeService.map(…)`, `PostgresqlMergeService.filter(…)`, `PostgresqlMergeService.map(…)`, `PostgresqlMergeService.map(…)`, `PostgresqlMergeService.map(…)` | `projects/common/persistence/src/modules/postgresql-sync/modules/postgresql-merge/postgresql-merge.service.ts:421` |
| `buildEdgeGraph` | 7 | `distinctLinks`, `flatMap(…)`, `startIds`, `map(…)`, `map(…)`, `map(…)`, `findEdgesCycles` | `projects/common/persistence/src/modules/render/modules/render-edges/render-edges.utilities.ts:18` |
| `labelSql` | 7 | `isEntityClass`, `singleEdgeProperty`, `find(…)`, `RenderEntitiesEdgeError.constructor`, `renderNodesColumnMessage`, `map(…)`, `escapeName` | `projects/common/persistence/src/modules/render/modules/render-nodes/render-nodes.utilities.ts:45` |
| `RenderOptionsService.plan` | 7 | `requireGraphOptions`, `parseGraphSource`, `parseGraphRows`, `parseGraphDrawing`, `resolveGraphOutputs`, `parseGraphPaging`, `RenderOptionsService.tableName` | `projects/common/persistence/src/modules/render/modules/render-options/render-options.service.ts:62` |
| `loadTreeGraph` | 7 | `treeTable`, `treeSql`, `loadTreeRows`, `keepMatchingRows`, `orderByRank`, `pageTreeRows`, `buildTreeGraph` | `projects/common/persistence/src/modules/render/modules/render-trees/render-trees-readers.utilities.ts:36` |
| `renderGraphFileTree` | 6 | `indexNodes`, `packNeighborhoods`, `findNeighborhoods`, `fileTreeLines`, `map(…)`, `map(…)` | `projects/common/persistence/src/modules/render/modules/render-mermaid/render-mermaid-file-tree.utilities.ts:32` |
| `PostgresqlExportCommand.run` | 6 | `PostgresqlExportCommand.plan`, `PostgresqlUtilitiesService.ensureTool`, `PostgresqlExportCommand.logDryRun`, `describePostgresContent`, `PostgresqlUtilitiesService.dump`, `PostgresqlExportCommand.explain` | `projects/common/persistence/src/modules/postgresql-export/postgresql-export.command.ts:232` |
| `PostgresqlTransferService.run` | 6 | `PostgresqlTransferService.connect`, `PostgresqlTransferService.tablesOf`, `PostgresqlTransferService.announce`, `PostgresqlMergeService.merge`, `PostgresqlTransferService.replaceTables`, `PostgresqlTransferService.conclude` | `projects/common/persistence/src/modules/postgresql-sync/modules/postgresql-transfer/postgresql-transfer.service.ts:193` |
| `checkOutputFile` | 6 | `RenderOptionsError.constructor`, `renderOptionsOutputDirectoryMessage`, `renderOptionsOutputExistsMessage`, `nearestExistingFolder`, `isWritable`, `renderOptionsOutputParentMessage` | `projects/common/persistence/src/modules/render/modules/render-options/render-options-outputs.utilities.ts:110` |
| `pageEdgesGraph` | 6 | `rootIds`, `renderEdgesPageMessage`, `reachableFrom`, `graphLinks`, `filter(…)`, `filter(…)` | `projects/common/persistence/src/modules/render/modules/render-edges/render-edges-limits.utilities.ts:46` |
| `loadEdgesGraph` | 6 | `edgeReadSql`, `edgeTable`, `selectPages`, `flatMap(…)`, `buildEdgeGraph`, `renderEdgesIgnoredMessage` | `projects/common/persistence/src/modules/render/modules/render-edges/render-edges-readers.utilities.ts:75` |
| `drawnEdge` | 6 | `filter(…)`, `RenderEntitiesError.constructor`, `renderEntitiesEdgeWrongKindMessage`, `tableNames`, `renderEntitiesSeveralEdgesMessage`, `map(…)` | `projects/common/persistence/src/modules/render/modules/render-entities/render-entities-edges.utilities.ts:65` |
| `RenderCommand.run` | 6 | `RenderOptionsService.plan`, `RenderCommand.dryRun`, `RenderEntitiesService.prepareTree`, `RenderEntitiesService.prepareEdge`, `RenderEntitiesService.describeEdge`, `RenderService.render` | `projects/common/persistence/src/modules/render/modules/render-command/render-command.command.ts:137` |
| `pageTreeRows` | 6 | `map(…)`, `map(…)`, `filter(…)`, `renderTreesPageMessage`, `keepRowsIn`, `subtreeIds` | `projects/common/persistence/src/modules/render/modules/render-trees/render-trees.utilities.ts:183` |
| `keepMatchingRows` | 6 | `filterClause`, `selectPages`, `map(…)`, `matchedAncestors`, `matchedSubtrees`, `keepRowsIn` | `projects/common/persistence/src/modules/render/modules/render-trees/render-trees-readers.utilities.ts:81` |
| `planEdge` | 5 | `assertSingleGeneration`, `assertOwnEndpointsUnmarked`, `edgeEndpoints`, `discardStaleEdge`, `assertNoCollision` | `projects/common/persistence/src/modules/render/modules/render-entities/render-entities-generated.utilities.ts:322` |
| `neighborhoodTitle` | 5 | `map(…)`, `filter(…)`, `filter(…)`, `map(…)`, `find(…)` | `projects/common/persistence/src/modules/render/modules/render-mermaid/render-mermaid-sections.utilities.ts:192` |
| `importEntityFiles` | 5 | `isGraphEntity`, `some(…)`, `toSorted(…)`, `map(…)`, `withGeneratedEdges` | `projects/common/persistence/src/modules/postgresql-erd/postgresql-erd.utilities.ts:356` |
| `PostgresqlUtilitiesService.run` | 5 | `ExecutionService.executeAsync`, `postgresProcessEnvironment`, `PostgresClientError.constructor`, `maskPostgresCredentials`, `describePostgresFailure` | `projects/common/persistence/src/modules/postgresql-utilities/postgresql-utilities.service.ts:89` |
| `PostgresqlUtilitiesService.truncate` | 5 | `PostgresqlUtilitiesService.dataSource`, `PostgresqlUtilitiesService.truncatePostgresTables(…)`, `truncatePostgresTables`, `PostgresTruncateError.constructor`, `maskPostgresCredentials` | `projects/common/persistence/src/modules/postgresql-utilities/postgresql-utilities.service.ts:265` |
| `PostgresqlImportCommand.run` | 5 | `PostgresqlImportCommand.check`, `PostgresqlImportCommand.logDryRun`, `describePostgresContent`, `PostgresqlImportCommand.truncate`, `PostgresqlImportCommand.restore` | `projects/common/persistence/src/modules/postgresql-import/postgresql-import.command.ts:336` |
| `PostgresqlTransferService.replaceTables` | 5 | `PostgresqlUtilitiesService.ensureTool`, `replaceDryRunMessage`, `PostgresqlUtilitiesService.dump`, `PostgresqlUtilitiesService.restore`, `PostgresqlUtilitiesService.list` | `projects/common/persistence/src/modules/postgresql-sync/modules/postgresql-transfer/postgresql-transfer.service.ts:124` |
| `RenderService.emit` | 5 | `renderGraphPagesMarkdown`, `renderGraphJson`, `RenderService.map(…)`, `writeGraphOutputs`, `RenderService.map(…)` | `projects/common/persistence/src/modules/render/render.service.ts:41` |
| `findEdgesCycles` | 5 | `vertexOf`, `enterVertex`, `stepFrame`, `toSorted(…)`, `map(…)` | `projects/common/persistence/src/modules/render/modules/render-edges/render-edges-cycles.utilities.ts:14` |
| `startIds` | 5 | `map(…)`, `filter(…)`, `filter(…)`, `linksOf`, `reachableFrom` | `projects/common/persistence/src/modules/render/modules/render-edges/render-edges.utilities.ts:138` |
| `limitEdgesGraph` | 5 | `graphLinks`, `rootIds`, `withoutHidden`, `reachableFrom`, `walkEdges` | `projects/common/persistence/src/modules/render/modules/render-edges/render-edges-limits.utilities.ts:22` |
| `withoutHidden` | 5 | `filter(…)`, `truncationParts`, `map(…)`, `filter(…)`, `filter(…)` | `projects/common/persistence/src/modules/render/modules/render-edges/render-edges-limits.utilities.ts:191` |
| `columnOf` | 5 | `find(…)`, `RenderEntitiesEdgeError.constructor`, `renderEdgesColumnMessage`, `map(…)`, `escapeName` | `projects/common/persistence/src/modules/render/modules/render-edges/render-edges-readers.utilities.ts:36` |
| `RenderEdgesService.load` | 5 | `resolveGraphView`, `graphColumns`, `loadEdgesGraph`, `limitEdgesGraph`, `pageEdgesGraph` | `projects/common/persistence/src/modules/render/modules/render-edges/render-edges.service.ts:37` |
| `namedEdges` | 5 | `filter(…)`, `RenderEntitiesError.constructor`, `renderEntitiesNoEdgeMessage`, `renderEntitiesNoEdgeTableMessage`, `tableNames` | `projects/common/persistence/src/modules/render/modules/render-entities/render-entities-edges.utilities.ts:96` |
| `RenderNodesService.relabel` | 5 | `joinedMetadata`, `relabelGraph`, `RenderNodesService.labels`, `nodeIds`, `edgeLabels` | `projects/common/persistence/src/modules/render/modules/render-nodes/render-nodes.service.ts:55` |
| `limitTreeGraph` | 5 | `capTree`, `truncationParts`, `map(…)`, `filter(…)`, `filter(…)` | `projects/common/persistence/src/modules/render/modules/render-trees/render-trees.utilities.ts:69` |
| `capTree` | 5 | `childrenByParent`, `map(…)`, `filter(…)`, `walkTree`, `filter(…)` | `projects/common/persistence/src/modules/render/modules/render-trees/render-trees.utilities.ts:220` |
| `readLevels` | 5 | `selectPages`, `rowsSql`, `admitRows`, `chunkIds`, `filter(…)` | `projects/common/persistence/src/modules/render/modules/render-trees/render-trees-batches.utilities.ts:105` |
| `treeTable` | 5 | `graphTreeEdge`, `requireTreeMetadata`, `find(…)`, `escapeName`, `fieldColumn` | `projects/common/persistence/src/modules/render/modules/render-trees/render-trees-sql.utilities.ts:47` |
| `RenderTreesService.load` | 5 | `graphColumns`, `resolveGraphView`, `RenderTreesService.sortsOf`, `loadTreeGraph`, `limitTreeGraph` | `projects/common/persistence/src/modules/render/modules/render-trees/render-trees.service.ts:66` |
| `TypeormMigrationSqlExtractorService.synchronize` | 5 | `TypeormMigrationSqlExtractorService.targets`, `TypeormMigrationSqlExtractorService.migrationFiles`, `TypeormMigrationSqlExtractorService.migrationOption`, `TypeormMigrationSqlExtractorService.synchronizeMigration`, `TypeormMigrationSqlExtractorService.migrationSqlPaths` | `projects/common/persistence/src/modules/typeorm-migration-sql/typeorm-migration-sql-extractor.service.ts:389` |
| `TypeormMigrationSqlExtractorService.targets` | 5 | `TypeormMigrationSqlExtractorService.explicitTarget`, `TypeormMigrationSqlExtractorService.projectJsonPaths`, `TypeormMigrationSqlExtractorService.map(…)`, `TypeormMigrationSqlExtractorService.filter(…)`, `TypeormMigrationSqlExtractorService.map(…)` | `projects/common/persistence/src/modules/typeorm-migration-sql/typeorm-migration-sql-extractor.service.ts:444` |
| `generateEdgeEntity` | 4 | `resolveNodes`, `planEdge`, `buildEdge`, `rememberEdge` | `projects/common/persistence/src/modules/render/modules/render-entities/render-entities-generated.utilities.ts:89` |
| `buildEdge` | 4 | `namedClass`, `registerEdge`, `registerIndices`, `recordEdge` | `projects/common/persistence/src/modules/render/modules/render-entities/render-entities-generated.utilities.ts:196` |
| `readPostgresqlErdDerivedTables` | 4 | `withRelationTargets`, `toSorted(…)`, `map(…)`, `filter(…)` | `projects/common/persistence/src/modules/postgresql-erd/postgresql-erd-metadata.utilities.ts:26` |
| `renderPostgresqlErdSections` | 4 | `groupPostgresqlErdTables`, `fencedBlock`, `slugger`, `markdownText` | `projects/common/persistence/src/modules/postgresql-erd/postgresql-erd-sections.utilities.ts:15` |
| `groupPostgresqlErdTables` | 4 | `connectTables`, `indexTables`, `tableOf`, `groupTitle` | `projects/common/persistence/src/modules/postgresql-erd/postgresql-erd-sections.utilities.ts:74` |
| `splicePostgresqlErdMarkdown` | 4 | `renderPostgresqlErdSections`, `findAnchorRange`, `appendAnchoredBlock`, `replaceAnchoredBlock` | `projects/common/persistence/src/modules/postgresql-erd/postgresql-erd.utilities.ts:125` |
| `getEntityModel` | 4 | `getEntityTargets`, `find(…)`, `getEntityColumns`, `getEntityRelations` | `projects/common/persistence/src/modules/postgresql-erd/postgresql-erd.utilities.ts:277` |
| `PostgresqlService.connection` | 4 | `PostgresqlService.databaseOptions`, `postgresConnection`, `PostgresqlService.map(…)`, `postgresEnvironmentKeys` | `projects/common/persistence/src/modules/postgresql/postgresql.service.ts:63` |
| `PostgresqlService.createTypeOrmOptions` | 4 | `PostgresqlService.databaseOptions`, `postgresDataSourceOptions`, `PostgresqlService.connection`, `withGeneratedEntities` | `projects/common/persistence/src/modules/postgresql/postgresql.service.ts:78` |
| `getGraphEdgeDeclaration` | 4 | `edgeDeclarationsOf`, `RenderEntitiesEdgeError.constructor`, `renderEntitiesEdgeNoKindMessage`, `renderEntitiesEdgeKindsMessage` | `projects/common/persistence/src/modules/render/modules/render-entities/render-entities.utilities.ts:109` |
| `getGraphEdgeMetadata` | 4 | `generatedEdgeOf`, `getGraphEdgeDeclaration`, `singleEdgeProperty`, `requiredEdgeProperty` | `projects/common/persistence/src/modules/render/modules/render-entities/render-entities.utilities.ts:130` |
| `selectPostgresDumpEntries` | 4 | `map(…)`, `every(…)`, `filter(…)`, `every(…)` | `projects/common/persistence/src/modules/postgresql-utilities/postgresql-dump.utilities.ts:79` |
| `truncatePostgresTables` | 4 | `map(…)`, `postgresErrorCode`, `map(…)`, `PostgresReferencedTablesError.constructor` | `projects/common/persistence/src/modules/postgresql-utilities/postgresql-truncate.utilities.ts:28` |
| `PostgresqlUtilitiesService.ensureTool` | 4 | `ExecutionService.executeAsync`, `PostgresClientToolError.constructor`, `describePostgresFailure`, `parsePostgresMajorVersion` | `projects/common/persistence/src/modules/postgresql-utilities/postgresql-utilities.service.ts:141` |
| `PostgresqlUtilitiesService.listTables` | 4 | `PostgresqlUtilitiesService.dataSource`, `PostgresqlUtilitiesService.map(…)`, `PostgresListTablesError.constructor`, `maskPostgresCredentials` | `projects/common/persistence/src/modules/postgresql-utilities/postgresql-utilities.service.ts:189` |
| `PostgresqlUtilitiesService.restore` | 4 | `PostgresqlUtilitiesService.map(…)`, `selectPostgresDumpEntries`, `PostgresqlUtilitiesService.run`, `postgresContentFlags` | `projects/common/persistence/src/modules/postgresql-utilities/postgresql-utilities.service.ts:219` |
| `PostgresqlImportCommand.check` | 4 | `PostgresqlImportCommand.plan`, `PostgresqlUtilitiesService.ensureTool`, `PostgresqlUtilitiesService.list`, `PostgresqlImportCommand.ensureContents` | `projects/common/persistence/src/modules/postgresql-import/postgresql-import.command.ts:79` |
| `PostgresqlImportCommand.restore` | 4 | `PostgresqlUtilitiesService.restore`, `PostgresqlImportRestoreError.constructor`, `truncatedMessage`, `rolledBackMessage` | `projects/common/persistence/src/modules/postgresql-import/postgresql-import.command.ts:185` |
| `PostgresqlImportCommand.truncate` | 4 | `PostgresqlUtilitiesService.truncate`, `PostgresqlImportCleanError.constructor`, `referencedTablesMessage`, `notTruncatedMessage` | `projects/common/persistence/src/modules/postgresql-import/postgresql-import.command.ts:225` |
| `PostgresqlMergeService.orderOf` | 4 | `PostgresqlMergeService.map(…)`, `PostgresqlMergeService.orderParentsFirst`, `PostgresqlMergeService.map(…)`, `PostgresqlMergeService.toSorted(…)` | `projects/common/persistence/src/modules/postgresql-sync/modules/postgresql-merge/postgresql-merge.service.ts:283` |
| `PostgresqlPortForwardService.start` | 4 | `PostgresqlPortForwardService.on(…)`, `PostgresqlPortForwardService.anonymous`, `PostgresPortForwardError.constructor`, `forwardFailureMessage` | `projects/common/persistence/src/modules/postgresql-sync/modules/postgresql-port-forward/postgresql-port-forward.service.ts:143` |
| `PostgresqlPortForwardService.anonymous` | 4 | `PostgresqlPortForwardService.setTimeout(…)`, `PostgresqlPortForwardService.on(…)`, `PostgresqlPortForwardService.once(…)`, `PostgresqlPortForwardService.once(…)` | `projects/common/persistence/src/modules/postgresql-sync/modules/postgresql-port-forward/postgresql-port-forward.service.ts:162` |
| `PostgresqlPortForwardService.open` | 4 | `PostgresqlPortForwardService.readRole`, `PostgresqlPortForwardService.freePort`, `PostgresqlPortForwardService.start`, `PostgresqlPortForwardService.guard` | `projects/common/persistence/src/modules/postgresql-sync/modules/postgresql-port-forward/postgresql-port-forward.service.ts:209` |
| `PostgresqlTransferService.tablesOf` | 4 | `PostgresqlUtilitiesService.listTables`, `qualifyTableNames`, `PostgresqlTransferError.constructor`, `noTablesMessage` | `projects/common/persistence/src/modules/postgresql-sync/modules/postgresql-transfer/postgresql-transfer.service.ts:170` |
| `RenderService.render` | 4 | `RenderService.readPages`, `RenderMermaidService.render`, `RenderService.emit`, `maskedError` | `projects/common/persistence/src/modules/render/render.service.ts:117` |
| `assertComparable` | 4 | `RenderOptionsError.constructor`, `renderOptionsComparisonKindMessage`, `renderOptionsNumberValueMessage`, `renderOptionsDateValueMessage` | `projects/common/persistence/src/modules/render/modules/render-options/render-options-columns.utilities.ts:105` |
| `edgeReadSql` | 4 | `filterClause`, `sortClause`, `map(…)`, `edgeColumnsSql` | `projects/common/persistence/src/modules/render/modules/render-edges/render-edges-readers.utilities.ts:121` |
| `edgeCandidates` | 4 | `listGraphEdgeEntities`, `generatedEdgeOf`, `getGraphEdgeDeclaration`, `entityTableName` | `projects/common/persistence/src/modules/render/modules/render-entities/render-entities-edges.utilities.ts:27` |
| `RenderEntitiesService.prepareEdge` | 4 | `RenderEntitiesService.load`, `RenderEntitiesService.createDataSource`, `RenderEntitiesService.pickEdge`, `RenderEntitiesService.assertColumns` | `projects/common/persistence/src/modules/render/modules/render-entities/render-entities.service.ts:126` |
| `RenderEntitiesService.prepareTree` | 4 | `RenderEntitiesService.load`, `RenderEntitiesService.createDataSource`, `RenderEntitiesService.pickTree`, `RenderEntitiesService.assertColumns` | `projects/common/persistence/src/modules/render/modules/render-entities/render-entities.service.ts:151` |
| `RenderCommand.read` | 4 | `RenderEdgesService.load`, `RenderTreesService.load`, `RunConfigurationService.load`, `RenderNodesService.relabel` | `projects/common/persistence/src/modules/render/modules/render-command/render-command.command.ts:159` |
| `loadTreeRows` | 4 | `assertBatchSize`, `rankIds`, `readLevels`, `orderRowsByRank` | `projects/common/persistence/src/modules/render/modules/render-trees/render-trees-batches.utilities.ts:38` |
| `graphTreeEdge` | 4 | `isGraphEntity`, `generatedEdgeOf`, `escapeName`, `column` | `projects/common/persistence/src/modules/render/modules/render-trees/render-trees-sql.utilities.ts:104` |
| `orderByRank` | 4 | `selectPages`, `sortClause`, `orderRowsByRank`, `map(…)` | `projects/common/persistence/src/modules/render/modules/render-trees/render-trees-readers.utilities.ts:110` |
| `TypeormMigrationSqlExtractorService.synchronizeMigration` | 4 | `TypeormMigrationSqlExtractorService.statementsFromMigrationFile`, `TypeormMigrationSqlExtractorService.renderSql`, `TypeormMigrationSqlExtractorService.writeExtractedSql`, `TypeormMigrationSqlExtractorService.checkExtractedSql` | `projects/common/persistence/src/modules/typeorm-migration-sql/typeorm-migration-sql-extractor.service.ts:321` |
| `singleEdgeProperty` | 3 | `edgePropertiesOf`, `RenderEntitiesEdgeError.constructor`, `renderEntitiesEdgeSeveralMessage` | `projects/common/persistence/src/modules/render/modules/render-entities/render-entities-records.utilities.ts:82` |
| `generatedNamesOf` | 3 | `RenderEntitiesEdgeError.constructor`, `renderEntitiesGeneratedPartialMessage`, `definedNames` | `projects/common/persistence/src/modules/render/modules/render-entities/render-entities-generated.utilities.ts:67` |
| `assertNoCollision` | 3 | `some(…)`, `RenderEntitiesEdgeError.constructor`, `renderEntitiesGeneratedCollisionMessage` | `projects/common/persistence/src/modules/render/modules/render-entities/render-entities-generated.utilities.ts:147` |
| `assertOwnEndpointsUnmarked` | 3 | `edgePropertiesOf`, `RenderEntitiesEdgeError.constructor`, `renderEntitiesGeneratedBothMessage` | `projects/common/persistence/src/modules/render/modules/render-entities/render-entities-generated.utilities.ts:173` |
| `singleKey` | 3 | `classChain`, `RenderEntitiesEdgeError.constructor`, `renderEntitiesGeneratedKeyMessage` | `projects/common/persistence/src/modules/render/modules/render-entities/render-entities-generated.utilities.ts:463` |
| `renderSectionsMarkdown` | 3 | `slugger`, `pageParts`, `warningLines` | `projects/common/persistence/src/modules/render/modules/render-mermaid/render-mermaid-sections.utilities.ts:87` |
| `map(…)` | 3 | `isEntityDetails`, `renderEntityDefinition`, `renderMermaidEntityName` | `projects/common/persistence/src/modules/postgresql-erd/postgresql-erd.utilities.ts:110` |
| `getEntityColumns` | 3 | `toSorted(…)`, `map(…)`, `filter(…)` | `projects/common/persistence/src/modules/postgresql-erd/postgresql-erd.utilities.ts:237` |
| `getEntityRelations` | 3 | `toSorted(…)`, `map(…)`, `filter(…)` | `projects/common/persistence/src/modules/postgresql-erd/postgresql-erd.utilities.ts:298` |
| `createDataSource` | 3 | `postgresDataSourceOptions`, `postgresConnection`, `withGeneratedEntities` | `projects/common/persistence/src/modules/postgresql/postgresql.utilities.ts:61` |
| `postgresEnvironmentSchema` | 3 | `postgresSettingsSchema`, `postgresEnvironmentKey`, `assertPostgresEnvironmentKeys` | `projects/common/persistence/src/modules/postgresql/postgresql.utilities.ts:193` |
| `treeCandidates` | 3 | `flatMap(…)`, `filter(…)`, `map(…)` | `projects/common/persistence/src/modules/render/modules/render-entities/render-entities.utilities.ts:266` |
| `anonymous` | 3 | `edgeRecordOf`, `isClass`, `generateEdgeEntity` | `projects/common/persistence/src/modules/render/modules/render-entities/render-entities.utilities.ts:293` |
| `requiredEdgeProperty` | 3 | `singleEdgeProperty`, `RenderEntitiesEdgeError.constructor`, `renderEntitiesEdgeMissingMessage` | `projects/common/persistence/src/modules/render/modules/render-entities/render-entities.utilities.ts:329` |
| `fanOut` | 3 | `escapeMermaidText`, `edgeText`, `mention` | `projects/common/persistence/src/modules/render/modules/render-mermaid/render-mermaid-flowchart.utilities.ts:123` |
| `trails` | 3 | `escapeMermaidText`, `edgeText`, `mention` | `projects/common/persistence/src/modules/render/modules/render-mermaid/render-mermaid-flowchart.utilities.ts:277` |
| `renderGraphPagesMarkdown` | 3 | `sectionCount`, `renderSectionsMarkdown`, `renderGraphMarkdown` | `projects/common/persistence/src/modules/render/modules/render-mermaid/render-mermaid.utilities.ts:79` |
| `qualifyTableNames` | 3 | `filter(…)`, `PostgresTableNameError.constructor`, `map(…)` | `projects/common/persistence/src/modules/postgresql-utilities/postgresql-utilities.utilities.ts:134` |
| `PostgresqlUtilitiesService.dump` | 3 | `PostgresqlUtilitiesService.run`, `postgresContentFlags`, `PostgresqlUtilitiesService.map(…)` | `projects/common/persistence/src/modules/postgresql-utilities/postgresql-utilities.service.ts:117` |
| `PostgresqlExportCommand.explain` | 3 | `missingDumpTables`, `PostgresqlExportTableError.constructor`, `missingTablesMessage` | `projects/common/persistence/src/modules/postgresql-export/postgresql-export.command.ts:67` |
| `PostgresqlImportCommand.ensureContents` | 3 | `PostgresqlImportCommand.missing`, `PostgresqlImportContentsError.constructor`, `missingContentsMessage` | `projects/common/persistence/src/modules/postgresql-import/postgresql-import.command.ts:94` |
| `PostgresqlImportCommand.logDryRun` | 3 | `dumpedTables`, `PostgresqlImportCommand.map(…)`, `dryRunMessages` | `projects/common/persistence/src/modules/postgresql-import/postgresql-import.command.ts:116` |
| `PostgresqlMergeService.columnsOf` | 3 | `PostgresqlMergeService.describe`, `PostgresMergeError.constructor`, `missingPrimaryKeyMessage` | `projects/common/persistence/src/modules/postgresql-sync/modules/postgresql-merge/postgresql-merge.service.ts:110` |
| `PostgresqlMergeService.explain` | 3 | `PostgresMergeError.constructor`, `mergeFailedMessage`, `maskPostgresCredentials` | `projects/common/persistence/src/modules/postgresql-sync/modules/postgresql-merge/postgresql-merge.service.ts:191` |
| `PostgresqlMergeService.mergeTable` | 3 | `PostgresqlMergeService.map(…)`, `PostgresqlMergeService.filter(…)`, `PostgresqlMergeService.advanceSequences` | `projects/common/persistence/src/modules/postgresql-sync/modules/postgresql-merge/postgresql-merge.service.ts:221` |
| `PostgresqlPortForwardService.freePort` | 3 | `PostgresqlPortForwardService.anonymous`, `PostgresqlPortForwardService.anonymous`, `PostgresPortForwardError.constructor` | `projects/common/persistence/src/modules/postgresql-sync/modules/postgresql-port-forward/postgresql-port-forward.service.ts:47` |
| `PostgresqlPortForwardService.readRole` | 3 | `PostgresqlPortForwardService.anonymous`, `PostgresPortForwardError.constructor`, `secretUnreadableMessage` | `projects/common/persistence/src/modules/postgresql-sync/modules/postgresql-port-forward/postgresql-port-forward.service.ts:92` |
| `PostgresqlSyncCommand.plan` | 3 | `PostgresqlSyncOptionsError.constructor`, `PostgresqlSyncCommand.map(…)`, `PostgresqlSyncCommand.localOf` | `projects/common/persistence/src/modules/postgresql-sync/postgresql-sync.command.ts:65` |
| `resolveGraphOutputs` | 3 | `RenderOptionsError.constructor`, `renderOptionsOutputSameFileMessage`, `checkOutputFile` | `projects/common/persistence/src/modules/render/modules/render-options/render-options-outputs.utilities.ts:47` |
| `writeGraphOutputs` | 3 | `map(…)`, `RenderOptionsError.constructor`, `renderOptionsOutputExistsMessage` | `projects/common/persistence/src/modules/render/modules/render-options/render-options-outputs.utilities.ts:75` |
| `parseGraphDrawing` | 3 | `parseGraphDiagram`, `parseGraphFields`, `positiveIntegerFlag` | `projects/common/persistence/src/modules/render/modules/render-options/render-options.utilities.ts:60` |
| `parseGraphPaging` | 3 | `map(…)`, `positiveIntegerFlag`, `RenderOptionsError.constructor` | `projects/common/persistence/src/modules/render/modules/render-options/render-options.utilities.ts:126` |
| `edgeTable` | 3 | `escapeName`, `map(…)`, `columnOf` | `projects/common/persistence/src/modules/render/modules/render-edges/render-edges-readers.utilities.ts:31` |
| `RenderCommand.dryRun` | 3 | `RenderEntitiesService.resolveFiles`, `graphDrawDryRunMessages`, `graphOutputDryRunMessages` | `projects/common/persistence/src/modules/render/modules/render-command/render-command.command.ts:73` |
| `buildTreeGraph` | 3 | `map(…)`, `map(…)`, `flatMap(…)` | `projects/common/persistence/src/modules/render/modules/render-trees/render-trees.utilities.ts:24` |
| `flatMap(…)` | 3 | `map(…)`, `filter(…)`, `parentIdsOf` | `projects/common/persistence/src/modules/render/modules/render-trees/render-trees.utilities.ts:44` |
| `subtreeIds` | 3 | `map(…)`, `flatMap(…)`, `childrenByParent` | `projects/common/persistence/src/modules/render/modules/render-trees/render-trees.utilities.ts:303` |
| `flatMap(…)` | 3 | `map(…)`, `filter(…)`, `parentIdsOf` | `projects/common/persistence/src/modules/render/modules/render-trees/render-trees.utilities.ts:308` |
| `parentKeySql` | 3 | `firstParentSql`, `escapeName`, `requireTreeMetadata` | `projects/common/persistence/src/modules/render/modules/render-trees/render-trees-sql.utilities.ts:141` |
| `RenderTreesService.sortsOf` | 3 | `RenderTreesService.some(…)`, `RenderTreesService.some(…)`, `RenderTreesService.map(…)` | `projects/common/persistence/src/modules/render/modules/render-trees/render-trees.service.ts:39` |
| `TypeormMigrationSqlExtractorService.migrationFiles` | 3 | `TypeormMigrationSqlExtractorService.singleMigrationFile`, `TypeormMigrationSqlExtractorService.sortedMigrationEntries`, `TypeormMigrationSqlExtractorService.map(…)` | `projects/common/persistence/src/modules/typeorm-migration-sql/typeorm-migration-sql-extractor.service.ts:93` |
| `generatedEntitiesOf` | 2 | `filter(…)`, `withGeneratedEdges` | `projects/common/persistence/src/modules/render/modules/render-entities/render-entities-generated.utilities.ts:55` |
| `assertSingleGeneration` | 2 | `RenderEntitiesEdgeError.constructor`, `renderEntitiesEdgeKindsMessage` | `projects/common/persistence/src/modules/render/modules/render-entities/render-entities-generated.utilities.ts:187` |
| `edgeEndpoints` | 2 | `singleKey`, `endpointOf` | `projects/common/persistence/src/modules/render/modules/render-entities/render-entities-generated.utilities.ts:271` |
| `resolveNodes` | 2 | `RenderEntitiesEdgeError.constructor`, `renderEntitiesGeneratedNodesMessage` | `projects/common/persistence/src/modules/render/modules/render-entities/render-entities-generated.utilities.ts:423` |
| `derivedTable` | 2 | `map(…)`, `map(…)` | `projects/common/persistence/src/modules/postgresql-erd/postgresql-erd-metadata.utilities.ts:53` |
| `findNeighborhoods` | 2 | `groupMembers`, `neighborhoodTitle` | `projects/common/persistence/src/modules/render/modules/render-mermaid/render-mermaid-sections.utilities.ts:32` |
| `groupMembers` | 2 | `map(…)`, `findGroup` | `projects/common/persistence/src/modules/render/modules/render-mermaid/render-mermaid-sections.utilities.ts:160` |
| `pageParts` | 2 | `markdownText`, `fencedBlock` | `projects/common/persistence/src/modules/render/modules/render-mermaid/render-mermaid-sections.utilities.ts:217` |
| `connectTables` | 2 | `tableOf`, `groupOf` | `projects/common/persistence/src/modules/postgresql-erd/postgresql-erd-sections.utilities.ts:40` |
| `renderPostgresqlErdModel` | 2 | `flatMap(…)`, `map(…)` | `projects/common/persistence/src/modules/postgresql-erd/postgresql-erd.utilities.ts:96` |
| `renderEntityDefinition` | 2 | `renderMermaidEntityName`, `map(…)` | `projects/common/persistence/src/modules/postgresql-erd/postgresql-erd.utilities.ts:421` |
| `renderRelationship` | 2 | `renderMermaidEntityName`, `renderMermaidLabel` | `projects/common/persistence/src/modules/postgresql-erd/postgresql-erd.utilities.ts:457` |
| `PostgresqlErdCommand.staleFiles` | 2 | `PostgresqlErdCommand.map(…)`, `PostgresqlErdCommand.filter(…)` | `projects/common/persistence/src/modules/postgresql-erd/postgresql-erd.command.ts:82` |
| `openDataSource` | 2 | `runMigrationsLocked`, `catch(…)` | `projects/common/persistence/src/modules/postgresql/postgresql.utilities.ts:77` |
| `postgresConnection` | 2 | `postgresEnvironmentKey`, `postgresSettingsSchema` | `projects/common/persistence/src/modules/postgresql/postgresql.utilities.ts:102` |
| `createGraphDataSource` | 2 | `postgresDataSourceOptions`, `withGeneratedEdges` | `projects/common/persistence/src/modules/render/modules/render-entities/render-entities.utilities.ts:54` |
| `DirectedAcyclicGraph` | 2 | `declareGraph`, `generatedNamesOf` | `projects/common/persistence/src/modules/render/modules/render-entities/render-entities.utilities.ts:67` |
| `Graph` | 2 | `declareGraph`, `generatedNamesOf` | `projects/common/persistence/src/modules/render/modules/render-entities/render-entities.utilities.ts:147` |
| `importEntityClasses` | 2 | `isRecord`, `filter(…)` | `projects/common/persistence/src/modules/render/modules/render-entities/render-entities.utilities.ts:180` |
| `listGraphEdgeEntities` | 2 | `generatedEdgeOf`, `edgeDeclarationsOf` | `projects/common/persistence/src/modules/render/modules/render-entities/render-entities.utilities.ts:200` |
| `resolveEntityFiles` | 2 | `RenderEntitiesError.constructor`, `renderEntitiesGlobMessage` | `projects/common/persistence/src/modules/render/modules/render-entities/render-entities.utilities.ts:248` |
| `fileTreeLines` | 2 | `placeNodes`, `drawNode` | `projects/common/persistence/src/modules/render/modules/render-mermaid/render-mermaid-file-tree.utilities.ts:91` |
| `placeNodes` | 2 | `linkNodes`, `place` | `projects/common/persistence/src/modules/render/modules/render-mermaid/render-mermaid-file-tree.utilities.ts:148` |
| `flowchartContext` | 2 | `declareNodes`, `sharedNodes` | `projects/common/persistence/src/modules/render/modules/render-mermaid/render-mermaid-flowchart.utilities.ts:78` |
| `declareNodes` | 2 | `escapeMermaidText`, `nodeDetail` | `projects/common/persistence/src/modules/render/modules/render-mermaid/render-mermaid-flowchart.utilities.ts:91` |
| `flowchartText` | 2 | `styledNodes`, `map(…)` | `projects/common/persistence/src/modules/render/modules/render-mermaid/render-mermaid-flowchart.utilities.ts:150` |
| `subgraphLines` | 2 | `escapeMermaidText`, `map(…)` | `projects/common/persistence/src/modules/render/modules/render-mermaid/render-mermaid-flowchart.utilities.ts:264` |
| `trailsOf` | 2 | `incidentEdges`, `walkTrail` | `projects/common/persistence/src/modules/render/modules/render-mermaid/render-mermaid-flowchart.utilities.ts:301` |
| `limitWarnings` | 2 | `limitWarning`, `filter(…)` | `projects/common/persistence/src/modules/render/modules/render-mermaid/render-mermaid.utilities.ts:31` |
| `renderGraphMarkdown` | 2 | `fencedBlock`, `warningLines` | `projects/common/persistence/src/modules/render/modules/render-mermaid/render-mermaid.utilities.ts:40` |
| `groupWarnings` | 2 | `map(…)`, `limitWarnings` | `projects/common/persistence/src/modules/render/modules/render-mermaid/render-mermaid.utilities.ts:99` |
| `RenderMermaidService.render` | 2 | `renderGraphFileTree`, `renderGraphMermaid` | `projects/common/persistence/src/modules/render/modules/render-mermaid/render-mermaid.service.ts:33` |
| `parsePostgresDumpContents` | 2 | `describeEntry`, `dependencyIds` | `projects/common/persistence/src/modules/postgresql-utilities/postgresql-dump.utilities.ts:46` |
| `parsePostgresUri` | 2 | `PostgresUriError.constructor`, `postgresUriProblem` | `projects/common/persistence/src/modules/postgresql-utilities/postgresql-utilities.utilities.ts:70` |
| `PostgresqlUtilitiesService.list` | 2 | `PostgresqlUtilitiesService.run`, `parsePostgresDumpContents` | `projects/common/persistence/src/modules/postgresql-utilities/postgresql-utilities.service.ts:175` |
| `dryRunMessages` | 2 | `describePostgresContent`, `map(…)` | `projects/common/persistence/src/modules/postgresql-export/postgresql-export.constants.ts:54` |
| `dryRunMessages` | 2 | `describePostgresContent`, `map(…)` | `projects/common/persistence/src/modules/postgresql-import/postgresql-import.constants.ts:103` |
| `PostgresqlImportCommand.missing` | 2 | `dumpedTables`, `PostgresqlImportCommand.filter(…)` | `projects/common/persistence/src/modules/postgresql-import/postgresql-import.command.ts:98` |
| `PostgresqlMergeService.close` | 2 | `PostgresqlMergeService.map(…)`, `PostgresqlMergeService.filter(…)` | `projects/common/persistence/src/modules/postgresql-sync/modules/postgresql-merge/postgresql-merge.service.ts:94` |
| `PostgresqlMergeService.declareCursorSql` | 2 | `PostgresqlMergeService.map(…)`, `PostgresqlMergeService.map(…)` | `projects/common/persistence/src/modules/postgresql-sync/modules/postgresql-merge/postgresql-merge.service.ts:358` |
| `forwardFailureMessage` | 2 | `forwardTimeoutMessage`, `forwardExitedMessage` | `projects/common/persistence/src/modules/postgresql-sync/modules/postgresql-port-forward/postgresql-port-forward.constants.ts:66` |
| `PostgresqlTransferService.conclude` | 2 | `mergedTableMessage`, `transferDoneMessage` | `projects/common/persistence/src/modules/postgresql-sync/modules/postgresql-transfer/postgresql-transfer.service.ts:70` |
| `PostgresqlTransferService.connect` | 2 | `PostgresqlPortForwardService.open`, `PostgresqlTransferService.endpoint` | `projects/common/persistence/src/modules/postgresql-sync/modules/postgresql-transfer/postgresql-transfer.service.ts:85` |
| `PostgresqlSyncCommand.localOf` | 2 | `postgresConnection`, `PostgresqlSyncOptionsError.constructor` | `projects/common/persistence/src/modules/postgresql-sync/postgresql-sync.command.ts:50` |
| `PostgresqlSyncCommand.run` | 2 | `PostgresqlTransferService.run`, `PostgresqlSyncCommand.plan` | `projects/common/persistence/src/modules/postgresql-sync/postgresql-sync.command.ts:148` |
| `graphOutputDryRunMessages` | 2 | `map(…)`, `graphOutputPaths` | `projects/common/persistence/src/modules/render/modules/render-options/render-options-outputs.utilities.ts:23` |
| `parseGraphDiagram` | 2 | `RenderOptionsError.constructor`, `renderOptionsDiagramMessage` | `projects/common/persistence/src/modules/render/modules/render-options/render-options.utilities.ts:48` |
| `parseGraphFilter` | 2 | `RenderOptionsError.constructor`, `renderOptionsFilterSyntaxMessage` | `projects/common/persistence/src/modules/render/modules/render-options/render-options.utilities.ts:109` |
| `parseGraphRows` | 2 | `map(…)`, `map(…)` | `projects/common/persistence/src/modules/render/modules/render-options/render-options.utilities.ts:152` |
| `parseGraphSort` | 2 | `RenderOptionsError.constructor`, `renderOptionsSortSyntaxMessage` | `projects/common/persistence/src/modules/render/modules/render-options/render-options.utilities.ts:166` |
| `parseGraphSource` | 2 | `parsePostgresUri`, `maskPostgresCredentials` | `projects/common/persistence/src/modules/render/modules/render-options/render-options.utilities.ts:183` |
| `positiveIntegerFlag` | 2 | `RenderOptionsError.constructor`, `renderOptionsPositiveIntegerMessage` | `projects/common/persistence/src/modules/render/modules/render-options/render-options.utilities.ts:198` |
| `RenderService.readPages` | 2 | `RenderService.readEveryPage`, `RenderService.map(…)` | `projects/common/persistence/src/modules/render/render.service.ts:94` |
| `resolveGraphView` | 2 | `resolvePredicate`, `resolveOrder` | `projects/common/persistence/src/modules/render/modules/render-options/render-options-columns.utilities.ts:74` |
| `assertNamed` | 2 | `RenderOptionsError.constructor`, `renderOptionsUnknownColumnMessage` | `projects/common/persistence/src/modules/render/modules/render-options/render-options-columns.utilities.ts:127` |
| `resolveColumn` | 2 | `RenderOptionsError.constructor`, `renderOptionsUnknownColumnMessage` | `projects/common/persistence/src/modules/render/modules/render-options/render-options-columns.utilities.ts:163` |
| `resolvePredicate` | 2 | `resolveColumn`, `assertComparable` | `projects/common/persistence/src/modules/render/modules/render-options/render-options-columns.utilities.ts:195` |
| `graphColumns` | 2 | `graphColumnKind`, `escapeName` | `projects/common/persistence/src/modules/render/modules/render-options/render-options-reads.utilities.ts:15` |
| `stepFrame` | 2 | `leaveVertex`, `enterVertex` | `projects/common/persistence/src/modules/render/modules/render-edges/render-edges-cycles.utilities.ts:104` |
| `linksOf` | 2 | `link`, `map(…)` | `projects/common/persistence/src/modules/render/modules/render-edges/render-edges.utilities.ts:68` |
| `rootIds` | 2 | `map(…)`, `filter(…)` | `projects/common/persistence/src/modules/render/modules/render-edges/render-edges-limits.utilities.ts:113` |
| `walkParent` | 2 | `openChildren`, `edgeKey` | `projects/common/persistence/src/modules/render/modules/render-edges/render-edges-limits.utilities.ts:153` |
| `pickEdgeCandidate` | 2 | `namedEdges`, `drawnEdge` | `projects/common/persistence/src/modules/render/modules/render-entities/render-entities-edges.utilities.ts:43` |
| `RenderEntitiesService.assertColumns` | 2 | `assertGraphColumnNames`, `entityColumnNames` | `projects/common/persistence/src/modules/render/modules/render-entities/render-entities.service.ts:59` |
| `RenderEntitiesService.load` | 2 | `importEntityClasses`, `resolveEntityFiles` | `projects/common/persistence/src/modules/render/modules/render-entities/render-entities.service.ts:84` |
| `RenderEntitiesService.pickEdge` | 2 | `pickEdgeCandidate`, `edgeCandidates` | `projects/common/persistence/src/modules/render/modules/render-entities/render-entities.service.ts:89` |
| `RenderEntitiesService.pickTree` | 2 | `pickTreeCandidate`, `treeCandidates` | `projects/common/persistence/src/modules/render/modules/render-entities/render-entities.service.ts:109` |
| `RenderNodesService.labels` | 2 | `labelSql`, `readLabels` | `projects/common/persistence/src/modules/render/modules/render-nodes/render-nodes.service.ts:40` |
| `RenderOptionsService.tableName` | 2 | `RenderOptionsError.constructor`, `renderOptionsTableSchemaMessage` | `projects/common/persistence/src/modules/render/modules/render-options/render-options.service.ts:39` |
| `rankIds` | 2 | `selectPages`, `map(…)` | `projects/common/persistence/src/modules/render/modules/render-trees/render-trees-batches.utilities.ts:93` |
| `treeSql` | 2 | `parentKeySql`, `otherParentsSql` | `projects/common/persistence/src/modules/render/modules/render-trees/render-trees-sql.utilities.ts:21` |
| `fieldColumn` | 2 | `find(…)`, `escapeName` | `projects/common/persistence/src/modules/render/modules/render-trees/render-trees-sql.utilities.ts:75` |
| `column` | 2 | `escapeName`, `requireTreeMetadata` | `projects/common/persistence/src/modules/render/modules/render-trees/render-trees-sql.utilities.ts:115` |
| `TypeormMigrationSqlExtractorService.checkExtractedSql` | 2 | `TypeormMigrationSqlExtractorService.maybeFile`, `normalizeSql` | `projects/common/persistence/src/modules/typeorm-migration-sql/typeorm-migration-sql-extractor.service.ts:37` |
| `TypeormMigrationSqlExtractorService.childDirectories` | 2 | `TypeormMigrationSqlExtractorService.map(…)`, `TypeormMigrationSqlExtractorService.filter(…)` | `projects/common/persistence/src/modules/typeorm-migration-sql/typeorm-migration-sql-extractor.service.ts:55` |
| `TypeormMigrationSqlExtractorService.projectJsonPaths` | 2 | `TypeormMigrationSqlExtractorService.childDirectories`, `TypeormMigrationSqlExtractorService.catch(…)` | `projects/common/persistence/src/modules/typeorm-migration-sql/typeorm-migration-sql-extractor.service.ts:161` |
| `TypeormMigrationSqlCommand.run` | 2 | `TypeormMigrationSqlCommand.resolveMode`, `TypeormMigrationSqlCommand.synchronize` | `projects/common/persistence/src/modules/typeorm-migration-sql/typeorm-migration-sql.command.ts:108` |
| `edgeDeclarationsOf` | 1 | `classChain` | `projects/common/persistence/src/modules/render/modules/render-entities/render-entities-records.utilities.ts:30` |
| `edgePropertiesOf` | 1 | `classChain` | `projects/common/persistence/src/modules/render/modules/render-entities/render-entities-records.utilities.ts:45` |
| `generatedEdgeOf` | 1 | `classChain` | `projects/common/persistence/src/modules/render/modules/render-entities/render-entities-generated.utilities.ts:41` |
| `filter(…)` | 1 | `isGraphEntity` | `projects/common/persistence/src/modules/render/modules/render-entities/render-entities-generated.utilities.ts:58` |
| `GraphIncomingEdges` | 1 | `reverseRelation` | `projects/common/persistence/src/modules/render/modules/render-entities/render-entities-generated.utilities.ts:108` |
| `GraphOutgoingEdges` | 1 | `reverseRelation` | `projects/common/persistence/src/modules/render/modules/render-entities/render-entities-generated.utilities.ts:116` |
| `withGeneratedEdges` | 1 | `generatedEdgeOf` | `projects/common/persistence/src/modules/render/modules/render-entities/render-entities-generated.utilities.ts:126` |
| `recordEdge` | 1 | `edgeRecordOf` | `projects/common/persistence/src/modules/render/modules/render-entities/render-entities-generated.utilities.ts:343` |
| `registerEdge` | 1 | `copiedKeyOptions` | `projects/common/persistence/src/modules/render/modules/render-entities/render-entities-generated.utilities.ts:361` |
| `map(…)` | 1 | `derivedTable` | `projects/common/persistence/src/modules/postgresql-erd/postgresql-erd-metadata.utilities.ts:48` |
| `isListedOrInherited` | 1 | `some(…)` | `projects/common/persistence/src/modules/postgresql-erd/postgresql-erd-metadata.utilities.ts:81` |
| `withRelationTargets` | 1 | `isListedOrInherited` | `projects/common/persistence/src/modules/postgresql-erd/postgresql-erd-metadata.utilities.ts:93` |
| `packNeighborhoods` | 1 | `map(…)` | `projects/common/persistence/src/modules/render/modules/render-mermaid/render-mermaid-sections.utilities.ts:54` |
| `groupTitle` | 1 | `tableOf` | `projects/common/persistence/src/modules/postgresql-erd/postgresql-erd-sections.utilities.ts:107` |
| `indexTables` | 1 | `tableOf` | `projects/common/persistence/src/modules/postgresql-erd/postgresql-erd-sections.utilities.ts:125` |
| `isPostgresqlErdMarkdownCurrent` | 1 | `splicePostgresqlErdMarkdown` | `projects/common/persistence/src/modules/postgresql-erd/postgresql-erd.utilities.ts:32` |
| `map(…)` | 1 | `getEntityModel` | `projects/common/persistence/src/modules/postgresql-erd/postgresql-erd.utilities.ts:61` |
| `flatMap(…)` | 1 | `map(…)` | `projects/common/persistence/src/modules/postgresql-erd/postgresql-erd.utilities.ts:105` |
| `map(…)` | 1 | `renderRelationship` | `projects/common/persistence/src/modules/postgresql-erd/postgresql-erd.utilities.ts:106` |
| `appendAnchoredBlock` | 1 | `findLineBreak` | `projects/common/persistence/src/modules/postgresql-erd/postgresql-erd.utilities.ts:152` |
| `findAnchorIndexes` | 1 | `flatMap(…)` | `projects/common/persistence/src/modules/postgresql-erd/postgresql-erd.utilities.ts:166` |
| `findAnchorRange` | 1 | `findAnchorIndexes` | `projects/common/persistence/src/modules/postgresql-erd/postgresql-erd.utilities.ts:173` |
| `findLineBreak` | 1 | `find(…)` | `projects/common/persistence/src/modules/postgresql-erd/postgresql-erd.utilities.ts:227` |
| `map(…)` | 1 | `isEntityClass` | `projects/common/persistence/src/modules/postgresql-erd/postgresql-erd.utilities.ts:247` |
| `map(…)` | 1 | `getRelationTarget` | `projects/common/persistence/src/modules/postgresql-erd/postgresql-erd.utilities.ts:308` |
| `getEntityTargets` | 1 | `isEntityClass` | `projects/common/persistence/src/modules/postgresql-erd/postgresql-erd.utilities.ts:319` |
| `map(…)` | 1 | `renderColumn` | `projects/common/persistence/src/modules/postgresql-erd/postgresql-erd.utilities.ts:433` |
| `replaceAnchoredBlock` | 1 | `findLineBreak` | `projects/common/persistence/src/modules/postgresql-erd/postgresql-erd.utilities.ts:468` |
| `PostgresqlErdCommand.outputPaths` | 1 | `PostgresqlErdCommand.filter(…)` | `projects/common/persistence/src/modules/postgresql-erd/postgresql-erd.command.ts:45` |
| `PostgresqlErdCommand.plan` | 1 | `PostgresqlErdOptionsError.constructor` | `projects/common/persistence/src/modules/postgresql-erd/postgresql-erd.command.ts:52` |
| `PostgresqlErdService.readModel` | 1 | `readPostgresqlErdModel` | `projects/common/persistence/src/modules/postgresql-erd/postgresql-erd.service.ts:23` |
| `assertPostgresEnvironmentKeys` | 1 | `postgresEnvironmentKeys` | `projects/common/persistence/src/modules/postgresql/postgresql.utilities.ts:37` |
| `postgresDataSourceOptions` | 1 | `postgresSearchPathOption` | `projects/common/persistence/src/modules/postgresql/postgresql.utilities.ts:120` |
| `postgresEnvironment` | 1 | `postgresEnvironmentKey` | `projects/common/persistence/src/modules/postgresql/postgresql.utilities.ts:146` |
| `postgresEnvironmentKeys` | 1 | `postgresEnvironmentKey` | `projects/common/persistence/src/modules/postgresql/postgresql.utilities.ts:179` |
| `postgresSearchPathOption` | 1 | `assertUnquotedSchema` | `projects/common/persistence/src/modules/postgresql/postgresql.utilities.ts:212` |
| `postgresSetLocalSearchPath` | 1 | `assertUnquotedSchema` | `projects/common/persistence/src/modules/postgresql/postgresql.utilities.ts:222` |
| `runMigrationsLocked` | 1 | `postgresSetLocalSearchPath` | `projects/common/persistence/src/modules/postgresql/postgresql.utilities.ts:252` |
| `withGeneratedEntities` | 1 | `generatedEntitiesOf` | `projects/common/persistence/src/modules/postgresql/postgresql.utilities.ts:287` |
| `PostgresqlModule.dataSourceFactory` | 1 | `openDataSource` | `projects/common/persistence/src/modules/postgresql/postgresql.module.ts:37` |
| `entityColumnNames` | 1 | `isClass` | `projects/common/persistence/src/modules/render/modules/render-entities/render-entities.utilities.ts:81` |
| `GraphLabel` | 1 | `edgePropertyDecorator` | `projects/common/persistence/src/modules/render/modules/render-entities/render-entities.utilities.ts:157` |
| `GraphSource` | 1 | `edgePropertyDecorator` | `projects/common/persistence/src/modules/render/modules/render-entities/render-entities.utilities.ts:162` |
| `GraphTarget` | 1 | `edgePropertyDecorator` | `projects/common/persistence/src/modules/render/modules/render-entities/render-entities.utilities.ts:167` |
| `GraphWeight` | 1 | `edgePropertyDecorator` | `projects/common/persistence/src/modules/render/modules/render-entities/render-entities.utilities.ts:172` |
| `filter(…)` | 1 | `isEntityClass` | `projects/common/persistence/src/modules/render/modules/render-entities/render-entities.utilities.ts:188` |
| `flatMap(…)` | 1 | `find(…)` | `projects/common/persistence/src/modules/render/modules/render-entities/render-entities.utilities.ts:270` |
| `filter(…)` | 1 | `generatedEdgeOf` | `projects/common/persistence/src/modules/render/modules/render-entities/render-entities.utilities.ts:274` |
| `map(…)` | 1 | `entityTableName` | `projects/common/persistence/src/modules/render/modules/render-entities/render-entities.utilities.ts:279` |
| `anonymous` | 1 | `edgeRecordOf` | `projects/common/persistence/src/modules/render/modules/render-entities/render-entities.utilities.ts:303` |
| `isEntityClass` | 1 | `some(…)` | `projects/common/persistence/src/modules/render/modules/render-entities/render-entities.utilities.ts:314` |
| `drawNode` | 1 | `fileTreeText` | `projects/common/persistence/src/modules/render/modules/render-mermaid/render-mermaid-file-tree.utilities.ts:62` |
| `loneNodes` | 1 | `mention` | `projects/common/persistence/src/modules/render/modules/render-mermaid/render-mermaid-flowchart.utilities.ts:197` |
| `dumpedTables` | 1 | `flatMap(…)` | `projects/common/persistence/src/modules/postgresql-utilities/postgresql-dump.utilities.ts:21` |
| `missingDumpTables` | 1 | `map(…)` | `projects/common/persistence/src/modules/postgresql-utilities/postgresql-dump.utilities.ts:36` |
| `dependencyIds` | 1 | `filter(…)` | `projects/common/persistence/src/modules/postgresql-utilities/postgresql-dump.utilities.ts:106` |
| `describeEntry` | 1 | `tableEntry` | `projects/common/persistence/src/modules/postgresql-utilities/postgresql-dump.utilities.ts:114` |
| `quotePostgresTable` | 1 | `map(…)` | `projects/common/persistence/src/modules/postgresql-utilities/postgresql-truncate.utilities.ts:16` |
| `map(…)` | 1 | `quotePostgresTable` | `projects/common/persistence/src/modules/postgresql-utilities/postgresql-truncate.utilities.ts:32` |
| `postgresProcessEnvironment` | 1 | `filter(…)` | `projects/common/persistence/src/modules/postgresql-utilities/postgresql-utilities.utilities.ts:108` |
| `map(…)` | 1 | `describePostgresContent` | `projects/common/persistence/src/modules/postgresql-export/postgresql-export.constants.ts:65` |
| `PostgresqlExportCommand.logDryRun` | 1 | `dryRunMessages` | `projects/common/persistence/src/modules/postgresql-export/postgresql-export.command.ts:79` |
| `PostgresqlExportCommand.requireOption` | 1 | `PostgresqlExportOptionsError.constructor` | `projects/common/persistence/src/modules/postgresql-export/postgresql-export.command.ts:124` |
| `PostgresqlExportCommand.selectContent` | 1 | `PostgresqlExportOptionsError.constructor` | `projects/common/persistence/src/modules/postgresql-export/postgresql-export.command.ts:137` |
| `referencedTablesMessage` | 1 | `map(…)` | `projects/common/persistence/src/modules/postgresql-import/postgresql-import.constants.ts:84` |
| `map(…)` | 1 | `describePostgresContent` | `projects/common/persistence/src/modules/postgresql-import/postgresql-import.constants.ts:118` |
| `PostgresqlImportCommand.requireOption` | 1 | `PostgresqlImportOptionsError.constructor` | `projects/common/persistence/src/modules/postgresql-import/postgresql-import.command.ts:172` |
| `PostgresqlImportCommand.selectContent` | 1 | `PostgresqlImportOptionsError.constructor` | `projects/common/persistence/src/modules/postgresql-import/postgresql-import.command.ts:207` |
| `PostgresqlMergeService.advanceSequences` | 1 | `PostgresqlMergeService.quoteIdentifier` | `projects/common/persistence/src/modules/postgresql-sync/modules/postgresql-merge/postgresql-merge.service.ts:65` |
| `PostgresqlMergeService.open` | 1 | `PostgresqlMergeService.connect` | `projects/common/persistence/src/modules/postgresql-sync/modules/postgresql-merge/postgresql-merge.service.ts:275` |
| `PostgresqlMergeService.map(…)` | 1 | `PostgresqlMergeService.quoteIdentifier` | `projects/common/persistence/src/modules/postgresql-sync/modules/postgresql-merge/postgresql-merge.service.ts:363` |
| `PostgresqlMergeService.map(…)` | 1 | `PostgresqlMergeService.quoteIdentifier` | `projects/common/persistence/src/modules/postgresql-sync/modules/postgresql-merge/postgresql-merge.service.ts:364` |
| `PostgresqlMergeService.orderParentsFirst` | 1 | `PostgresqlMergeService.nextIndex` | `projects/common/persistence/src/modules/postgresql-sync/modules/postgresql-merge/postgresql-merge.service.ts:393` |
| `PostgresqlMergeService.map(…)` | 1 | `PostgresqlMergeService.quoteIdentifier` | `projects/common/persistence/src/modules/postgresql-sync/modules/postgresql-merge/postgresql-merge.service.ts:422` |
| `PostgresqlMergeService.map(…)` | 1 | `PostgresqlMergeService.quoteIdentifier` | `projects/common/persistence/src/modules/postgresql-sync/modules/postgresql-merge/postgresql-merge.service.ts:423` |
| `PostgresqlMergeService.map(…)` | 1 | `PostgresqlMergeService.quoteIdentifier` | `projects/common/persistence/src/modules/postgresql-sync/modules/postgresql-merge/postgresql-merge.service.ts:426` |
| `PostgresqlPortForwardService.anonymous` | 1 | `PostgresqlPortForwardService.close(…)` | `projects/common/persistence/src/modules/postgresql-sync/modules/postgresql-port-forward/postgresql-port-forward.service.ts:53` |
| `PostgresqlPortForwardService.guard` | 1 | `PostgresqlPortForwardService.map(…)` | `projects/common/persistence/src/modules/postgresql-sync/modules/postgresql-port-forward/postgresql-port-forward.service.ts:66` |
| `PostgresqlPortForwardService.anonymous` | 1 | `PostgresqlPortForwardService.execFile(…)` | `projects/common/persistence/src/modules/postgresql-sync/modules/postgresql-port-forward/postgresql-port-forward.service.ts:100` |
| `PostgresqlPortForwardService.stop` | 1 | `PostgresqlPortForwardService.anonymous` | `projects/common/persistence/src/modules/postgresql-sync/modules/postgresql-port-forward/postgresql-port-forward.service.ts:192` |
| `PostgresqlPortForwardService.anonymous` | 1 | `PostgresqlPortForwardService.once(…)` | `projects/common/persistence/src/modules/postgresql-sync/modules/postgresql-port-forward/postgresql-port-forward.service.ts:194` |
| `PostgresqlPortForwardService.close` | 1 | `PostgresqlPortForwardService.stop` | `projects/common/persistence/src/modules/postgresql-sync/modules/postgresql-port-forward/postgresql-port-forward.service.ts:218` |
| `PostgresqlTransferService.announce` | 1 | `transferStartMessage` | `projects/common/persistence/src/modules/postgresql-sync/modules/postgresql-transfer/postgresql-transfer.service.ts:61` |
| `graphOutputPaths` | 1 | `filter(…)` | `projects/common/persistence/src/modules/render/modules/render-options/render-options-outputs.utilities.ts:31` |
| `maskedError` | 1 | `maskPostgresCredentials` | `projects/common/persistence/src/modules/render/modules/render-options/render-options.utilities.ts:37` |
| `parseGraphFields` | 1 | `namedField` | `projects/common/persistence/src/modules/render/modules/render-options/render-options.utilities.ts:90` |
| `map(…)` | 1 | `positiveIntegerFlag` | `projects/common/persistence/src/modules/render/modules/render-options/render-options.utilities.ts:132` |
| `map(…)` | 1 | `parseGraphFilter` | `projects/common/persistence/src/modules/render/modules/render-options/render-options.utilities.ts:157` |
| `map(…)` | 1 | `parseGraphSort` | `projects/common/persistence/src/modules/render/modules/render-options/render-options.utilities.ts:158` |
| `requireGraphOptions` | 1 | `RenderOptionsError.constructor` | `projects/common/persistence/src/modules/render/modules/render-options/render-options.utilities.ts:215` |
| `graphDrawDryRunMessages` | 1 | `map(…)` | `projects/common/persistence/src/modules/render/render.constants.ts:10` |
| `RenderService.map(…)` | 1 | `graphRenderWroteMessage` | `projects/common/persistence/src/modules/render/render.service.ts:71` |
| `RenderService.readEveryPage` | 1 | `RenderService.map(…)` | `projects/common/persistence/src/modules/render/render.service.ts:75` |
| `assertGraphColumnNames` | 1 | `assertNamed` | `projects/common/persistence/src/modules/render/modules/render-options/render-options-columns.utilities.ts:30` |
| `filterClause` | 1 | `comparisonSql` | `projects/common/persistence/src/modules/render/modules/render-options/render-options-columns.utilities.ts:43` |
| `resolveOrder` | 1 | `resolveColumn` | `projects/common/persistence/src/modules/render/modules/render-options/render-options-columns.utilities.ts:184` |
| `truncationParts` | 1 | `truncationId` | `projects/common/persistence/src/modules/render/modules/render-mermaid/render-mermaid-truncations.utilities.ts:13` |
| `toSorted(…)` | 1 | `compareText` | `projects/common/persistence/src/modules/render/modules/render-edges/render-edges-cycles.utilities.ts:56` |
| `map(…)` | 1 | `modelEdge` | `projects/common/persistence/src/modules/render/modules/render-edges/render-edges.utilities.ts:29` |
| `map(…)` | 1 | `renderEdgesCycleMessage` | `projects/common/persistence/src/modules/render/modules/render-edges/render-edges.utilities.ts:35` |
| `graphLinks` | 1 | `linksOf` | `projects/common/persistence/src/modules/render/modules/render-edges/render-edges.utilities.ts:60` |
| `reachableFrom` | 1 | `childrenOf` | `projects/common/persistence/src/modules/render/modules/render-edges/render-edges.utilities.ts:93` |
| `distinctLinks` | 1 | `filter(…)` | `projects/common/persistence/src/modules/render/modules/render-edges/render-edges.utilities.ts:109` |
| `filter(…)` | 1 | `edgeKey` | `projects/common/persistence/src/modules/render/modules/render-edges/render-edges.utilities.ts:111` |
| `keepEdge` | 1 | `edgeKey` | `projects/common/persistence/src/modules/render/modules/render-edges/render-edges-limits.utilities.ts:79` |
| `walkEdges` | 1 | `flatMap(…)` | `projects/common/persistence/src/modules/render/modules/render-edges/render-edges-limits.utilities.ts:120` |
| `flatMap(…)` | 1 | `walkParent` | `projects/common/persistence/src/modules/render/modules/render-edges/render-edges-limits.utilities.ts:134` |
| `filter(…)` | 1 | `keepEdge` | `projects/common/persistence/src/modules/render/modules/render-edges/render-edges-limits.utilities.ts:212` |
| `map(…)` | 1 | `escapeName` | `projects/common/persistence/src/modules/render/modules/render-edges/render-edges-readers.utilities.ts:59` |
| `flatMap(…)` | 1 | `rowEdge` | `projects/common/persistence/src/modules/render/modules/render-edges/render-edges-readers.utilities.ts:99` |
| `tableNames` | 1 | `map(…)` | `projects/common/persistence/src/modules/render/modules/render-entities/render-entities-edges.utilities.ts:116` |
| `RenderEntitiesService.createDataSource` | 1 | `createGraphDataSource` | `projects/common/persistence/src/modules/render/modules/render-entities/render-entities.service.ts:68` |
| `RenderEntitiesService.describeEdge` | 1 | `getGraphEdgeMetadata` | `projects/common/persistence/src/modules/render/modules/render-entities/render-entities.service.ts:79` |
| `RenderEntitiesService.resolveFiles` | 1 | `resolveEntityFiles` | `projects/common/persistence/src/modules/render/modules/render-entities/render-entities.service.ts:168` |
| `joinedMetadata` | 1 | `find(…)` | `projects/common/persistence/src/modules/render/modules/render-nodes/render-nodes.utilities.ts:32` |
| `find(…)` | 1 | `some(…)` | `projects/common/persistence/src/modules/render/modules/render-nodes/render-nodes.utilities.ts:36` |
| `matchedAncestors` | 1 | `parentIdsOf` | `projects/common/persistence/src/modules/render/modules/render-trees/render-trees.utilities.ts:106` |
| `matchedSubtrees` | 1 | `parentIdsOf` | `projects/common/persistence/src/modules/render/modules/render-trees/render-trees.utilities.ts:128` |
| `walkTree` | 1 | `childrenToShow` | `projects/common/persistence/src/modules/render/modules/render-trees/render-trees.utilities.ts:330` |
| `otherParentsSql` | 1 | `firstParentSql` | `projects/common/persistence/src/modules/render/modules/render-trees/render-trees-sql.utilities.ts:136` |
| `TypeormMigrationSqlExtractorService.maybeFile` | 1 | `TypeormMigrationSqlExtractorService.catch(…)` | `projects/common/persistence/src/modules/typeorm-migration-sql/typeorm-migration-sql-extractor.service.ts:88` |
| `TypeormMigrationSqlExtractorService.sortedMigrationEntries` | 1 | `TypeormMigrationSqlExtractorService.filter(…)` | `projects/common/persistence/src/modules/typeorm-migration-sql/typeorm-migration-sql-extractor.service.ts:197` |
| `TypeormMigrationSqlExtractorService.sqlFromQueryCall` | 1 | `TypeormMigrationSqlExtractorService.sqlLiteral` | `projects/common/persistence/src/modules/typeorm-migration-sql/typeorm-migration-sql-extractor.service.ts:209` |
| `TypeormMigrationSqlExtractorService.statementsFromClass` | 1 | `TypeormMigrationSqlExtractorService.statementsFromMethod` | `projects/common/persistence/src/modules/typeorm-migration-sql/typeorm-migration-sql-extractor.service.ts:251` |
| `TypeormMigrationSqlExtractorService.visit` | 1 | `TypeormMigrationSqlExtractorService.sqlFromQueryCall` | `projects/common/persistence/src/modules/typeorm-migration-sql/typeorm-migration-sql-extractor.service.ts:282` |
| `TypeormMigrationSqlExtractorService.visit` | 1 | `TypeormMigrationSqlExtractorService.statementsFromClass` | `projects/common/persistence/src/modules/typeorm-migration-sql/typeorm-migration-sql-extractor.service.ts:304` |
| `TypeormMigrationSqlExtractorService.map(…)` | 1 | `TypeormMigrationSqlExtractorService.parsedProjectTarget` | `projects/common/persistence/src/modules/typeorm-migration-sql/typeorm-migration-sql-extractor.service.ts:452` |
| `TypeormMigrationSqlCommand.synchronize` | 1 | `TypeormMigrationSqlExtractorService.synchronize` | `projects/common/persistence/src/modules/typeorm-migration-sql/typeorm-migration-sql.command.ts:120` |

</details>
<!-- callidescope:end -->
