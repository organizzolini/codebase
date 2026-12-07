<!-- callidescope:start -->

## 🔬 Callidescope

Call stacks traced through `projects/common/persistence`, deepest first. Each frame shows what it takes, what it returns, and what its documentation says.

| Measure | Value |
| --- | --- |
| Callables | 871 |
| Files | 142 |
| Calls traced | 1005 |
| Call stacks | 48 |
| Deepest stack | 7 |
| Stacks through recursion | 0 |
| Unfollowable calls | 70 |

### Limits

What this project is judged against, as declared in its own `callidescope.config.ts`.

| Limit | Value |
| --- | --- |
| `maximumCallableDepth` | 7 |
| `maximumCallableBreadth` | 7 |

### Call stacks (depth)

**1. `PostgresqlErdCommand.run`** — depth ≥ 7 · decorated-method

```text
🚀 PostgresqlErdCommand.run(…): Promise<void> [projects/common/persistence/src/modules/postgresql-erd/postgresql-erd.command.ts:142]
   ↳ Generates selected outputs, or checks them without writing.
  └─> PostgresqlErdService.readModel(fileGlobs: string[]): Promise<PostgresqlErdModel> [projects/common/persistence/src/modules/postgresql-erd/postgresql-erd.service.ts:330]
     ↳ Imports matched files and returns validated entity metadata, adding external relation targets as name-only entities.
    └─> PostgresqlErdService.map(…)(…): { columns: { name: string; nullable: boolean; primaryKey: boolean; type: string; }[]; name: string; relations: { cardinality: "one-to-one" | "one-to-many" | "many-to-one" | "many-to-many"; name: string; target: string; }[]; tableName: string; kind?: "view" | ... 3 more ... | undefined; } [projects/common/persistence/src/modules/postgresql-erd/postgresql-erd.service.ts:346]
      └─> PostgresqlErdService.getEntityModel(…): { columns: { name: string; nullable: boolean; primaryKey: boolean; type: string; }[]; name: string; relations: { cardinality: "one-to-one" | "one-to-many" | "many-to-one" | "many-to-many"; name: string; target: string; }[]; tableName: string; kind?: "view" | ... 3 more ... | undefined; } [projects/common/persistence/src/modules/postgresql-erd/postgresql-erd.service.ts:142]
         ↳ Builds one entity record from TypeORM's decorator metadata.
        └─> PostgresqlErdService.getEntityColumns(…): { name: string; nullable: boolean; primaryKey: boolean; type: string; }[] [projects/common/persistence/src/modules/postgresql-erd/postgresql-erd.service.ts:101]
           ↳ Reads column options or emitted property types across an entity's bases.
          └─> PostgresqlErdService.map(…)(…): { name: string; nullable: boolean; primaryKey: boolean; type: string; } [projects/common/persistence/src/modules/postgresql-erd/postgresql-erd.service.ts:112]
            └─> PostgresqlErdService.isEntityClass(value: unknown): value is PostgresqlErdEntityClass [projects/common/persistence/src/modules/postgresql-erd/postgresql-erd.service.ts:252]
               ↳ Narrows decorator targets to class constructors.
```

**2. `PostgresqlImportCommand.run`** — depth ≥ 7 · decorated-method

```text
🚀 PostgresqlImportCommand.run(…): Promise<void> [projects/common/persistence/src/modules/postgresql-import/postgresql-import.command.ts:346]
   ↳ Checks the dump, applies any `--clean`, then restores the tables in one transaction. `--dry-run` stops before any…
  └─> PostgresqlImportCommand.truncate(…): Promise<boolean> [projects/common/persistence/src/modules/postgresql-import/postgresql-import.command.ts:235]
     ↳ Empties the plan's tables before a `--clean --data` restore, unless `--ddl` drops and recreates them.
    └─> PostgresqlUtilitiesService.truncate({ connection, tables, }: PostgresTruncateOptions): Promise<void> [projects/common/persistence/src/modules/postgresql-utilities/postgresql-utilities.service.ts:288]
       ↳ Empties tables through the `pg` driver, since `pg_restore` cannot do data-only restores. Commits on its own.
      └─> PostgresqlUtilitiesService.truncatePostgresTables(query: PostgresQuery, tables: readonly string[]): Promise<void> [projects/common/persistence/src/modules/postgresql-utilities/postgresql-utilities.service.ts:318]
         ↳ Empties exactly `tables` in one `TRUNCATE` without `CASCADE`, which fails if an outside table references them.
        └─> PostgresqlUtilitiesService.map(…)(table: string): string [projects/common/persistence/src/modules/postgresql-utilities/postgresql-utilities.service.ts:322]
          └─> PostgresqlTablesService.quotePostgresTable(table: string): string [projects/common/persistence/src/modules/postgresql-utilities/modules/postgresql-tables/postgresql-tables.service.ts:43]
             ↳ Quotes a schema-qualified `table` as `"schema"."table"`, doubling any quote inside either part.
            └─> PostgresqlTablesService.map(…)(part: string): string [projects/common/persistence/src/modules/postgresql-utilities/modules/postgresql-tables/postgresql-tables.service.ts:46]
```

**3. `PostgresqlSyncCommand.run`** — depth ≥ 7 · decorated-method

```text
🚀 PostgresqlSyncCommand.run(…): Promise<void> [projects/common/persistence/src/modules/postgresql-sync/postgresql-sync.command.ts:148]
   ↳ Syncs the project's tables from the source to the target.
  └─> PostgresqlTransferService.run(plan: PostgresqlTransferPlan): Promise<void> [projects/common/persistence/src/modules/postgresql-sync/modules/postgresql-transfer/postgresql-transfer.service.ts:194]
     ↳ Syncs the plan's tables from source to target, closing the forward however it ends.
    └─> PostgresqlTransferService.connect(plan: PostgresqlTransferPlan): Promise<PostgresqlTransferSession> [projects/common/persistence/src/modules/postgresql-sync/modules/postgresql-transfer/postgresql-transfer.service.ts:86]
       ↳ Opens the forward, then reads the source and target as the plan names them.
      └─> PostgresqlPortForwardService.open({ project, }: PostgresqlPortForwardOptions): Promise<PostgresqlPortForward> [projects/common/persistence/src/modules/postgresql-sync/modules/postgresql-port-forward/postgresql-port-forward.service.ts:209]
         ↳ Opens a forward to the cluster's Postgres, which the caller closes; it also stops at process exit.
        └─> PostgresqlPortForwardService.readRole(project: string): Promise<Pick<PostgresUriConnection, "password" | "username">> [projects/common/persistence/src/modules/postgresql-sync/modules/postgresql-port-forward/postgresql-port-forward.service.ts:92]
           ↳ The role in the `<project>-postgres` Secret.
          └─> PostgresqlPortForwardService.anonymous(…): void [projects/common/persistence/src/modules/postgresql-sync/modules/postgresql-port-forward/postgresql-port-forward.service.ts:100]
            └─> PostgresqlPortForwardService.execFile(…)(failure: ExecException | null, output: string, errorOutput: string): void [projects/common/persistence/src/modules/postgresql-sync/modules/postgresql-port-forward/postgresql-port-forward.service.ts:112]
```

<details>
<summary>45 more call stacks</summary>

**4. `TypeormMigrationSqlCommand.run`** — depth 7 · decorated-method

```text
🚀 TypeormMigrationSqlCommand.run(…): Promise<void> [projects/common/persistence/src/modules/typeorm-migration-sql/typeorm-migration-sql.command.ts:108]
   ↳ Runs the typeorm-migration-sql sync command in check or write mode.
  └─> TypeormMigrationSqlCommand.synchronize(…): Promise<boolean> [projects/common/persistence/src/modules/typeorm-migration-sql/typeorm-migration-sql.command.ts:120]
     ↳ Checks or writes extracted migration SQL and reports success without exiting.
    └─> TypeormMigrationSqlExtractorService.synchronize(…): Promise<boolean> [projects/common/persistence/src/modules/typeorm-migration-sql/typeorm-migration-sql-extractor.service.ts:410]
       ↳ Synchronizes extracted SQL in check or write mode.
      └─> TypeormMigrationSqlExtractorService.targets(…): Promise<TypeormMigrationProjectTarget[]> [projects/common/persistence/src/modules/typeorm-migration-sql/typeorm-migration-sql-extractor.service.ts:465]
         ↳ Every configured migration target in the workspace or one explicit target.
        └─> TypeormMigrationSqlExtractorService.projectJsonPaths(): Promise<string[]> [projects/common/persistence/src/modules/typeorm-migration-sql/typeorm-migration-sql-extractor.service.ts:162]
           ↳ Every project.json one or two levels under the workspace projects/ directory.
          └─> TypeormMigrationSqlExtractorService.childDirectories(directoryPath: string): Promise<string[]> [projects/common/persistence/src/modules/typeorm-migration-sql/typeorm-migration-sql-extractor.service.ts:56]
             ↳ Full paths of the directories directly inside one directory.
            └─> TypeormMigrationSqlExtractorService.map(…)(entry: Dirent<string>): string [projects/common/persistence/src/modules/typeorm-migration-sql/typeorm-migration-sql-extractor.service.ts:60]
```

**5. `findAncestorsTree`** — depth ≥ 7 · orphan-root

```text
🚀 findAncestorsTree(…): Promise<GraphAncestorsTree<Node>> [projects/common/persistence/src/modules/graph-repository/graph-repository.utilities.ts:382]
  └─> tree(…): Promise<Shape> [projects/common/persistence/src/modules/graph-repository/graph-repository.utilities.ts:404]
     ↳ `node` with what `step` reaches nested beneath it, a node under several parents once under each, a cycle ended.
    └─> find(…): Promise<Node[]> [projects/common/persistence/src/modules/graph-repository/graph-repository.utilities.ts:143]
       ↳ Every node `step` reaches from `nodes`, themselves included.
      └─> walk(…): SelectQueryBuilder<Node> [projects/common/persistence/src/modules/graph-repository/graph-repository.utilities.ts:435]
         ↳ A query of the nodes `step` reaches from `nodes`, themselves included.
        └─> keysOf(…): GraphKey[] [projects/common/persistence/src/modules/graph-repository/graph-repository.utilities.ts:185]
           ↳ The keys of one node, a key, or a list of either.
          └─> map(…)(node: GraphKey | Node): GraphKey [projects/common/persistence/src/modules/graph-repository/graph-repository.utilities.ts:190]
            └─> keyOf(…): GraphKey [projects/common/persistence/src/modules/graph-repository/graph-repository.utilities.ts:174]
               ↳ The key of a node row or of a key.
```

**6. `findDescendantsTree`** — depth ≥ 7 · orphan-root

```text
🚀 findDescendantsTree(…): Promise<GraphDescendantsTree<Node>> [projects/common/persistence/src/modules/graph-repository/graph-repository.utilities.ts:390]
  └─> tree(…): Promise<Shape> [projects/common/persistence/src/modules/graph-repository/graph-repository.utilities.ts:404]
     ↳ `node` with what `step` reaches nested beneath it, a node under several parents once under each, a cycle ended.
    └─> find(…): Promise<Node[]> [projects/common/persistence/src/modules/graph-repository/graph-repository.utilities.ts:143]
       ↳ Every node `step` reaches from `nodes`, themselves included.
      └─> walk(…): SelectQueryBuilder<Node> [projects/common/persistence/src/modules/graph-repository/graph-repository.utilities.ts:435]
         ↳ A query of the nodes `step` reaches from `nodes`, themselves included.
        └─> keysOf(…): GraphKey[] [projects/common/persistence/src/modules/graph-repository/graph-repository.utilities.ts:185]
           ↳ The keys of one node, a key, or a list of either.
          └─> map(…)(node: GraphKey | Node): GraphKey [projects/common/persistence/src/modules/graph-repository/graph-repository.utilities.ts:190]
            └─> keyOf(…): GraphKey [projects/common/persistence/src/modules/graph-repository/graph-repository.utilities.ts:174]
               ↳ The key of a node row or of a key.
```

**7. `GraphRepositoryService.create`** — depth ≥ 7 · orphan-root

```text
🚀 GraphRepositoryService.create<Node extends ObjectLiteral>(entity: EntityTarget<Node>): GraphRepository<Node> [projects/common/persistence/src/modules/graph-repository/graph-repository.service.ts:28]
   ↳ The repository of `entity` on the application's data source, with the walks added.
  └─> createGraphRepository(…): GraphRepository<Node> [projects/common/persistence/src/modules/graph-repository/graph-repository.utilities.ts:49]
     ↳ A `@Graph` node entity's repository with `TreeRepository`'s walks, plus `getParents`, `getChildren`, `getSiblings` and…
    └─> getGraphEdgeMetadata(source: GraphEntity): GraphEdgeMetadata [projects/common/persistence/src/modules/render/modules/render-entities/render-entities.utilities.ts:130]
       ↳ Describes `source` by its decorators, or its generated edge's.
      └─> requiredEdgeProperty(entity: GraphEntity, role: GraphEdgeRole): string [projects/common/persistence/src/modules/render/modules/render-entities/render-entities.utilities.ts:331]
         ↳ The one property under `role`, which an edge must have.
        └─> singleEdgeProperty(entity: GraphEntity, role: GraphEdgeRole): string | undefined [projects/common/persistence/src/modules/render/modules/render-entities/render-entities-records.utilities.ts:82]
           ↳ The one property under `role`, or `undefined` when none is marked.
          └─> edgePropertiesOf(entity: GraphEntity, role: GraphEdgeRole): string[] [projects/common/persistence/src/modules/render/modules/render-entities/render-entities-records.utilities.ts:45]
             ↳ The property names marked under `role` up the class chain, nearest class first and without repeats, so a redeclared…
            └─> classChain(entity: GraphEntity): object[] [projects/common/persistence/src/modules/render/modules/render-entities/render-entities-records.utilities.ts:17]
               ↳ `entity` and each class it extends, nearest first, up to the first class with no base.
```

**8. `GraphRepositoryModule.useFactory`** — depth ≥ 7 · orphan-root

```text
🚀 GraphRepositoryModule.useFactory(dataSource: DataSource): GraphRepository<object> [projects/common/persistence/src/modules/graph-repository/graph-repository.module.ts:33]
  └─> createGraphRepository(…): GraphRepository<Node> [projects/common/persistence/src/modules/graph-repository/graph-repository.utilities.ts:49]
     ↳ A `@Graph` node entity's repository with `TreeRepository`'s walks, plus `getParents`, `getChildren`, `getSiblings` and…
    └─> getGraphEdgeMetadata(source: GraphEntity): GraphEdgeMetadata [projects/common/persistence/src/modules/render/modules/render-entities/render-entities.utilities.ts:130]
       ↳ Describes `source` by its decorators, or its generated edge's.
      └─> requiredEdgeProperty(entity: GraphEntity, role: GraphEdgeRole): string [projects/common/persistence/src/modules/render/modules/render-entities/render-entities.utilities.ts:331]
         ↳ The one property under `role`, which an edge must have.
        └─> singleEdgeProperty(entity: GraphEntity, role: GraphEdgeRole): string | undefined [projects/common/persistence/src/modules/render/modules/render-entities/render-entities-records.utilities.ts:82]
           ↳ The one property under `role`, or `undefined` when none is marked.
          └─> edgePropertiesOf(entity: GraphEntity, role: GraphEdgeRole): string[] [projects/common/persistence/src/modules/render/modules/render-entities/render-entities-records.utilities.ts:45]
             ↳ The property names marked under `role` up the class chain, nearest class first and without repeats, so a redeclared…
            └─> classChain(entity: GraphEntity): object[] [projects/common/persistence/src/modules/render/modules/render-entities/render-entities-records.utilities.ts:17]
               ↳ `entity` and each class it extends, nearest first, up to the first class with no base.
```

**9. `PostgresqlErdRenderService.isPostgresqlErdMarkdownCurrent`** — depth ≥ 7 · orphan-root

```text
🚀 PostgresqlErdRenderService.isPostgresqlErdMarkdownCurrent(content: string, model: PostgresqlErdModel): boolean [projects/common/persistence/src/modules/postgresql-erd/modules/postgresql-erd-render/postgresql-erd-render.service.ts:188]
   ↳ Returns whether the current markdown exactly matches the generated block.
  └─> PostgresqlErdRenderService.splicePostgresqlErdMarkdown(content: string | undefined, model: PostgresqlErdModel): string [projects/common/persistence/src/modules/postgresql-erd/modules/postgresql-erd-render/postgresql-erd-render.service.ts:239]
     ↳ Splices a fenced Mermaid diagram into its marker block, or appends the block when the markdown has no anchors.
    └─> PostgresqlErdRenderService.renderPostgresqlErdSections(…)(…): string [projects/common/persistence/src/modules/postgresql-erd/modules/postgresql-erd-render/postgresql-erd-render.service.ts:246]
      └─> PostgresqlErdRenderService.renderPostgresqlErdModel(model: PostgresqlErdModel): string [projects/common/persistence/src/modules/postgresql-erd/modules/postgresql-erd-render/postgresql-erd-render.service.ts:196]
         ↳ Renders the validated model as Mermaid ER diagram source.
        └─> PostgresqlErdRenderService.renderEntityDefinition(entity: PostgresqlErdEntityDetails): string [projects/common/persistence/src/modules/postgresql-erd/modules/postgresql-erd-render/postgresql-erd-render.service.ts:124]
           ↳ Renders the attribute block for a full entity record.
          └─> PostgresqlErdRenderService.map(…)(…): string [projects/common/persistence/src/modules/postgresql-erd/modules/postgresql-erd-render/postgresql-erd-render.service.ts:136]
            └─> PostgresqlErdRenderService.renderColumn(column: PostgresqlErdEntityDetails["columns"][number]): string [projects/common/persistence/src/modules/postgresql-erd/modules/postgresql-erd-render/postgresql-erd-render.service.ts:106]
               ↳ Adds Mermaid's key marker and explicit nullability comment to one column.
```

**10. `RenderCommand.run`** — depth ≥ 7 · orphan-root

```text
🚀 RenderCommand.run(_passedParameters: string[], options: GraphCommandOptions): Promise<void> [projects/common/persistence/src/modules/render/modules/render-command/render-command.command.ts:136]
   ↳ Validates the options, then draws the picked entity. `--dry-run` stops after the entity files resolve, before any…
  └─> RenderEntitiesService.prepareTree(plan: GraphPlan): Promise<GraphTreeTarget> [projects/common/persistence/src/modules/render/modules/render-entities/render-entities.service.ts:262]
     ↳ Imports the entities, picks the `@Tree` entity to draw, and checks its columns, before any connection opens.
    └─> RenderEntitiesService.load(globs: readonly string[]): Promise<GraphEntity[]> [projects/common/persistence/src/modules/render/modules/render-entities/render-entities.service.ts:192]
       ↳ Imports the files the globs name and returns the entity classes they define.
      └─> importEntityClasses(files: readonly string[]): Promise<GraphEntity[]> [projects/common/persistence/src/modules/render/modules/render-entities/render-entities.utilities.ts:180]
         ↳ The entity classes `files` define, imported through the module loader, whose swc hook compiles TypeScript.
        └─> filter(…)(value: unknown): value is GraphEntity [projects/common/persistence/src/modules/render/modules/render-entities/render-entities.utilities.ts:188]
          └─> isEntityClass(value: unknown): value is GraphEntity [projects/common/persistence/src/modules/render/modules/render-entities/render-entities.utilities.ts:316]
             ↳ Whether `value` is a class carrying `@Entity`, which TypeORM registers.
            └─> some(…)(table: TableMetadataArgs): boolean [projects/common/persistence/src/modules/render/modules/render-entities/render-entities.utilities.ts:318]
```

**11. `RenderCommand.read`** — depth ≥ 7 · orphan-root

```text
🚀 RenderCommand.read(paging: GraphPaging | undefined): Promise<GraphModel> [projects/common/persistence/src/modules/render/modules/render-command/render-command.command.ts:158]
  └─> RenderEdgesService.load(…): Promise<GraphModel> [projects/common/persistence/src/modules/render/modules/render-edges/render-edges.service.ts:361]
     ↳ Reads a `@DirectedAcyclicGraph` entity's edges as a graph, filtered, sorted, paged, then capped.
    └─> RenderEdgesService.loadEdgesGraph(…): Promise<GraphModel> [projects/common/persistence/src/modules/render/modules/render-edges/render-edges.service.ts:158]
       ↳ Reads the edges `view` keeps, batch by batch, as a graph. NULL endpoints are warned about and not drawn.
      └─> RenderEdgesLinksService.buildEdgeGraph(…): GraphModel [projects/common/persistence/src/modules/render/modules/render-edges/modules/render-edges-links/render-edges-links.service.ts:89]
         ↳ Builds nodes in first-seen order; a directed graph's roots are unpointed-at nodes, a `@Graph` then roots unreached…
        └─> RenderEdgesLinksService.distinctLinks(rows: readonly GraphEdgesEdge[]): GraphEdgesEdge[] [projects/common/persistence/src/modules/render/modules/render-edges/modules/render-edges-links/render-edges-links.service.ts:31]
           ↳ An undirected link's first row in sort order; a row naming the same link from its other end is dropped.
          └─> RenderEdgesLinksService.filter(…)({ source, target }: GraphEdgesEdge): boolean [projects/common/persistence/src/modules/render/modules/render-edges/modules/render-edges-links/render-edges-links.service.ts:33]
            └─> RenderEdgesLinksService.edgeKey(directed: boolean, source: string, target: string): string [projects/common/persistence/src/modules/render/modules/render-edges/modules/render-edges-links/render-edges-links.service.ts:119]
               ↳ A key naming an edge: undirected, it is the same from either end.
```

**12. `createDataSource`** — depth 6 · orphan-root

```text
🚀 createDataSource(…): DataSource [projects/common/persistence/src/modules/postgresql/postgresql.utilities.ts:61]
   ↳ The `DataSource` a project's TypeORM command-line entry exports, built from the same options as…
  └─> withGeneratedEntities(…): NonNullable<MixedList<string | Function | EntitySchema<any>> | undefined> [projects/common/persistence/src/modules/postgresql/postgresql.utilities.ts:306]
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

**13. `anonymous`** — depth ≥ 6 · orphan-root

```text
🚀 anonymous(target: object): void [projects/common/persistence/src/modules/render/modules/render-entities/render-entities.utilities.ts:295]
  └─> generateEdgeEntity(…): GraphGeneratedEdge [projects/common/persistence/src/modules/render/modules/render-entities/render-entities-generated.utilities.ts:89]
     ↳ Generates the edge entity, as `@Tree` does its closure table, and registers it with TypeORM.
    └─> planEdge(…): GraphGeneratedPlan [projects/common/persistence/src/modules/render/modules/render-entities/render-entities-generated.utilities.ts:324]
       ↳ Checks the entities can be joined, then names the edge's columns and table.
      └─> assertOwnEndpointsUnmarked(graph: GraphEntity, edge: string): void [projects/common/persistence/src/modules/render/modules/render-entities/render-entities-generated.utilities.ts:175]
         ↳ Passes unless `graph` marks endpoints of its own, which a generated edge replaces.
        └─> edgePropertiesOf(entity: GraphEntity, role: GraphEdgeRole): string[] [projects/common/persistence/src/modules/render/modules/render-entities/render-entities-records.utilities.ts:45]
           ↳ The property names marked under `role` up the class chain, nearest class first and without repeats, so a redeclared…
          └─> classChain(entity: GraphEntity): object[] [projects/common/persistence/src/modules/render/modules/render-entities/render-entities-records.utilities.ts:17]
             ↳ `entity` and each class it extends, nearest first, up to the first class with no base.
```

**14. `getAncestors`** — depth ≥ 6 · orphan-root

```text
🚀 getAncestors(…): Promise<Node[]> [projects/common/persistence/src/modules/graph-repository/graph-repository.utilities.ts:311]
  └─> find(…): Promise<Node[]> [projects/common/persistence/src/modules/graph-repository/graph-repository.utilities.ts:143]
     ↳ Every node `step` reaches from `nodes`, themselves included.
    └─> walk(…): SelectQueryBuilder<Node> [projects/common/persistence/src/modules/graph-repository/graph-repository.utilities.ts:435]
       ↳ A query of the nodes `step` reaches from `nodes`, themselves included.
      └─> keysOf(…): GraphKey[] [projects/common/persistence/src/modules/graph-repository/graph-repository.utilities.ts:185]
         ↳ The keys of one node, a key, or a list of either.
        └─> map(…)(node: GraphKey | Node): GraphKey [projects/common/persistence/src/modules/graph-repository/graph-repository.utilities.ts:190]
          └─> keyOf(…): GraphKey [projects/common/persistence/src/modules/graph-repository/graph-repository.utilities.ts:174]
             ↳ The key of a node row or of a key.
```

**15. `getDescendants`** — depth ≥ 6 · orphan-root

```text
🚀 getDescendants(…): Promise<Node[]> [projects/common/persistence/src/modules/graph-repository/graph-repository.utilities.ts:323]
  └─> find(…): Promise<Node[]> [projects/common/persistence/src/modules/graph-repository/graph-repository.utilities.ts:143]
     ↳ Every node `step` reaches from `nodes`, themselves included.
    └─> walk(…): SelectQueryBuilder<Node> [projects/common/persistence/src/modules/graph-repository/graph-repository.utilities.ts:435]
       ↳ A query of the nodes `step` reaches from `nodes`, themselves included.
      └─> keysOf(…): GraphKey[] [projects/common/persistence/src/modules/graph-repository/graph-repository.utilities.ts:185]
         ↳ The keys of one node, a key, or a list of either.
        └─> map(…)(node: GraphKey | Node): GraphKey [projects/common/persistence/src/modules/graph-repository/graph-repository.utilities.ts:190]
          └─> keyOf(…): GraphKey [projects/common/persistence/src/modules/graph-repository/graph-repository.utilities.ts:174]
             ↳ The key of a node row or of a key.
```

**16. `findAncestors`** — depth ≥ 6 · orphan-root

```text
🚀 findAncestors(…): Promise<Node[]> [projects/common/persistence/src/modules/graph-repository/graph-repository.utilities.ts:380]
  └─> find(…): Promise<Node[]> [projects/common/persistence/src/modules/graph-repository/graph-repository.utilities.ts:143]
     ↳ Every node `step` reaches from `nodes`, themselves included.
    └─> walk(…): SelectQueryBuilder<Node> [projects/common/persistence/src/modules/graph-repository/graph-repository.utilities.ts:435]
       ↳ A query of the nodes `step` reaches from `nodes`, themselves included.
      └─> keysOf(…): GraphKey[] [projects/common/persistence/src/modules/graph-repository/graph-repository.utilities.ts:185]
         ↳ The keys of one node, a key, or a list of either.
        └─> map(…)(node: GraphKey | Node): GraphKey [projects/common/persistence/src/modules/graph-repository/graph-repository.utilities.ts:190]
          └─> keyOf(…): GraphKey [projects/common/persistence/src/modules/graph-repository/graph-repository.utilities.ts:174]
             ↳ The key of a node row or of a key.
```

**17. `findDescendants`** — depth ≥ 6 · orphan-root

```text
🚀 findDescendants(…): Promise<Node[]> [projects/common/persistence/src/modules/graph-repository/graph-repository.utilities.ts:388]
  └─> find(…): Promise<Node[]> [projects/common/persistence/src/modules/graph-repository/graph-repository.utilities.ts:143]
     ↳ Every node `step` reaches from `nodes`, themselves included.
    └─> walk(…): SelectQueryBuilder<Node> [projects/common/persistence/src/modules/graph-repository/graph-repository.utilities.ts:435]
       ↳ A query of the nodes `step` reaches from `nodes`, themselves included.
      └─> keysOf(…): GraphKey[] [projects/common/persistence/src/modules/graph-repository/graph-repository.utilities.ts:185]
         ↳ The keys of one node, a key, or a list of either.
        └─> map(…)(node: GraphKey | Node): GraphKey [projects/common/persistence/src/modules/graph-repository/graph-repository.utilities.ts:190]
          └─> keyOf(…): GraphKey [projects/common/persistence/src/modules/graph-repository/graph-repository.utilities.ts:174]
             ↳ The key of a node row or of a key.
```

**18. `PostgresqlService.createTypeOrmOptions`** — depth 6 · orphan-root

```text
🚀 PostgresqlService.createTypeOrmOptions(): TypeOrmModuleOptions [projects/common/persistence/src/modules/postgresql/postgresql.service.ts:78]
   ↳ TypeORM's options for the project's connection, with the migrations it was given, if any.
  └─> withGeneratedEntities(…): NonNullable<MixedList<string | Function | EntitySchema<any>> | undefined> [projects/common/persistence/src/modules/postgresql/postgresql.utilities.ts:306]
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

**19. `PostgresqlExportCommand.run`** — depth ≥ 5 · decorated-method

```text
🚀 PostgresqlExportCommand.run(…): Promise<void> [projects/common/persistence/src/modules/postgresql-export/postgresql-export.command.ts:243]
   ↳ Validates the options, then dumps the selected tables to `--file`, which a failed dump leaves untouched. `--dry-run`…
  └─> PostgresqlUtilitiesService.dump({ connection, content, file, tables, }: PostgresDumpOptions): Promise<void> [projects/common/persistence/src/modules/postgresql-utilities/postgresql-utilities.service.ts:130]
     ↳ Dumps exactly `tables` to a custom-format `file`; `--strict-names` makes a missing table an error.
    └─> PostgresqlUtilitiesService.run(…): Promise<PostgresClientOutput> [projects/common/persistence/src/modules/postgresql-utilities/postgresql-utilities.service.ts:102]
       ↳ Runs `tool` with its connection in the environment, resolving its output once it exits zero.
      └─> ExecutionService.executeAsync(command: Command, options?: ExecutionOptions): Promise<ExecutionResult> [projects/common/processes/src/modules/execution/execution.service.ts:229]
         ↳ Runs a command to completion without blocking. Never rejects.
        └─> ExecutionService.openOutput(options: ExecutionOptions): number | undefined [projects/common/processes/src/modules/execution/execution.service.ts:101]
           ↳ Opens the file a `{ file }` output writes to, or returns nothing for the other modes.
```

**20. `countAncestors`** — depth ≥ 5 · orphan-root

```text
🚀 countAncestors(nodes: GraphNodes<Node>): Promise<number> [projects/common/persistence/src/modules/graph-repository/graph-repository.utilities.ts:265]
  └─> walk(…): SelectQueryBuilder<Node> [projects/common/persistence/src/modules/graph-repository/graph-repository.utilities.ts:435]
     ↳ A query of the nodes `step` reaches from `nodes`, themselves included.
    └─> keysOf(…): GraphKey[] [projects/common/persistence/src/modules/graph-repository/graph-repository.utilities.ts:185]
       ↳ The keys of one node, a key, or a list of either.
      └─> map(…)(node: GraphKey | Node): GraphKey [projects/common/persistence/src/modules/graph-repository/graph-repository.utilities.ts:190]
        └─> keyOf(…): GraphKey [projects/common/persistence/src/modules/graph-repository/graph-repository.utilities.ts:174]
           ↳ The key of a node row or of a key.
```

**21. `countDescendants`** — depth ≥ 5 · orphan-root

```text
🚀 countDescendants(nodes: GraphNodes<Node>): Promise<number> [projects/common/persistence/src/modules/graph-repository/graph-repository.utilities.ts:271]
  └─> walk(…): SelectQueryBuilder<Node> [projects/common/persistence/src/modules/graph-repository/graph-repository.utilities.ts:435]
     ↳ A query of the nodes `step` reaches from `nodes`, themselves included.
    └─> keysOf(…): GraphKey[] [projects/common/persistence/src/modules/graph-repository/graph-repository.utilities.ts:185]
       ↳ The keys of one node, a key, or a list of either.
      └─> map(…)(node: GraphKey | Node): GraphKey [projects/common/persistence/src/modules/graph-repository/graph-repository.utilities.ts:190]
        └─> keyOf(…): GraphKey [projects/common/persistence/src/modules/graph-repository/graph-repository.utilities.ts:174]
           ↳ The key of a node row or of a key.
```

**22. `createAncestorsQueryBuilder`** — depth ≥ 5 · orphan-root

```text
🚀 createAncestorsQueryBuilder(…): SelectQueryBuilder<Node> [projects/common/persistence/src/modules/graph-repository/graph-repository.utilities.ts:277]
  └─> walk(…): SelectQueryBuilder<Node> [projects/common/persistence/src/modules/graph-repository/graph-repository.utilities.ts:435]
     ↳ A query of the nodes `step` reaches from `nodes`, themselves included.
    └─> keysOf(…): GraphKey[] [projects/common/persistence/src/modules/graph-repository/graph-repository.utilities.ts:185]
       ↳ The keys of one node, a key, or a list of either.
      └─> map(…)(node: GraphKey | Node): GraphKey [projects/common/persistence/src/modules/graph-repository/graph-repository.utilities.ts:190]
        └─> keyOf(…): GraphKey [projects/common/persistence/src/modules/graph-repository/graph-repository.utilities.ts:174]
           ↳ The key of a node row or of a key.
```

**23. `createDescendantsQueryBuilder`** — depth ≥ 5 · orphan-root

```text
🚀 createDescendantsQueryBuilder(…): SelectQueryBuilder<Node> [projects/common/persistence/src/modules/graph-repository/graph-repository.utilities.ts:279]
  └─> walk(…): SelectQueryBuilder<Node> [projects/common/persistence/src/modules/graph-repository/graph-repository.utilities.ts:435]
     ↳ A query of the nodes `step` reaches from `nodes`, themselves included.
    └─> keysOf(…): GraphKey[] [projects/common/persistence/src/modules/graph-repository/graph-repository.utilities.ts:185]
       ↳ The keys of one node, a key, or a list of either.
      └─> map(…)(node: GraphKey | Node): GraphKey [projects/common/persistence/src/modules/graph-repository/graph-repository.utilities.ts:190]
        └─> keyOf(…): GraphKey [projects/common/persistence/src/modules/graph-repository/graph-repository.utilities.ts:174]
           ↳ The key of a node row or of a key.
```

**24. `isAncestor`** — depth ≥ 5 · orphan-root

```text
🚀 isAncestor(ancestor: GraphKey | Node, descendant: GraphKey | Node): Promise<boolean> [projects/common/persistence/src/modules/graph-repository/graph-repository.utilities.ts:350]
  └─> walk(…): SelectQueryBuilder<Node> [projects/common/persistence/src/modules/graph-repository/graph-repository.utilities.ts:435]
     ↳ A query of the nodes `step` reaches from `nodes`, themselves included.
    └─> keysOf(…): GraphKey[] [projects/common/persistence/src/modules/graph-repository/graph-repository.utilities.ts:185]
       ↳ The keys of one node, a key, or a list of either.
      └─> map(…)(node: GraphKey | Node): GraphKey [projects/common/persistence/src/modules/graph-repository/graph-repository.utilities.ts:190]
        └─> keyOf(…): GraphKey [projects/common/persistence/src/modules/graph-repository/graph-repository.utilities.ts:174]
           ↳ The key of a node row or of a key.
```

**25. `PostgresqlModule.dataSourceFactory`** — depth 5 · orphan-root

```text
🚀 PostgresqlModule.dataSourceFactory(dataSourceOptions: DataSourceOptions | undefined): Promise<DataSource> [projects/common/persistence/src/modules/postgresql/postgresql.module.ts:37]
  └─> openDataSource(options: DataSourceOptions): Promise<DataSource> [projects/common/persistence/src/modules/postgresql/postgresql.utilities.ts:77]
     ↳ Opens a data source and applies its pending migrations.
    └─> runMigrationsLocked(dataSource: DataSource): Promise<void> [projects/common/persistence/src/modules/postgresql/postgresql.utilities.ts:271]
       ↳ Applies pending migrations in one transaction holding an advisory lock, so instances starting together migrate one at a…
      └─> postgresSetLocalSearchPath(schema: string): string [projects/common/persistence/src/modules/postgresql/postgresql.utilities.ts:222]
         ↳ Sets a transaction's `search_path` to `schema` alone.
        └─> assertUnquotedSchema(schema: string): void [projects/common/persistence/src/modules/postgresql/postgresql.utilities.ts:319]
           ↳ Refuses a schema name that could not be written unquoted in a search path.
```

**26. `postgresEnvironmentSchema`** — depth 4 · orphan-root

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

**27. `getChildren`** — depth 4 · orphan-root

```text
🚀 getChildren(…): Promise<Node[]> [projects/common/persistence/src/modules/graph-repository/graph-repository.utilities.ts:317]
  └─> keysOf(…): GraphKey[] [projects/common/persistence/src/modules/graph-repository/graph-repository.utilities.ts:185]
     ↳ The keys of one node, a key, or a list of either.
    └─> map(…)(node: GraphKey | Node): GraphKey [projects/common/persistence/src/modules/graph-repository/graph-repository.utilities.ts:190]
      └─> keyOf(…): GraphKey [projects/common/persistence/src/modules/graph-repository/graph-repository.utilities.ts:174]
         ↳ The key of a node row or of a key.
```

**28. `getLeaves`** — depth ≥ 4 · orphan-root

```text
🚀 getLeaves(options: GraphFindOptions<Node> | undefined): Promise<Node[]> [projects/common/persistence/src/modules/graph-repository/graph-repository.utilities.ts:329]
  └─> withoutEdge(…): Promise<Node[]> [projects/common/persistence/src/modules/graph-repository/graph-repository.utilities.ts:461]
     ↳ The nodes that are never the `end` of an edge.
    └─> andWhere(…)(builder: SelectQueryBuilder<Node>): string [projects/common/persistence/src/modules/graph-repository/graph-repository.utilities.ts:469]
      └─> edgeColumn(…): string [projects/common/persistence/src/modules/graph-repository/graph-repository.utilities.ts:119]
         ↳ The quoted database name of an edge property.
```

**29. `getParents`** — depth 4 · orphan-root

```text
🚀 getParents(…): Promise<Node[]> [projects/common/persistence/src/modules/graph-repository/graph-repository.utilities.ts:331]
  └─> keysOf(…): GraphKey[] [projects/common/persistence/src/modules/graph-repository/graph-repository.utilities.ts:185]
     ↳ The keys of one node, a key, or a list of either.
    └─> map(…)(node: GraphKey | Node): GraphKey [projects/common/persistence/src/modules/graph-repository/graph-repository.utilities.ts:190]
      └─> keyOf(…): GraphKey [projects/common/persistence/src/modules/graph-repository/graph-repository.utilities.ts:174]
         ↳ The key of a node row or of a key.
```

**30. `getRoots`** — depth ≥ 4 · orphan-root

```text
🚀 getRoots(options: GraphFindOptions<Node> | undefined): Promise<Node[]> [projects/common/persistence/src/modules/graph-repository/graph-repository.utilities.ts:337]
  └─> withoutEdge(…): Promise<Node[]> [projects/common/persistence/src/modules/graph-repository/graph-repository.utilities.ts:461]
     ↳ The nodes that are never the `end` of an edge.
    └─> andWhere(…)(builder: SelectQueryBuilder<Node>): string [projects/common/persistence/src/modules/graph-repository/graph-repository.utilities.ts:469]
      └─> edgeColumn(…): string [projects/common/persistence/src/modules/graph-repository/graph-repository.utilities.ts:119]
         ↳ The quoted database name of an edge property.
```

**31. `getSiblings`** — depth 4 · orphan-root

```text
🚀 getSiblings(…): Promise<Node[]> [projects/common/persistence/src/modules/graph-repository/graph-repository.utilities.ts:339]
  └─> keysOf(…): GraphKey[] [projects/common/persistence/src/modules/graph-repository/graph-repository.utilities.ts:185]
     ↳ The keys of one node, a key, or a list of either.
    └─> map(…)(node: GraphKey | Node): GraphKey [projects/common/persistence/src/modules/graph-repository/graph-repository.utilities.ts:190]
      └─> keyOf(…): GraphKey [projects/common/persistence/src/modules/graph-repository/graph-repository.utilities.ts:174]
         ↳ The key of a node row or of a key.
```

**32. `findLeaves`** — depth ≥ 4 · orphan-root

```text
🚀 findLeaves(options: GraphFindOptions<Node> | undefined): Promise<Node[]> [projects/common/persistence/src/modules/graph-repository/graph-repository.utilities.ts:396]
  └─> withoutEdge(…): Promise<Node[]> [projects/common/persistence/src/modules/graph-repository/graph-repository.utilities.ts:461]
     ↳ The nodes that are never the `end` of an edge.
    └─> andWhere(…)(builder: SelectQueryBuilder<Node>): string [projects/common/persistence/src/modules/graph-repository/graph-repository.utilities.ts:469]
      └─> edgeColumn(…): string [projects/common/persistence/src/modules/graph-repository/graph-repository.utilities.ts:119]
         ↳ The quoted database name of an edge property.
```

**33. `findRoots`** — depth ≥ 4 · orphan-root

```text
🚀 findRoots(options: GraphFindOptions<Node> | undefined): Promise<Node[]> [projects/common/persistence/src/modules/graph-repository/graph-repository.utilities.ts:398]
  └─> withoutEdge(…): Promise<Node[]> [projects/common/persistence/src/modules/graph-repository/graph-repository.utilities.ts:461]
     ↳ The nodes that are never the `end` of an edge.
    └─> andWhere(…)(builder: SelectQueryBuilder<Node>): string [projects/common/persistence/src/modules/graph-repository/graph-repository.utilities.ts:469]
      └─> edgeColumn(…): string [projects/common/persistence/src/modules/graph-repository/graph-repository.utilities.ts:119]
         ↳ The quoted database name of an edge property.
```

**34. `PostgresqlPortForwardService.close`** — depth ≥ 4 · orphan-root

```text
🚀 PostgresqlPortForwardService.close(): Promise<void> [projects/common/persistence/src/modules/postgresql-sync/modules/postgresql-port-forward/postgresql-port-forward.service.ts:218]
  └─> PostgresqlPortForwardService.stop(child: ChildProcess): Promise<void> [projects/common/persistence/src/modules/postgresql-sync/modules/postgresql-port-forward/postgresql-port-forward.service.ts:192]
     ↳ Stops `child`, resolving once it has exited.
    └─> PostgresqlPortForwardService.anonymous(resolve: (value: void | PromiseLike<void>) => void): void [projects/common/persistence/src/modules/postgresql-sync/modules/postgresql-port-forward/postgresql-port-forward.service.ts:194]
      └─> PostgresqlPortForwardService.once(…)(): void [projects/common/persistence/src/modules/postgresql-sync/modules/postgresql-port-forward/postgresql-port-forward.service.ts:195]
```

**35. `DirectedAcyclicGraph`** — depth ≥ 3 · orphan-root

```text
🚀 DirectedAcyclicGraph(names?: Partial<GraphGeneratedNames>): ClassDecorator [projects/common/persistence/src/modules/render/modules/render-entities/render-entities.utilities.ts:67]
   ↳ Marks a directed acyclic graph. With `edge` and `nodes`, it generates the edge entity.
  └─> generatedNamesOf(…): GraphGeneratedNames | undefined [projects/common/persistence/src/modules/render/modules/render-entities/render-entities-generated.utilities.ts:67]
     ↳ The names `options` carries, or `undefined` when it asks for no generation.
    └─> RenderEntitiesEdgeError.constructor(message: string): RenderEntitiesEdgeError [projects/common/persistence/src/modules/render/modules/render-entities/render-entities.constants.ts:109]
```

**36. `Graph`** — depth ≥ 3 · orphan-root

```text
🚀 Graph(options?: GraphEdgeOptions | GraphGeneratedOptions): ClassDecorator [projects/common/persistence/src/modules/render/modules/render-entities/render-entities.utilities.ts:147]
   ↳ Marks a graph, directed unless `directed` is false. With `edge` and `nodes`, it generates the edge entity.
  └─> generatedNamesOf(…): GraphGeneratedNames | undefined [projects/common/persistence/src/modules/render/modules/render-entities/render-entities-generated.utilities.ts:67]
     ↳ The names `options` carries, or `undefined` when it asks for no generation.
    └─> RenderEntitiesEdgeError.constructor(message: string): RenderEntitiesEdgeError [projects/common/persistence/src/modules/render/modules/render-entities/render-entities.constants.ts:109]
```

**37. `TypeormMigrationSqlExtractorService.visit`** — depth 3 · orphan-root

```text
🚀 TypeormMigrationSqlExtractorService.visit(node: ts.Node): void [projects/common/persistence/src/modules/typeorm-migration-sql/typeorm-migration-sql-extractor.service.ts:283]
  └─> TypeormMigrationSqlExtractorService.sqlFromQueryCall(…): string | undefined [projects/common/persistence/src/modules/typeorm-migration-sql/typeorm-migration-sql-extractor.service.ts:210]
     ↳ One migration SQL statement text extracted from a query call node.
    └─> TypeormMigrationSqlExtractorService.sqlLiteral(…): string | undefined [projects/common/persistence/src/modules/typeorm-migration-sql/typeorm-migration-sql-extractor.service.ts:233]
       ↳ SQL text from a query argument literal.
```

**38. `TypeormMigrationSqlExtractorService.visit`** — depth 3 · orphan-root

```text
🚀 TypeormMigrationSqlExtractorService.visit(node: ts.Node): void [projects/common/persistence/src/modules/typeorm-migration-sql/typeorm-migration-sql-extractor.service.ts:305]
  └─> TypeormMigrationSqlExtractorService.statementsFromClass(…): MigrationSqlStatements | undefined [projects/common/persistence/src/modules/typeorm-migration-sql/typeorm-migration-sql-extractor.service.ts:252]
     ↳ SQL statements extracted from a migration class declaration node.
    └─> TypeormMigrationSqlExtractorService.statementsFromMethod(…): string[] [projects/common/persistence/src/modules/typeorm-migration-sql/typeorm-migration-sql-extractor.service.ts:277]
       ↳ SQL statements extracted from one migration method body.
```

**39. `GraphIncomingEdges`** — depth 2 · orphan-root

```text
🚀 GraphIncomingEdges(edge: string): PropertyDecorator [projects/common/persistence/src/modules/render/modules/render-entities/render-entities-generated.utilities.ts:108]
   ↳ Marks a property of a node entity that lists the edge rows of the generated entity `edge` that end at the node.
  └─> reverseRelation(edge: string, inverse: "source" | "target"): PropertyDecorator [projects/common/persistence/src/modules/render/modules/render-entities/render-entities-generated.utilities.ts:444]
     ↳ Registers the one-to-many side of edge `edge`'s `inverse` relation by name, as its class does not yet exist.
```

**40. `GraphOutgoingEdges`** — depth 2 · orphan-root

```text
🚀 GraphOutgoingEdges(edge: string): PropertyDecorator [projects/common/persistence/src/modules/render/modules/render-entities/render-entities-generated.utilities.ts:116]
   ↳ Marks a property of a node entity that lists the edge rows of the generated entity `edge` that start at the node.
  └─> reverseRelation(edge: string, inverse: "source" | "target"): PropertyDecorator [projects/common/persistence/src/modules/render/modules/render-entities/render-entities-generated.utilities.ts:444]
     ↳ Registers the one-to-many side of edge `edge`'s `inverse` relation by name, as its class does not yet exist.
```

**41. `postgresEnvironment`** — depth 2 · orphan-root

```text
🚀 postgresEnvironment({ connection, project, }: PostgresEnvironmentSource): Record<string, string> [projects/common/persistence/src/modules/postgresql/postgresql.utilities.ts:146]
   ↳ `connection` as the project's `<PROJECT>_POSTGRES_*` variables: what to stub into the environment for a…
  └─> postgresEnvironmentKey(project: string, field: PostgresConnectionField): string [projects/common/persistence/src/modules/postgresql/postgresql.utilities.ts:165]
     ↳ The variable a project reads `field` from, such as `LEXICO_POSTGRES_DATABASE`.
```

**42. `GraphLabel`** — depth 2 · orphan-root

```text
🚀 GraphLabel(): PropertyDecorator [projects/common/persistence/src/modules/render/modules/render-entities/render-entities.utilities.ts:157]
   ↳ Marks a property as the label of each edge, optionally.
  └─> edgePropertyDecorator(role: GraphEdgeRole): PropertyDecorator [projects/common/persistence/src/modules/render/modules/render-entities/render-entities.utilities.ts:304]
     ↳ A property decorator that names the property under `role` on its class.
```

**43. `GraphSource`** — depth 2 · orphan-root

```text
🚀 GraphSource(): PropertyDecorator [projects/common/persistence/src/modules/render/modules/render-entities/render-entities.utilities.ts:162]
   ↳ Marks a property as the source endpoint of each edge.
  └─> edgePropertyDecorator(role: GraphEdgeRole): PropertyDecorator [projects/common/persistence/src/modules/render/modules/render-entities/render-entities.utilities.ts:304]
     ↳ A property decorator that names the property under `role` on its class.
```

**44. `GraphTarget`** — depth 2 · orphan-root

```text
🚀 GraphTarget(): PropertyDecorator [projects/common/persistence/src/modules/render/modules/render-entities/render-entities.utilities.ts:167]
   ↳ Marks a property as the target endpoint of each edge.
  └─> edgePropertyDecorator(role: GraphEdgeRole): PropertyDecorator [projects/common/persistence/src/modules/render/modules/render-entities/render-entities.utilities.ts:304]
     ↳ A property decorator that names the property under `role` on its class.
```

**45. `GraphWeight`** — depth 2 · orphan-root

```text
🚀 GraphWeight(): PropertyDecorator [projects/common/persistence/src/modules/render/modules/render-entities/render-entities.utilities.ts:172]
   ↳ Marks a property as the weight of each edge, optionally.
  └─> edgePropertyDecorator(role: GraphEdgeRole): PropertyDecorator [projects/common/persistence/src/modules/render/modules/render-entities/render-entities.utilities.ts:304]
     ↳ A property decorator that names the property under `role` on its class.
```

**46. `anonymous`** — depth 2 · orphan-root

```text
🚀 anonymous(target: object, propertyKey: string | symbol): void [projects/common/persistence/src/modules/render/modules/render-entities/render-entities.utilities.ts:305]
  └─> edgeRecordOf(target: object): GraphEdgeRecord [projects/common/persistence/src/modules/render/modules/render-entities/render-entities-records.utilities.ts:61]
     ↳ The edge record for `target`, created empty on its first decorator.
```

**47. `anonymous`** — depth 2 · orphan-root

```text
🚀 anonymous(path: string): string [projects/common/persistence/src/modules/graph-repository/graph-repository.utilities.ts:286]
  └─> map(…)(part: string): string [projects/common/persistence/src/modules/graph-repository/graph-repository.utilities.ts:289]
```

**48. `GraphRepositoryModule.forFeature`** — depth 2 · orphan-root

```text
🚀 GraphRepositoryModule.forFeature(entities: readonly GraphEntity[]): DynamicModule [projects/common/persistence/src/modules/graph-repository/graph-repository.module.ts:29]
   ↳ Provides and exports a graph repository for each of `entities`.
  └─> GraphRepositoryModule.map(…)(…): { inject: (string | Function | Type<DataSource>)[]; provide: string | Function; useFactory: (dataSource: DataSource) => GraphRepository<object>; } [projects/common/persistence/src/modules/graph-repository/graph-repository.module.ts:30]
```

</details>

### Breadth

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `pickTreeCandidate` | 7 | `filter(…)`, `map(…)`, `RenderEntitiesError.constructor`, `renderEntitiesNoTreeMessage`, `renderEntitiesNoTableMessage`, `renderEntitiesSeveralTreesMessage`, `map(…)` | `projects/common/persistence/src/modules/render/modules/render-entities/render-entities.utilities.ts:215` |
| `RenderMermaidFlowchartService.drawFlowchart` | 7 | `RenderMermaidFlowchartService.fanOut`, `RenderMermaidFlowchartService.trails`, `RenderMermaidFlowchartService.trailsOf`, `RenderMermaidFlowchartService.loneNodes`, `RenderMermaidFlowchartService.subgraphLines`, `RenderMermaidFlowchartService.gridRows`, `RenderMermaidFlowchartService.flowchartText` | `projects/common/persistence/src/modules/render/modules/render-mermaid/modules/render-mermaid-flowchart/render-mermaid-flowchart.service.ts:299` |
| `RenderMermaidService.renderGraphMermaid` | 7 | `RenderMermaidFlowchartService.flowchartContext`, `RenderMermaidSectionsService.packNeighborhoods`, `RenderMermaidSectionsService.findNeighborhoods`, `RenderMermaidFlowchartService.drawFlowchart`, `RenderMermaidService.map(…)`, `RenderMermaidService.groupWarnings`, `RenderMermaidService.map(…)` | `projects/common/persistence/src/modules/render/modules/render-mermaid/render-mermaid.service.ts:294` |

<details>
<summary>365 more callables</summary>

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `PostgresqlErdService.readModel` | 7 | `PostgresqlErdService.findEntityFiles`, `PostgresqlErdService.importEntityFiles`, `PostgresqlErdService.map(…)`, `PostgresqlErdService.readDerivedTables`, `PostgresqlErdService.map(…)`, `PostgresqlErdService.flatMap(…)`, `PostgresqlErdService.map(…)` | `projects/common/persistence/src/modules/postgresql-erd/postgresql-erd.service.ts:330` |
| `PostgresqlErdCommand.run` | 7 | `PostgresqlErdCommand.plan`, `PostgresqlErdService.readModel`, `PostgresqlErdRenderService.splicePostgresqlErdMarkdown`, `PostgresqlErdCommand.staleFiles`, `PostgresqlErdCheckError.constructor`, `PostgresqlErdCommand.outputPaths`, `PostgresqlErdCommand.writeFiles` | `projects/common/persistence/src/modules/postgresql-erd/postgresql-erd.command.ts:142` |
| `PostgresqlExportCommand.plan` | 7 | `PostgresqlExportCommand.requireOption`, `PostgresqlExportCommand.selectContent`, `PostgresqlCredentialsService.parsePostgresUri`, `PostgresqlExportOptionsError.constructor`, `existingFileMessage`, `PostgresqlCredentialsService.maskPostgresCredentials`, `PostgresqlTablesService.qualifyTableNames` | `projects/common/persistence/src/modules/postgresql-export/postgresql-export.command.ts:92` |
| `PostgresqlImportCommand.plan` | 7 | `PostgresqlImportCommand.requireOption`, `PostgresqlImportCommand.selectContent`, `PostgresqlCredentialsService.parsePostgresUri`, `PostgresqlImportOptionsError.constructor`, `missingFileMessage`, `PostgresqlTablesService.qualifyTableNames`, `PostgresqlCredentialsService.maskPostgresCredentials` | `projects/common/persistence/src/modules/postgresql-import/postgresql-import.command.ts:137` |
| `PostgresqlMergeService.describe` | 7 | `PostgresqlMergeService.map(…)`, `PostgresqlMergeService.map(…)`, `PostgresqlMergeService.filter(…)`, `PostgresqlMergeService.filter(…)`, `PostgresqlMergeService.map(…)`, `PostgresqlMergeService.filter(…)`, `columnMismatchMessage` | `projects/common/persistence/src/modules/postgresql-sync/modules/postgresql-merge/postgresql-merge.service.ts:159` |
| `PostgresqlMergeService.transfer` | 7 | `PostgresqlMergeService.queryOn`, `PostgresqlTablesService.quotePostgresTable`, `PostgresqlMergeService.orderOf`, `PostgresqlMergeService.columnsOf`, `PostgresqlMergeService.mergeTable`, `PostgresqlMergeService.declareCursorSql`, `PostgresqlMergeService.upsertBatchSql` | `projects/common/persistence/src/modules/postgresql-sync/modules/postgresql-merge/postgresql-merge.service.ts:318` |
| `PostgresqlMergeService.merge` | 7 | `PostgresqlMergeService.open`, `PostgresqlMergeService.begin`, `PostgresqlMergeService.transfer`, `PostgresqlMergeService.finish`, `PostgresqlMergeService.abort`, `PostgresqlMergeService.explain`, `PostgresqlMergeService.close` | `projects/common/persistence/src/modules/postgresql-sync/modules/postgresql-merge/postgresql-merge.service.ts:376` |
| `PostgresqlMergeService.upsertBatchSql` | 7 | `PostgresqlMergeService.map(…)`, `PostgresqlMergeService.map(…)`, `PostgresqlMergeService.map(…)`, `PostgresqlMergeService.filter(…)`, `PostgresqlMergeService.map(…)`, `PostgresqlMergeService.map(…)`, `PostgresqlMergeService.map(…)` | `projects/common/persistence/src/modules/postgresql-sync/modules/postgresql-merge/postgresql-merge.service.ts:424` |
| `RenderOptionsService.plan` | 7 | `RenderOptionsParserService.requireGraphOptions`, `RenderOptionsParserService.parseGraphSource`, `RenderOptionsParserService.parseGraphRows`, `RenderOptionsParserService.parseGraphDrawing`, `RenderOptionsService.resolveGraphOutputs`, `RenderOptionsParserService.parseGraphPaging`, `RenderOptionsService.tableName` | `projects/common/persistence/src/modules/render/modules/render-options/render-options.service.ts:149` |
| `RenderEdgesLinksService.buildEdgeGraph` | 7 | `RenderEdgesLinksService.distinctLinks`, `RenderEdgesLinksService.flatMap(…)`, `RenderEdgesLinksService.startIds`, `RenderEdgesLinksService.map(…)`, `RenderEdgesLinksService.map(…)`, `RenderEdgesLinksService.map(…)`, `RenderEdgesCyclesService.findEdgesCycles` | `projects/common/persistence/src/modules/render/modules/render-edges/modules/render-edges-links/render-edges-links.service.ts:89` |
| `RenderNodesService.labelSql` | 7 | `RenderNodesService.isEntityClass`, `singleEdgeProperty`, `RenderNodesService.find(…)`, `RenderEntitiesEdgeError.constructor`, `renderNodesColumnMessage`, `RenderNodesService.map(…)`, `RenderOptionsSqlService.escapeName` | `projects/common/persistence/src/modules/render/modules/render-nodes/render-nodes.service.ts:59` |
| `RenderTreesService.loadTreeGraph` | 7 | `RenderTreesService.treeTable`, `RenderTreesService.treeSql`, `RenderTreesBatchesService.loadTreeRows`, `RenderTreesService.keepMatchingRows`, `RenderTreesService.orderByRank`, `RenderTreesGraphService.pageTreeRows`, `RenderTreesGraphService.buildTreeGraph` | `projects/common/persistence/src/modules/render/modules/render-trees/render-trees.service.ts:135` |
| `RenderMermaidService.renderGraphFileTree` | 6 | `RenderMermaidService.indexNodes`, `RenderMermaidSectionsService.packNeighborhoods`, `RenderMermaidSectionsService.findNeighborhoods`, `RenderMermaidService.fileTreeLines`, `RenderMermaidService.map(…)`, `RenderMermaidService.map(…)` | `projects/common/persistence/src/modules/render/modules/render-mermaid/render-mermaid.service.ts:215` |
| `PostgresqlExportCommand.run` | 6 | `PostgresqlExportCommand.plan`, `PostgresqlUtilitiesService.ensureTool`, `PostgresqlExportCommand.logDryRun`, `PostgresqlDumpService.describePostgresContent`, `PostgresqlUtilitiesService.dump`, `PostgresqlExportCommand.explain` | `projects/common/persistence/src/modules/postgresql-export/postgresql-export.command.ts:243` |
| `PostgresqlTransferService.run` | 6 | `PostgresqlTransferService.connect`, `PostgresqlTransferService.tablesOf`, `PostgresqlTransferService.announce`, `PostgresqlMergeService.merge`, `PostgresqlTransferService.replaceTables`, `PostgresqlTransferService.conclude` | `projects/common/persistence/src/modules/postgresql-sync/modules/postgresql-transfer/postgresql-transfer.service.ts:194` |
| `RenderOptionsService.checkOutputFile` | 6 | `RenderOptionsError.constructor`, `renderOptionsOutputDirectoryMessage`, `renderOptionsOutputExistsMessage`, `RenderOptionsService.nearestExistingFolder`, `RenderOptionsService.isWritable`, `renderOptionsOutputParentMessage` | `projects/common/persistence/src/modules/render/modules/render-options/render-options.service.ts:51` |
| `RenderEdgesService.loadEdgesGraph` | 6 | `RenderEdgesService.edgeReadSql`, `RenderEdgesService.edgeTable`, `RenderOptionsSqlService.selectPages`, `RenderEdgesService.flatMap(…)`, `RenderEdgesLinksService.buildEdgeGraph`, `renderEdgesIgnoredMessage` | `projects/common/persistence/src/modules/render/modules/render-edges/render-edges.service.ts:158` |
| `RenderEdgesService.pageEdgesGraph` | 6 | `RenderEdgesService.rootIds`, `renderEdgesPageMessage`, `RenderEdgesLinksService.reachableFrom`, `RenderEdgesLinksService.graphLinks`, `RenderEdgesService.filter(…)`, `RenderEdgesService.filter(…)` | `projects/common/persistence/src/modules/render/modules/render-edges/render-edges.service.ts:388` |
| `RenderEntitiesService.drawnEdge` | 6 | `RenderEntitiesService.filter(…)`, `RenderEntitiesError.constructor`, `renderEntitiesEdgeWrongKindMessage`, `RenderEntitiesService.tableNames`, `renderEntitiesSeveralEdgesMessage`, `RenderEntitiesService.map(…)` | `projects/common/persistence/src/modules/render/modules/render-entities/render-entities.service.ts:66` |
| `RenderCommand.run` | 6 | `RenderOptionsService.plan`, `RenderCommand.dryRun`, `RenderEntitiesService.prepareTree`, `RenderEntitiesService.prepareEdge`, `RenderEntitiesService.describeEdge`, `RenderService.render` | `projects/common/persistence/src/modules/render/modules/render-command/render-command.command.ts:136` |
| `RenderTreesGraphService.pageTreeRows` | 6 | `RenderTreesGraphService.map(…)`, `RenderTreesGraphService.map(…)`, `RenderTreesGraphService.filter(…)`, `renderTreesPageMessage`, `RenderTreesGraphService.keepRowsIn`, `RenderTreesGraphService.subtreeIds` | `projects/common/persistence/src/modules/render/modules/render-trees/modules/render-trees-graph/render-trees-graph.service.ts:338` |
| `RenderTreesService.keepMatchingRows` | 6 | `RenderOptionsSqlService.filterClause`, `RenderOptionsSqlService.selectPages`, `RenderTreesService.map(…)`, `RenderTreesGraphService.matchedAncestors`, `RenderTreesGraphService.matchedSubtrees`, `RenderTreesGraphService.keepRowsIn` | `projects/common/persistence/src/modules/render/modules/render-trees/render-trees.service.ts:103` |
| `planEdge` | 5 | `assertSingleGeneration`, `assertOwnEndpointsUnmarked`, `edgeEndpoints`, `discardStaleEdge`, `assertNoCollision` | `projects/common/persistence/src/modules/render/modules/render-entities/render-entities-generated.utilities.ts:324` |
| `tree` | 5 | `find`, `map(…)`, `linksOf`, `build`, `keyOf` | `projects/common/persistence/src/modules/graph-repository/graph-repository.utilities.ts:404` |
| `RenderMermaidSectionsService.neighborhoodTitle` | 5 | `RenderMermaidSectionsService.map(…)`, `RenderMermaidSectionsService.filter(…)`, `RenderMermaidSectionsService.filter(…)`, `RenderMermaidSectionsService.map(…)`, `RenderMermaidSectionsService.find(…)` | `projects/common/persistence/src/modules/render/modules/render-mermaid/modules/render-mermaid-sections/render-mermaid-sections.service.ts:82` |
| `PostgresqlErdRenderService.renderPostgresqlErdModel` | 5 | `PostgresqlErdRenderService.filter(…)`, `PostgresqlErdRenderService.renderRelationship`, `PostgresqlErdRenderService.isEntityDetails`, `PostgresqlErdRenderService.renderEntityDefinition`, `PostgresqlErdRenderService.renderMermaidEntityName` | `projects/common/persistence/src/modules/postgresql-erd/modules/postgresql-erd-render/postgresql-erd-render.service.ts:196` |
| `PostgresqlErdRenderService.splicePostgresqlErdMarkdown` | 5 | `PostgresqlErdRenderService.renderPostgresqlErdSections(…)`, `PostgresqlErdSectionsService.renderPostgresqlErdSections`, `PostgresqlErdRenderService.findAnchorRange`, `PostgresqlErdRenderService.appendAnchoredBlock`, `PostgresqlErdRenderService.replaceAnchoredBlock` | `projects/common/persistence/src/modules/postgresql-erd/modules/postgresql-erd-render/postgresql-erd-render.service.ts:239` |
| `PostgresqlErdService.importEntityFiles` | 5 | `PostgresqlErdService.isGraphEntity`, `PostgresqlErdService.some(…)`, `PostgresqlErdService.toSorted(…)`, `PostgresqlErdService.map(…)`, `withGeneratedEdges` | `projects/common/persistence/src/modules/postgresql-erd/postgresql-erd.service.ts:222` |
| `PostgresqlUtilitiesService.run` | 5 | `ExecutionService.executeAsync`, `PostgresqlCredentialsService.postgresProcessEnvironment`, `PostgresClientError.constructor`, `PostgresqlCredentialsService.maskPostgresCredentials`, `PostgresqlCredentialsService.describePostgresFailure` | `projects/common/persistence/src/modules/postgresql-utilities/postgresql-utilities.service.ts:102` |
| `PostgresqlUtilitiesService.truncate` | 5 | `PostgresqlUtilitiesService.dataSource`, `PostgresqlUtilitiesService.truncatePostgresTables(…)`, `PostgresqlUtilitiesService.truncatePostgresTables`, `PostgresTruncateError.constructor`, `PostgresqlCredentialsService.maskPostgresCredentials` | `projects/common/persistence/src/modules/postgresql-utilities/postgresql-utilities.service.ts:288` |
| `PostgresqlImportCommand.run` | 5 | `PostgresqlImportCommand.check`, `PostgresqlImportCommand.logDryRun`, `PostgresqlDumpService.describePostgresContent`, `PostgresqlImportCommand.truncate`, `PostgresqlImportCommand.restore` | `projects/common/persistence/src/modules/postgresql-import/postgresql-import.command.ts:346` |
| `PostgresqlTransferService.replaceTables` | 5 | `PostgresqlUtilitiesService.ensureTool`, `replaceDryRunMessage`, `PostgresqlUtilitiesService.dump`, `PostgresqlUtilitiesService.restore`, `PostgresqlUtilitiesService.list` | `projects/common/persistence/src/modules/postgresql-sync/modules/postgresql-transfer/postgresql-transfer.service.ts:125` |
| `RenderService.emit` | 5 | `RenderMermaidService.renderGraphPagesMarkdown`, `RenderOptionsService.renderGraphJson`, `RenderService.map(…)`, `RenderOptionsService.writeGraphOutputs`, `RenderService.map(…)` | `projects/common/persistence/src/modules/render/render.service.ts:39` |
| `RenderEdgesCyclesService.findEdgesCycles` | 5 | `RenderEdgesCyclesService.vertexOf`, `RenderEdgesCyclesService.enterVertex`, `RenderEdgesCyclesService.stepFrame`, `RenderEdgesCyclesService.toSorted(…)`, `RenderEdgesCyclesService.map(…)` | `projects/common/persistence/src/modules/render/modules/render-edges/modules/render-edges-cycles/render-edges-cycles.service.ts:92` |
| `RenderEdgesLinksService.startIds` | 5 | `RenderEdgesLinksService.map(…)`, `RenderEdgesLinksService.filter(…)`, `RenderEdgesLinksService.filter(…)`, `RenderEdgesLinksService.linksOf`, `RenderEdgesLinksService.reachableFrom` | `projects/common/persistence/src/modules/render/modules/render-edges/modules/render-edges-links/render-edges-links.service.ts:60` |
| `RenderEdgesService.columnOf` | 5 | `RenderEdgesService.find(…)`, `RenderEntitiesEdgeError.constructor`, `renderEdgesColumnMessage`, `RenderEdgesService.map(…)`, `RenderOptionsSqlService.escapeName` | `projects/common/persistence/src/modules/render/modules/render-edges/render-edges.service.ts:96` |
| `RenderEdgesService.withoutHidden` | 5 | `RenderEdgesService.filter(…)`, `RenderMermaidService.truncationParts`, `RenderEdgesService.map(…)`, `RenderEdgesService.filter(…)`, `RenderEdgesService.filter(…)` | `projects/common/persistence/src/modules/render/modules/render-edges/render-edges.service.ts:303` |
| `RenderEdgesService.limitEdgesGraph` | 5 | `RenderEdgesLinksService.graphLinks`, `RenderEdgesService.rootIds`, `RenderEdgesService.withoutHidden`, `RenderEdgesLinksService.reachableFrom`, `RenderEdgesService.walkEdges` | `projects/common/persistence/src/modules/render/modules/render-edges/render-edges.service.ts:343` |
| `RenderEdgesService.load` | 5 | `RenderOptionsColumnsService.resolveGraphView`, `RenderOptionsColumnsService.graphColumns`, `RenderEdgesService.loadEdgesGraph`, `RenderEdgesService.limitEdgesGraph`, `RenderEdgesService.pageEdgesGraph` | `projects/common/persistence/src/modules/render/modules/render-edges/render-edges.service.ts:361` |
| `RenderEntitiesService.namedEdges` | 5 | `RenderEntitiesService.filter(…)`, `RenderEntitiesError.constructor`, `renderEntitiesNoEdgeMessage`, `renderEntitiesNoEdgeTableMessage`, `RenderEntitiesService.tableNames` | `projects/common/persistence/src/modules/render/modules/render-entities/render-entities.service.ts:113` |
| `RenderNodesService.relabel` | 5 | `RenderNodesService.joinedMetadata`, `RenderNodesService.relabelGraph`, `RenderNodesService.labels`, `RenderNodesService.nodeIds`, `RenderNodesService.edgeLabels` | `projects/common/persistence/src/modules/render/modules/render-nodes/render-nodes.service.ts:149` |
| `RenderTreesGraphService.capTree` | 5 | `RenderTreesGraphService.childrenByParent`, `RenderTreesGraphService.map(…)`, `RenderTreesGraphService.filter(…)`, `RenderTreesGraphService.walkTree`, `RenderTreesGraphService.filter(…)` | `projects/common/persistence/src/modules/render/modules/render-trees/modules/render-trees-graph/render-trees-graph.service.ts:38` |
| `RenderTreesGraphService.limitTreeGraph` | 5 | `RenderTreesGraphService.capTree`, `RenderMermaidService.truncationParts`, `RenderTreesGraphService.map(…)`, `RenderTreesGraphService.filter(…)`, `RenderTreesGraphService.filter(…)` | `projects/common/persistence/src/modules/render/modules/render-trees/modules/render-trees-graph/render-trees-graph.service.ts:227` |
| `RenderTreesBatchesService.readLevels` | 5 | `RenderOptionsSqlService.selectPages`, `RenderTreesBatchesService.rowsSql`, `RenderTreesBatchesService.admitRows`, `RenderTreesBatchesService.chunkIds`, `RenderTreesBatchesService.filter(…)` | `projects/common/persistence/src/modules/render/modules/render-trees/modules/render-trees-batches/render-trees-batches.service.ts:86` |
| `RenderTreesService.treeTable` | 5 | `RenderTreesService.graphTreeEdge`, `RenderTreesGraphService.requireTreeMetadata`, `RenderTreesService.find(…)`, `RenderOptionsSqlService.escapeName`, `RenderTreesService.fieldColumn` | `projects/common/persistence/src/modules/render/modules/render-trees/render-trees.service.ts:305` |
| `RenderTreesService.load` | 5 | `RenderOptionsColumnsService.graphColumns`, `RenderOptionsColumnsService.resolveGraphView`, `RenderTreesService.sortsOf`, `RenderTreesService.loadTreeGraph`, `RenderTreesGraphService.limitTreeGraph` | `projects/common/persistence/src/modules/render/modules/render-trees/render-trees.service.ts:363` |
| `TypeormMigrationSqlExtractorService.synchronize` | 5 | `TypeormMigrationSqlExtractorService.targets`, `TypeormMigrationSqlExtractorService.migrationFiles`, `TypeormMigrationSqlExtractorService.migrationOption`, `TypeormMigrationSqlExtractorService.synchronizeMigration`, `TypeormMigrationSqlExtractorService.migrationSqlPaths` | `projects/common/persistence/src/modules/typeorm-migration-sql/typeorm-migration-sql-extractor.service.ts:410` |
| `TypeormMigrationSqlExtractorService.targets` | 5 | `TypeormMigrationSqlExtractorService.explicitTarget`, `TypeormMigrationSqlExtractorService.projectJsonPaths`, `TypeormMigrationSqlExtractorService.map(…)`, `TypeormMigrationSqlExtractorService.filter(…)`, `TypeormMigrationSqlExtractorService.map(…)` | `projects/common/persistence/src/modules/typeorm-migration-sql/typeorm-migration-sql-extractor.service.ts:465` |
| `generateEdgeEntity` | 4 | `resolveNodes`, `planEdge`, `buildEdge`, `rememberEdge` | `projects/common/persistence/src/modules/render/modules/render-entities/render-entities-generated.utilities.ts:89` |
| `buildEdge` | 4 | `namedClass`, `registerEdge`, `registerIndices`, `recordEdge` | `projects/common/persistence/src/modules/render/modules/render-entities/render-entities-generated.utilities.ts:198` |
| `getGraphEdgeDeclaration` | 4 | `edgeDeclarationsOf`, `RenderEntitiesEdgeError.constructor`, `renderEntitiesEdgeNoKindMessage`, `renderEntitiesEdgeKindsMessage` | `projects/common/persistence/src/modules/render/modules/render-entities/render-entities.utilities.ts:109` |
| `getGraphEdgeMetadata` | 4 | `generatedEdgeOf`, `getGraphEdgeDeclaration`, `singleEdgeProperty`, `requiredEdgeProperty` | `projects/common/persistence/src/modules/render/modules/render-entities/render-entities.utilities.ts:130` |
| `createGraphRepository` | 4 | `edgeEntityOf`, `getGraphEdgeMetadata`, `describeGraph`, `navigationOf` | `projects/common/persistence/src/modules/graph-repository/graph-repository.utilities.ts:49` |
| `describeGraph` | 4 | `graphRepositoryUndirectedMessage`, `keyColumnOf`, `quoter`, `graphRepositoryNoKeyMessage` | `projects/common/persistence/src/modules/graph-repository/graph-repository.utilities.ts:91` |
| `getSiblings` | 4 | `keysOf`, `adjacent`, `nodesOf`, `filter(…)` | `projects/common/persistence/src/modules/graph-repository/graph-repository.utilities.ts:339` |
| `PostgresqlErdSectionsService.groupPostgresqlErdTables` | 4 | `PostgresqlErdSectionsService.connectTables`, `PostgresqlErdSectionsService.indexTables`, `PostgresqlErdSectionsService.tableOf`, `PostgresqlErdSectionsService.groupTitle` | `projects/common/persistence/src/modules/postgresql-erd/modules/postgresql-erd-sections/postgresql-erd-sections.service.ts:65` |
| `PostgresqlErdSectionsService.renderPostgresqlErdSections` | 4 | `PostgresqlErdSectionsService.groupPostgresqlErdTables`, `RenderMermaidSectionsService.fencedBlock`, `RenderMermaidSectionsService.slugger`, `RenderMermaidSectionsService.markdownText` | `projects/common/persistence/src/modules/postgresql-erd/modules/postgresql-erd-sections/postgresql-erd-sections.service.ts:136` |
| `PostgresqlErdService.getEntityModel` | 4 | `PostgresqlErdService.getEntityTargets`, `PostgresqlErdService.find(…)`, `PostgresqlErdService.getEntityColumns`, `PostgresqlErdService.getEntityRelations` | `projects/common/persistence/src/modules/postgresql-erd/postgresql-erd.service.ts:142` |
| `PostgresqlErdService.readDerivedTables` | 4 | `PostgresqlErdService.withRelationTargets`, `PostgresqlErdService.toSorted(…)`, `PostgresqlErdService.map(…)`, `PostgresqlErdService.filter(…)` | `projects/common/persistence/src/modules/postgresql-erd/postgresql-erd.service.ts:277` |
| `PostgresqlService.connection` | 4 | `PostgresqlService.databaseOptions`, `postgresConnection`, `PostgresqlService.map(…)`, `postgresEnvironmentKeys` | `projects/common/persistence/src/modules/postgresql/postgresql.service.ts:63` |
| `PostgresqlService.createTypeOrmOptions` | 4 | `PostgresqlService.databaseOptions`, `postgresDataSourceOptions`, `PostgresqlService.connection`, `withGeneratedEntities` | `projects/common/persistence/src/modules/postgresql/postgresql.service.ts:78` |
| `PostgresqlDumpService.selectPostgresDumpEntries` | 4 | `PostgresqlDumpService.map(…)`, `PostgresqlDumpService.every(…)`, `PostgresqlDumpService.filter(…)`, `PostgresqlDumpService.every(…)` | `projects/common/persistence/src/modules/postgresql-utilities/modules/postgresql-dump/postgresql-dump.service.ts:148` |
| `PostgresqlUtilitiesService.ensureTool` | 4 | `ExecutionService.executeAsync`, `PostgresClientToolError.constructor`, `PostgresqlCredentialsService.describePostgresFailure`, `PostgresqlUtilitiesService.parsePostgresMajorVersion` | `projects/common/persistence/src/modules/postgresql-utilities/postgresql-utilities.service.ts:154` |
| `PostgresqlUtilitiesService.listTables` | 4 | `PostgresqlUtilitiesService.dataSource`, `PostgresqlUtilitiesService.map(…)`, `PostgresListTablesError.constructor`, `PostgresqlCredentialsService.maskPostgresCredentials` | `projects/common/persistence/src/modules/postgresql-utilities/postgresql-utilities.service.ts:202` |
| `PostgresqlUtilitiesService.restore` | 4 | `PostgresqlUtilitiesService.map(…)`, `PostgresqlDumpService.selectPostgresDumpEntries`, `PostgresqlUtilitiesService.run`, `PostgresqlDumpService.postgresContentFlags` | `projects/common/persistence/src/modules/postgresql-utilities/postgresql-utilities.service.ts:241` |
| `PostgresqlUtilitiesService.truncatePostgresTables` | 4 | `PostgresqlUtilitiesService.map(…)`, `PostgresqlUtilitiesService.postgresErrorCode`, `PostgresqlUtilitiesService.map(…)`, `PostgresReferencedTablesError.constructor` | `projects/common/persistence/src/modules/postgresql-utilities/postgresql-utilities.service.ts:318` |
| `PostgresqlImportCommand.check` | 4 | `PostgresqlImportCommand.plan`, `PostgresqlUtilitiesService.ensureTool`, `PostgresqlUtilitiesService.list`, `PostgresqlImportCommand.ensureContents` | `projects/common/persistence/src/modules/postgresql-import/postgresql-import.command.ts:78` |
| `PostgresqlImportCommand.logDryRun` | 4 | `PostgresqlDumpService.dumpedTables`, `PostgresqlImportCommand.map(…)`, `PostgresqlImportCommand.dryRunMessages(…)`, `dryRunMessages` | `projects/common/persistence/src/modules/postgresql-import/postgresql-import.command.ts:115` |
| `PostgresqlImportCommand.restore` | 4 | `PostgresqlUtilitiesService.restore`, `PostgresqlImportRestoreError.constructor`, `truncatedMessage`, `rolledBackMessage` | `projects/common/persistence/src/modules/postgresql-import/postgresql-import.command.ts:195` |
| `PostgresqlImportCommand.truncate` | 4 | `PostgresqlUtilitiesService.truncate`, `PostgresqlImportCleanError.constructor`, `referencedTablesMessage`, `notTruncatedMessage` | `projects/common/persistence/src/modules/postgresql-import/postgresql-import.command.ts:235` |
| `PostgresqlMergeService.orderOf` | 4 | `PostgresqlMergeService.map(…)`, `PostgresqlMergeService.orderParentsFirst`, `PostgresqlMergeService.map(…)`, `PostgresqlMergeService.toSorted(…)` | `projects/common/persistence/src/modules/postgresql-sync/modules/postgresql-merge/postgresql-merge.service.ts:286` |
| `PostgresqlPortForwardService.start` | 4 | `PostgresqlPortForwardService.on(…)`, `PostgresqlPortForwardService.anonymous`, `PostgresPortForwardError.constructor`, `forwardFailureMessage` | `projects/common/persistence/src/modules/postgresql-sync/modules/postgresql-port-forward/postgresql-port-forward.service.ts:143` |
| `PostgresqlPortForwardService.anonymous` | 4 | `PostgresqlPortForwardService.setTimeout(…)`, `PostgresqlPortForwardService.on(…)`, `PostgresqlPortForwardService.once(…)`, `PostgresqlPortForwardService.once(…)` | `projects/common/persistence/src/modules/postgresql-sync/modules/postgresql-port-forward/postgresql-port-forward.service.ts:162` |
| `PostgresqlPortForwardService.open` | 4 | `PostgresqlPortForwardService.readRole`, `PostgresqlPortForwardService.freePort`, `PostgresqlPortForwardService.start`, `PostgresqlPortForwardService.guard` | `projects/common/persistence/src/modules/postgresql-sync/modules/postgresql-port-forward/postgresql-port-forward.service.ts:209` |
| `PostgresqlTransferService.tablesOf` | 4 | `PostgresqlUtilitiesService.listTables`, `PostgresqlTablesService.qualifyTableNames`, `PostgresqlTransferError.constructor`, `noTablesMessage` | `projects/common/persistence/src/modules/postgresql-sync/modules/postgresql-transfer/postgresql-transfer.service.ts:171` |
| `RenderOptionsColumnsService.assertComparable` | 4 | `RenderOptionsError.constructor`, `renderOptionsComparisonKindMessage`, `renderOptionsNumberValueMessage`, `renderOptionsDateValueMessage` | `projects/common/persistence/src/modules/render/modules/render-options/modules/render-options-columns/render-options-columns.service.ts:46` |
| `RenderService.render` | 4 | `RenderService.readPages`, `RenderMermaidService.render`, `RenderService.emit`, `RenderOptionsService.maskedError` | `projects/common/persistence/src/modules/render/render.service.ts:120` |
| `RenderEdgesService.edgeReadSql` | 4 | `RenderOptionsSqlService.filterClause`, `RenderOptionsSqlService.sortClause`, `RenderEdgesService.map(…)`, `RenderEdgesService.edgeColumnsSql` | `projects/common/persistence/src/modules/render/modules/render-edges/render-edges.service.ts:71` |
| `RenderEntitiesService.edgeCandidates` | 4 | `listGraphEdgeEntities`, `generatedEdgeOf`, `getGraphEdgeDeclaration`, `entityTableName` | `projects/common/persistence/src/modules/render/modules/render-entities/render-entities.service.ts:94` |
| `RenderEntitiesService.prepareEdge` | 4 | `RenderEntitiesService.load`, `RenderEntitiesService.createDataSource`, `RenderEntitiesService.pickEdge`, `RenderEntitiesService.assertColumns` | `projects/common/persistence/src/modules/render/modules/render-entities/render-entities.service.ts:237` |
| `RenderEntitiesService.prepareTree` | 4 | `RenderEntitiesService.load`, `RenderEntitiesService.createDataSource`, `RenderEntitiesService.pickTree`, `RenderEntitiesService.assertColumns` | `projects/common/persistence/src/modules/render/modules/render-entities/render-entities.service.ts:262` |
| `RenderCommand.read` | 4 | `RenderEdgesService.load`, `RenderTreesService.load`, `RunConfigurationService.load`, `RenderNodesService.relabel` | `projects/common/persistence/src/modules/render/modules/render-command/render-command.command.ts:158` |
| `RenderTreesBatchesService.loadTreeRows` | 4 | `RenderTreesBatchesService.assertBatchSize`, `RenderTreesBatchesService.rankIds`, `RenderTreesBatchesService.readLevels`, `RenderTreesGraphService.orderRowsByRank` | `projects/common/persistence/src/modules/render/modules/render-trees/modules/render-trees-batches/render-trees-batches.service.ts:152` |
| `RenderTreesService.graphTreeEdge` | 4 | `isGraphEntity`, `generatedEdgeOf`, `RenderOptionsSqlService.escapeName`, `RenderTreesService.column` | `projects/common/persistence/src/modules/render/modules/render-trees/render-trees.service.ts:69` |
| `RenderTreesService.orderByRank` | 4 | `RenderOptionsSqlService.selectPages`, `RenderOptionsSqlService.sortClause`, `RenderTreesGraphService.orderRowsByRank`, `RenderTreesService.map(…)` | `projects/common/persistence/src/modules/render/modules/render-trees/render-trees.service.ts:186` |
| `TypeormMigrationSqlExtractorService.synchronizeMigration` | 4 | `TypeormMigrationSqlExtractorService.statementsFromMigrationFile`, `TypeormMigrationSqlExtractorService.renderSql`, `TypeormMigrationSqlExtractorService.writeExtractedSql`, `TypeormMigrationSqlExtractorService.checkExtractedSql` | `projects/common/persistence/src/modules/typeorm-migration-sql/typeorm-migration-sql-extractor.service.ts:322` |
| `singleEdgeProperty` | 3 | `edgePropertiesOf`, `RenderEntitiesEdgeError.constructor`, `renderEntitiesEdgeSeveralMessage` | `projects/common/persistence/src/modules/render/modules/render-entities/render-entities-records.utilities.ts:82` |
| `generatedNamesOf` | 3 | `RenderEntitiesEdgeError.constructor`, `renderEntitiesGeneratedPartialMessage`, `definedNames` | `projects/common/persistence/src/modules/render/modules/render-entities/render-entities-generated.utilities.ts:67` |
| `assertNoCollision` | 3 | `some(…)`, `RenderEntitiesEdgeError.constructor`, `renderEntitiesGeneratedCollisionMessage` | `projects/common/persistence/src/modules/render/modules/render-entities/render-entities-generated.utilities.ts:149` |
| `assertOwnEndpointsUnmarked` | 3 | `edgePropertiesOf`, `RenderEntitiesEdgeError.constructor`, `renderEntitiesGeneratedBothMessage` | `projects/common/persistence/src/modules/render/modules/render-entities/render-entities-generated.utilities.ts:175` |
| `singleKey` | 3 | `classChain`, `RenderEntitiesEdgeError.constructor`, `renderEntitiesGeneratedKeyMessage` | `projects/common/persistence/src/modules/render/modules/render-entities/render-entities-generated.utilities.ts:465` |
| `createDataSource` | 3 | `postgresDataSourceOptions`, `postgresConnection`, `withGeneratedEntities` | `projects/common/persistence/src/modules/postgresql/postgresql.utilities.ts:61` |
| `postgresEnvironmentSchema` | 3 | `postgresSettingsSchema`, `postgresEnvironmentKey`, `assertPostgresEnvironmentKeys` | `projects/common/persistence/src/modules/postgresql/postgresql.utilities.ts:193` |
| `treeCandidates` | 3 | `flatMap(…)`, `filter(…)`, `map(…)` | `projects/common/persistence/src/modules/render/modules/render-entities/render-entities.utilities.ts:266` |
| `anonymous` | 3 | `edgeRecordOf`, `isClass`, `generateEdgeEntity` | `projects/common/persistence/src/modules/render/modules/render-entities/render-entities.utilities.ts:295` |
| `requiredEdgeProperty` | 3 | `singleEdgeProperty`, `RenderEntitiesEdgeError.constructor`, `renderEntitiesEdgeMissingMessage` | `projects/common/persistence/src/modules/render/modules/render-entities/render-entities.utilities.ts:331` |
| `edgeEntityOf` | 3 | `isGraphEntity`, `generatedEdgeOf`, `graphRepositoryNoEdgeMessage` | `projects/common/persistence/src/modules/graph-repository/graph-repository.utilities.ts:130` |
| `keysOf` | 3 | `isNodeList`, `map(…)`, `keyOf` | `projects/common/persistence/src/modules/graph-repository/graph-repository.utilities.ts:185` |
| `navigationOf` | 3 | `queriesOf`, `searchesOf`, `relativesOf` | `projects/common/persistence/src/modules/graph-repository/graph-repository.utilities.ts:213` |
| `getChildren` | 3 | `nodesOf`, `adjacent`, `keysOf` | `projects/common/persistence/src/modules/graph-repository/graph-repository.utilities.ts:317` |
| `getParents` | 3 | `nodesOf`, `adjacent`, `keysOf` | `projects/common/persistence/src/modules/graph-repository/graph-repository.utilities.ts:331` |
| `build` | 3 | `graphRepositoryNotFoundMessage`, `filter(…)`, `map(…)` | `projects/common/persistence/src/modules/graph-repository/graph-repository.utilities.ts:414` |
| `RenderMermaidFlowchartService.fanOut` | 3 | `RenderMermaidFlowchartService.escapeMermaidText`, `RenderMermaidFlowchartService.edgeText`, `RenderMermaidFlowchartService.mention` | `projects/common/persistence/src/modules/render/modules/render-mermaid/modules/render-mermaid-flowchart/render-mermaid-flowchart.service.ts:75` |
| `RenderMermaidFlowchartService.trails` | 3 | `RenderMermaidFlowchartService.escapeMermaidText`, `RenderMermaidFlowchartService.edgeText`, `RenderMermaidFlowchartService.mention` | `projects/common/persistence/src/modules/render/modules/render-mermaid/modules/render-mermaid-flowchart/render-mermaid-flowchart.service.ts:234` |
| `RenderMermaidSectionsService.renderSectionsMarkdown` | 3 | `RenderMermaidSectionsService.slugger`, `RenderMermaidSectionsService.pageParts`, `RenderMermaidSectionsService.warningLines` | `projects/common/persistence/src/modules/render/modules/render-mermaid/modules/render-mermaid-sections/render-mermaid-sections.service.ts:216` |
| `RenderMermaidService.renderGraphPagesMarkdown` | 3 | `RenderMermaidSectionsService.sectionCount`, `RenderMermaidSectionsService.renderSectionsMarkdown`, `RenderMermaidService.renderGraphMarkdown` | `projects/common/persistence/src/modules/render/modules/render-mermaid/render-mermaid.service.ts:330` |
| `PostgresqlErdService.getEntityColumns` | 3 | `PostgresqlErdService.toSorted(…)`, `PostgresqlErdService.map(…)`, `PostgresqlErdService.filter(…)` | `projects/common/persistence/src/modules/postgresql-erd/postgresql-erd.service.ts:101` |
| `PostgresqlErdService.getEntityRelations` | 3 | `PostgresqlErdService.toSorted(…)`, `PostgresqlErdService.map(…)`, `PostgresqlErdService.filter(…)` | `projects/common/persistence/src/modules/postgresql-erd/postgresql-erd.service.ts:163` |
| `PostgresqlTablesService.qualifyTableNames` | 3 | `PostgresqlTablesService.filter(…)`, `PostgresTableNameError.constructor`, `PostgresqlTablesService.map(…)` | `projects/common/persistence/src/modules/postgresql-utilities/modules/postgresql-tables/postgresql-tables.service.ts:26` |
| `PostgresqlUtilitiesService.dump` | 3 | `PostgresqlUtilitiesService.run`, `PostgresqlDumpService.postgresContentFlags`, `PostgresqlUtilitiesService.map(…)` | `projects/common/persistence/src/modules/postgresql-utilities/postgresql-utilities.service.ts:130` |
| `PostgresqlExportCommand.explain` | 3 | `PostgresqlDumpService.missingDumpTables`, `PostgresqlExportTableError.constructor`, `missingTablesMessage` | `projects/common/persistence/src/modules/postgresql-export/postgresql-export.command.ts:66` |
| `PostgresqlImportCommand.ensureContents` | 3 | `PostgresqlImportCommand.missing`, `PostgresqlImportContentsError.constructor`, `missingContentsMessage` | `projects/common/persistence/src/modules/postgresql-import/postgresql-import.command.ts:93` |
| `PostgresqlMergeService.columnsOf` | 3 | `PostgresqlMergeService.describe`, `PostgresMergeError.constructor`, `missingPrimaryKeyMessage` | `projects/common/persistence/src/modules/postgresql-sync/modules/postgresql-merge/postgresql-merge.service.ts:113` |
| `PostgresqlMergeService.explain` | 3 | `PostgresMergeError.constructor`, `mergeFailedMessage`, `PostgresqlCredentialsService.maskPostgresCredentials` | `projects/common/persistence/src/modules/postgresql-sync/modules/postgresql-merge/postgresql-merge.service.ts:194` |
| `PostgresqlMergeService.mergeTable` | 3 | `PostgresqlMergeService.map(…)`, `PostgresqlMergeService.filter(…)`, `PostgresqlMergeService.advanceSequences` | `projects/common/persistence/src/modules/postgresql-sync/modules/postgresql-merge/postgresql-merge.service.ts:224` |
| `PostgresqlPortForwardService.freePort` | 3 | `PostgresqlPortForwardService.anonymous`, `PostgresqlPortForwardService.anonymous`, `PostgresPortForwardError.constructor` | `projects/common/persistence/src/modules/postgresql-sync/modules/postgresql-port-forward/postgresql-port-forward.service.ts:47` |
| `PostgresqlPortForwardService.readRole` | 3 | `PostgresqlPortForwardService.anonymous`, `PostgresPortForwardError.constructor`, `secretUnreadableMessage` | `projects/common/persistence/src/modules/postgresql-sync/modules/postgresql-port-forward/postgresql-port-forward.service.ts:92` |
| `PostgresqlSyncCommand.plan` | 3 | `PostgresqlSyncOptionsError.constructor`, `PostgresqlSyncCommand.map(…)`, `PostgresqlSyncCommand.localOf` | `projects/common/persistence/src/modules/postgresql-sync/postgresql-sync.command.ts:65` |
| `RenderOptionsParserService.parseGraphDrawing` | 3 | `RenderOptionsParserService.parseGraphDiagram`, `RenderOptionsParserService.parseGraphFields`, `RenderOptionsParserService.positiveIntegerFlag` | `projects/common/persistence/src/modules/render/modules/render-options/modules/render-options-parser/render-options-parser.service.ts:71` |
| `RenderOptionsParserService.parseGraphPaging` | 3 | `RenderOptionsParserService.map(…)`, `RenderOptionsParserService.positiveIntegerFlag`, `RenderOptionsError.constructor` | `projects/common/persistence/src/modules/render/modules/render-options/modules/render-options-parser/render-options-parser.service.ts:145` |
| `RenderOptionsService.resolveGraphOutputs` | 3 | `RenderOptionsError.constructor`, `renderOptionsOutputSameFileMessage`, `RenderOptionsService.checkOutputFile` | `projects/common/persistence/src/modules/render/modules/render-options/render-options.service.ts:214` |
| `RenderOptionsService.writeGraphOutputs` | 3 | `RenderOptionsService.map(…)`, `RenderOptionsError.constructor`, `renderOptionsOutputExistsMessage` | `projects/common/persistence/src/modules/render/modules/render-options/render-options.service.ts:242` |
| `RenderEdgesService.edgeTable` | 3 | `RenderOptionsSqlService.escapeName`, `RenderEdgesService.map(…)`, `RenderEdgesService.columnOf` | `projects/common/persistence/src/modules/render/modules/render-edges/render-edges.service.ts:91` |
| `RenderCommand.dryRun` | 3 | `RenderEntitiesService.resolveFiles`, `graphDrawDryRunMessages`, `RenderOptionsService.graphOutputDryRunMessages` | `projects/common/persistence/src/modules/render/modules/render-command/render-command.command.ts:72` |
| `RenderTreesGraphService.subtreeIds` | 3 | `RenderTreesGraphService.map(…)`, `RenderTreesGraphService.flatMap(…)`, `RenderTreesGraphService.childrenByParent` | `projects/common/persistence/src/modules/render/modules/render-trees/modules/render-trees-graph/render-trees-graph.service.ts:121` |
| `RenderTreesGraphService.flatMap(…)` | 3 | `RenderTreesGraphService.map(…)`, `RenderTreesGraphService.filter(…)`, `RenderTreesGraphService.parentIdsOf` | `projects/common/persistence/src/modules/render/modules/render-trees/modules/render-trees-graph/render-trees-graph.service.ts:126` |
| `RenderTreesGraphService.buildTreeGraph` | 3 | `RenderTreesGraphService.map(…)`, `RenderTreesGraphService.map(…)`, `RenderTreesGraphService.flatMap(…)` | `projects/common/persistence/src/modules/render/modules/render-trees/modules/render-trees-graph/render-trees-graph.service.ts:180` |
| `RenderTreesGraphService.flatMap(…)` | 3 | `RenderTreesGraphService.map(…)`, `RenderTreesGraphService.filter(…)`, `RenderTreesGraphService.parentIdsOf` | `projects/common/persistence/src/modules/render/modules/render-trees/modules/render-trees-graph/render-trees-graph.service.ts:202` |
| `RenderTreesService.parentKeySql` | 3 | `RenderTreesService.firstParentSql`, `RenderOptionsSqlService.escapeName`, `RenderTreesGraphService.requireTreeMetadata` | `projects/common/persistence/src/modules/render/modules/render-trees/render-trees.service.ts:217` |
| `RenderTreesService.sortsOf` | 3 | `RenderTreesService.some(…)`, `RenderTreesService.some(…)`, `RenderTreesService.map(…)` | `projects/common/persistence/src/modules/render/modules/render-trees/render-trees.service.ts:257` |
| `TypeormMigrationSqlExtractorService.migrationFiles` | 3 | `TypeormMigrationSqlExtractorService.singleMigrationFile`, `TypeormMigrationSqlExtractorService.sortedMigrationEntries`, `TypeormMigrationSqlExtractorService.map(…)` | `projects/common/persistence/src/modules/typeorm-migration-sql/typeorm-migration-sql-extractor.service.ts:94` |
| `generatedEntitiesOf` | 2 | `filter(…)`, `withGeneratedEdges` | `projects/common/persistence/src/modules/render/modules/render-entities/render-entities-generated.utilities.ts:55` |
| `assertSingleGeneration` | 2 | `RenderEntitiesEdgeError.constructor`, `renderEntitiesEdgeKindsMessage` | `projects/common/persistence/src/modules/render/modules/render-entities/render-entities-generated.utilities.ts:189` |
| `edgeEndpoints` | 2 | `singleKey`, `endpointOf` | `projects/common/persistence/src/modules/render/modules/render-entities/render-entities-generated.utilities.ts:273` |
| `resolveNodes` | 2 | `RenderEntitiesEdgeError.constructor`, `renderEntitiesGeneratedNodesMessage` | `projects/common/persistence/src/modules/render/modules/render-entities/render-entities-generated.utilities.ts:425` |
| `openDataSource` | 2 | `runMigrationsLocked`, `catch(…)` | `projects/common/persistence/src/modules/postgresql/postgresql.utilities.ts:77` |
| `postgresConnection` | 2 | `postgresEnvironmentKey`, `postgresSettingsSchema` | `projects/common/persistence/src/modules/postgresql/postgresql.utilities.ts:102` |
| `createGraphDataSource` | 2 | `postgresDataSourceOptions`, `withGeneratedEdges` | `projects/common/persistence/src/modules/render/modules/render-entities/render-entities.utilities.ts:54` |
| `DirectedAcyclicGraph` | 2 | `declareGraph`, `generatedNamesOf` | `projects/common/persistence/src/modules/render/modules/render-entities/render-entities.utilities.ts:67` |
| `Graph` | 2 | `declareGraph`, `generatedNamesOf` | `projects/common/persistence/src/modules/render/modules/render-entities/render-entities.utilities.ts:147` |
| `importEntityClasses` | 2 | `isRecord`, `filter(…)` | `projects/common/persistence/src/modules/render/modules/render-entities/render-entities.utilities.ts:180` |
| `listGraphEdgeEntities` | 2 | `generatedEdgeOf`, `edgeDeclarationsOf` | `projects/common/persistence/src/modules/render/modules/render-entities/render-entities.utilities.ts:200` |
| `resolveEntityFiles` | 2 | `RenderEntitiesError.constructor`, `renderEntitiesGlobMessage` | `projects/common/persistence/src/modules/render/modules/render-entities/render-entities.utilities.ts:248` |
| `otherThan` | 2 | `keysOf`, `filter(…)` | `projects/common/persistence/src/modules/graph-repository/graph-repository.utilities.ts:241` |
| `getAncestors` | 2 | `otherThan`, `find` | `projects/common/persistence/src/modules/graph-repository/graph-repository.utilities.ts:311` |
| `getDescendants` | 2 | `otherThan`, `find` | `projects/common/persistence/src/modules/graph-repository/graph-repository.utilities.ts:323` |
| `isAncestor` | 2 | `keyOf`, `walk` | `projects/common/persistence/src/modules/graph-repository/graph-repository.utilities.ts:350` |
| `walk` | 2 | `keysOf`, `closureSql` | `projects/common/persistence/src/modules/graph-repository/graph-repository.utilities.ts:435` |
| `GraphRepositoryModule.forFeature` | 2 | `GraphRepositoryModule.map(…)`, `GraphRepositoryModule.map(…)` | `projects/common/persistence/src/modules/graph-repository/graph-repository.module.ts:29` |
| `RenderMermaidFlowchartService.declareNodes` | 2 | `RenderMermaidFlowchartService.escapeMermaidText`, `RenderMermaidFlowchartService.nodeDetail` | `projects/common/persistence/src/modules/render/modules/render-mermaid/modules/render-mermaid-flowchart/render-mermaid-flowchart.service.ts:41` |
| `RenderMermaidFlowchartService.flowchartText` | 2 | `RenderMermaidFlowchartService.styledNodes`, `RenderMermaidFlowchartService.map(…)` | `projects/common/persistence/src/modules/render/modules/render-mermaid/modules/render-mermaid-flowchart/render-mermaid-flowchart.service.ts:106` |
| `RenderMermaidFlowchartService.subgraphLines` | 2 | `RenderMermaidFlowchartService.escapeMermaidText`, `RenderMermaidFlowchartService.map(…)` | `projects/common/persistence/src/modules/render/modules/render-mermaid/modules/render-mermaid-flowchart/render-mermaid-flowchart.service.ts:221` |
| `RenderMermaidFlowchartService.trailsOf` | 2 | `RenderMermaidFlowchartService.incidentEdges`, `RenderMermaidFlowchartService.walkTrail` | `projects/common/persistence/src/modules/render/modules/render-mermaid/modules/render-mermaid-flowchart/render-mermaid-flowchart.service.ts:258` |
| `RenderMermaidFlowchartService.flowchartContext` | 2 | `RenderMermaidFlowchartService.declareNodes`, `RenderMermaidFlowchartService.sharedNodes` | `projects/common/persistence/src/modules/render/modules/render-mermaid/modules/render-mermaid-flowchart/render-mermaid-flowchart.service.ts:349` |
| `RenderMermaidSectionsService.groupMembers` | 2 | `RenderMermaidSectionsService.map(…)`, `RenderMermaidSectionsService.findGroup` | `projects/common/persistence/src/modules/render/modules/render-mermaid/modules/render-mermaid-sections/render-mermaid-sections.service.ts:47` |
| `RenderMermaidSectionsService.pageParts` | 2 | `RenderMermaidSectionsService.markdownText`, `RenderMermaidSectionsService.fencedBlock` | `projects/common/persistence/src/modules/render/modules/render-mermaid/modules/render-mermaid-sections/render-mermaid-sections.service.ts:107` |
| `RenderMermaidSectionsService.findNeighborhoods` | 2 | `RenderMermaidSectionsService.groupMembers`, `RenderMermaidSectionsService.neighborhoodTitle` | `projects/common/persistence/src/modules/render/modules/render-mermaid/modules/render-mermaid-sections/render-mermaid-sections.service.ts:161` |
| `RenderMermaidService.fileTreeLines` | 2 | `RenderMermaidService.placeNodes`, `RenderMermaidService.drawNode` | `projects/common/persistence/src/modules/render/modules/render-mermaid/render-mermaid.service.ts:82` |
| `RenderMermaidService.groupWarnings` | 2 | `RenderMermaidService.map(…)`, `RenderMermaidService.limitWarnings` | `projects/common/persistence/src/modules/render/modules/render-mermaid/render-mermaid.service.ts:120` |
| `RenderMermaidService.placeNodes` | 2 | `RenderMermaidService.linkNodes`, `RenderMermaidService.place` | `projects/common/persistence/src/modules/render/modules/render-mermaid/render-mermaid.service.ts:180` |
| `RenderMermaidService.limitWarnings` | 2 | `RenderMermaidService.limitWarning`, `RenderMermaidService.filter(…)` | `projects/common/persistence/src/modules/render/modules/render-mermaid/render-mermaid.service.ts:254` |
| `RenderMermaidService.render` | 2 | `RenderMermaidService.renderGraphFileTree`, `RenderMermaidService.renderGraphMermaid` | `projects/common/persistence/src/modules/render/modules/render-mermaid/render-mermaid.service.ts:272` |
| `RenderMermaidService.renderGraphMarkdown` | 2 | `RenderMermaidSectionsService.fencedBlock`, `RenderMermaidSectionsService.warningLines` | `projects/common/persistence/src/modules/render/modules/render-mermaid/render-mermaid.service.ts:282` |
| `PostgresqlErdSectionsService.connectTables` | 2 | `PostgresqlErdSectionsService.tableOf`, `PostgresqlErdSectionsService.groupOf` | `projects/common/persistence/src/modules/postgresql-erd/modules/postgresql-erd-sections/postgresql-erd-sections.service.ts:31` |
| `PostgresqlErdRenderService.renderEntityDefinition` | 2 | `PostgresqlErdRenderService.renderMermaidEntityName`, `PostgresqlErdRenderService.map(…)` | `projects/common/persistence/src/modules/postgresql-erd/modules/postgresql-erd-render/postgresql-erd-render.service.ts:124` |
| `PostgresqlErdRenderService.renderRelationship` | 2 | `PostgresqlErdRenderService.renderMermaidEntityName`, `PostgresqlErdRenderService.renderMermaidLabel` | `projects/common/persistence/src/modules/postgresql-erd/modules/postgresql-erd-render/postgresql-erd-render.service.ts:160` |
| `PostgresqlErdService.derivedTable` | 2 | `PostgresqlErdService.map(…)`, `PostgresqlErdService.map(…)` | `projects/common/persistence/src/modules/postgresql-erd/postgresql-erd.service.ts:45` |
| `PostgresqlErdCommand.staleFiles` | 2 | `PostgresqlErdCommand.map(…)`, `PostgresqlErdCommand.filter(…)` | `projects/common/persistence/src/modules/postgresql-erd/postgresql-erd.command.ts:84` |
| `PostgresqlCredentialsService.parsePostgresUri` | 2 | `PostgresUriError.constructor`, `PostgresqlCredentialsService.postgresUriProblem` | `projects/common/persistence/src/modules/postgresql-utilities/modules/postgresql-credentials/postgresql-credentials.service.ts:73` |
| `PostgresqlDumpService.parsePostgresDumpContents` | 2 | `PostgresqlDumpService.describeEntry`, `PostgresqlDumpService.dependencyIds` | `projects/common/persistence/src/modules/postgresql-utilities/modules/postgresql-dump/postgresql-dump.service.ts:106` |
| `PostgresqlUtilitiesService.list` | 2 | `PostgresqlUtilitiesService.run`, `PostgresqlDumpService.parsePostgresDumpContents` | `projects/common/persistence/src/modules/postgresql-utilities/postgresql-utilities.service.ts:188` |
| `PostgresqlExportCommand.logDryRun` | 2 | `PostgresqlExportCommand.dryRunMessages(…)`, `dryRunMessages` | `projects/common/persistence/src/modules/postgresql-export/postgresql-export.command.ts:78` |
| `PostgresqlImportCommand.missing` | 2 | `PostgresqlDumpService.dumpedTables`, `PostgresqlImportCommand.filter(…)` | `projects/common/persistence/src/modules/postgresql-import/postgresql-import.command.ts:97` |
| `PostgresqlMergeService.close` | 2 | `PostgresqlMergeService.map(…)`, `PostgresqlMergeService.filter(…)` | `projects/common/persistence/src/modules/postgresql-sync/modules/postgresql-merge/postgresql-merge.service.ts:97` |
| `PostgresqlMergeService.declareCursorSql` | 2 | `PostgresqlMergeService.map(…)`, `PostgresqlMergeService.map(…)` | `projects/common/persistence/src/modules/postgresql-sync/modules/postgresql-merge/postgresql-merge.service.ts:361` |
| `forwardFailureMessage` | 2 | `forwardTimeoutMessage`, `forwardExitedMessage` | `projects/common/persistence/src/modules/postgresql-sync/modules/postgresql-port-forward/postgresql-port-forward.constants.ts:68` |
| `PostgresqlTransferService.conclude` | 2 | `mergedTableMessage`, `transferDoneMessage` | `projects/common/persistence/src/modules/postgresql-sync/modules/postgresql-transfer/postgresql-transfer.service.ts:71` |
| `PostgresqlTransferService.connect` | 2 | `PostgresqlPortForwardService.open`, `PostgresqlTransferService.endpoint` | `projects/common/persistence/src/modules/postgresql-sync/modules/postgresql-transfer/postgresql-transfer.service.ts:86` |
| `PostgresqlSyncCommand.localOf` | 2 | `postgresConnection`, `PostgresqlSyncOptionsError.constructor` | `projects/common/persistence/src/modules/postgresql-sync/postgresql-sync.command.ts:50` |
| `PostgresqlSyncCommand.run` | 2 | `PostgresqlTransferService.run`, `PostgresqlSyncCommand.plan` | `projects/common/persistence/src/modules/postgresql-sync/postgresql-sync.command.ts:148` |
| `RenderOptionsColumnsService.assertNamed` | 2 | `RenderOptionsError.constructor`, `renderOptionsUnknownColumnMessage` | `projects/common/persistence/src/modules/render/modules/render-options/modules/render-options-columns/render-options-columns.service.ts:68` |
| `RenderOptionsColumnsService.resolveColumn` | 2 | `RenderOptionsError.constructor`, `renderOptionsUnknownColumnMessage` | `projects/common/persistence/src/modules/render/modules/render-options/modules/render-options-columns/render-options-columns.service.ts:89` |
| `RenderOptionsColumnsService.resolvePredicate` | 2 | `RenderOptionsColumnsService.resolveColumn`, `RenderOptionsColumnsService.assertComparable` | `projects/common/persistence/src/modules/render/modules/render-options/modules/render-options-columns/render-options-columns.service.ts:121` |
| `RenderOptionsColumnsService.graphColumns` | 2 | `RenderOptionsColumnsService.graphColumnKind`, `RenderOptionsSqlService.escapeName` | `projects/common/persistence/src/modules/render/modules/render-options/modules/render-options-columns/render-options-columns.service.ts:157` |
| `RenderOptionsColumnsService.resolveGraphView` | 2 | `RenderOptionsColumnsService.resolvePredicate`, `RenderOptionsColumnsService.resolveOrder` | `projects/common/persistence/src/modules/render/modules/render-options/modules/render-options-columns/render-options-columns.service.ts:177` |
| `RenderOptionsParserService.parseGraphDiagram` | 2 | `RenderOptionsError.constructor`, `renderOptionsDiagramMessage` | `projects/common/persistence/src/modules/render/modules/render-options/modules/render-options-parser/render-options-parser.service.ts:59` |
| `RenderOptionsParserService.parseGraphFilter` | 2 | `RenderOptionsError.constructor`, `renderOptionsFilterSyntaxMessage` | `projects/common/persistence/src/modules/render/modules/render-options/modules/render-options-parser/render-options-parser.service.ts:126` |
| `RenderOptionsParserService.parseGraphRows` | 2 | `RenderOptionsParserService.map(…)`, `RenderOptionsParserService.map(…)` | `projects/common/persistence/src/modules/render/modules/render-options/modules/render-options-parser/render-options-parser.service.ts:173` |
| `RenderOptionsParserService.parseGraphSort` | 2 | `RenderOptionsError.constructor`, `renderOptionsSortSyntaxMessage` | `projects/common/persistence/src/modules/render/modules/render-options/modules/render-options-parser/render-options-parser.service.ts:187` |
| `RenderOptionsParserService.parseGraphSource` | 2 | `PostgresqlCredentialsService.parsePostgresUri`, `PostgresqlCredentialsService.maskPostgresCredentials` | `projects/common/persistence/src/modules/render/modules/render-options/modules/render-options-parser/render-options-parser.service.ts:204` |
| `RenderOptionsParserService.positiveIntegerFlag` | 2 | `RenderOptionsError.constructor`, `renderOptionsPositiveIntegerMessage` | `projects/common/persistence/src/modules/render/modules/render-options/modules/render-options-parser/render-options-parser.service.ts:225` |
| `RenderOptionsService.tableName` | 2 | `RenderOptionsError.constructor`, `renderOptionsTableSchemaMessage` | `projects/common/persistence/src/modules/render/modules/render-options/render-options.service.ts:98` |
| `RenderOptionsService.graphOutputDryRunMessages` | 2 | `RenderOptionsService.map(…)`, `RenderOptionsService.graphOutputPaths` | `projects/common/persistence/src/modules/render/modules/render-options/render-options.service.ts:118` |
| `RenderService.readPages` | 2 | `RenderService.readEveryPage`, `RenderService.map(…)` | `projects/common/persistence/src/modules/render/render.service.ts:97` |
| `RenderEdgesCyclesService.stepFrame` | 2 | `RenderEdgesCyclesService.leaveVertex`, `RenderEdgesCyclesService.enterVertex` | `projects/common/persistence/src/modules/render/modules/render-edges/modules/render-edges-cycles/render-edges-cycles.service.ts:68` |
| `RenderEdgesLinksService.linksOf` | 2 | `RenderEdgesLinksService.link`, `RenderEdgesLinksService.map(…)` | `projects/common/persistence/src/modules/render/modules/render-edges/modules/render-edges-links/render-edges-links.service.ts:134` |
| `RenderEdgesService.rootIds` | 2 | `RenderEdgesService.map(…)`, `RenderEdgesService.filter(…)` | `projects/common/persistence/src/modules/render/modules/render-edges/render-edges.service.ts:207` |
| `RenderEdgesService.walkParent` | 2 | `RenderEdgesService.openChildren`, `RenderEdgesLinksService.edgeKey` | `projects/common/persistence/src/modules/render/modules/render-edges/render-edges.service.ts:265` |
| `RenderEntitiesService.pickEdgeCandidate` | 2 | `RenderEntitiesService.namedEdges`, `RenderEntitiesService.drawnEdge` | `projects/common/persistence/src/modules/render/modules/render-entities/render-entities.service.ts:133` |
| `RenderEntitiesService.assertColumns` | 2 | `RenderOptionsColumnsService.assertGraphColumnNames`, `entityColumnNames` | `projects/common/persistence/src/modules/render/modules/render-entities/render-entities.service.ts:163` |
| `RenderEntitiesService.load` | 2 | `importEntityClasses`, `resolveEntityFiles` | `projects/common/persistence/src/modules/render/modules/render-entities/render-entities.service.ts:192` |
| `RenderEntitiesService.pickEdge` | 2 | `RenderEntitiesService.pickEdgeCandidate`, `RenderEntitiesService.edgeCandidates` | `projects/common/persistence/src/modules/render/modules/render-entities/render-entities.service.ts:197` |
| `RenderEntitiesService.pickTree` | 2 | `pickTreeCandidate`, `treeCandidates` | `projects/common/persistence/src/modules/render/modules/render-entities/render-entities.service.ts:220` |
| `RenderNodesService.labels` | 2 | `RenderNodesService.labelSql`, `RenderNodesService.readLabels` | `projects/common/persistence/src/modules/render/modules/render-nodes/render-nodes.service.ts:125` |
| `RenderTreesBatchesService.rankIds` | 2 | `RenderOptionsSqlService.selectPages`, `RenderTreesBatchesService.map(…)` | `projects/common/persistence/src/modules/render/modules/render-trees/modules/render-trees-batches/render-trees-batches.service.ts:74` |
| `RenderTreesService.column` | 2 | `RenderOptionsSqlService.escapeName`, `RenderTreesGraphService.requireTreeMetadata` | `projects/common/persistence/src/modules/render/modules/render-trees/render-trees.service.ts:82` |
| `RenderTreesService.treeSql` | 2 | `RenderTreesService.parentKeySql`, `RenderTreesService.otherParentsSql` | `projects/common/persistence/src/modules/render/modules/render-trees/render-trees.service.ts:278` |
| `RenderTreesService.fieldColumn` | 2 | `RenderTreesService.find(…)`, `RenderOptionsSqlService.escapeName` | `projects/common/persistence/src/modules/render/modules/render-trees/render-trees.service.ts:336` |
| `TypeormMigrationSqlExtractorService.checkExtractedSql` | 2 | `TypeormMigrationSqlExtractorService.maybeFile`, `TypeormMigrationSqlExtractorService.normalizeSql` | `projects/common/persistence/src/modules/typeorm-migration-sql/typeorm-migration-sql-extractor.service.ts:37` |
| `TypeormMigrationSqlExtractorService.childDirectories` | 2 | `TypeormMigrationSqlExtractorService.map(…)`, `TypeormMigrationSqlExtractorService.filter(…)` | `projects/common/persistence/src/modules/typeorm-migration-sql/typeorm-migration-sql-extractor.service.ts:56` |
| `TypeormMigrationSqlExtractorService.projectJsonPaths` | 2 | `TypeormMigrationSqlExtractorService.childDirectories`, `TypeormMigrationSqlExtractorService.catch(…)` | `projects/common/persistence/src/modules/typeorm-migration-sql/typeorm-migration-sql-extractor.service.ts:162` |
| `TypeormMigrationSqlCommand.run` | 2 | `TypeormMigrationSqlCommand.resolveMode`, `TypeormMigrationSqlCommand.synchronize` | `projects/common/persistence/src/modules/typeorm-migration-sql/typeorm-migration-sql.command.ts:108` |
| `edgeDeclarationsOf` | 1 | `classChain` | `projects/common/persistence/src/modules/render/modules/render-entities/render-entities-records.utilities.ts:30` |
| `edgePropertiesOf` | 1 | `classChain` | `projects/common/persistence/src/modules/render/modules/render-entities/render-entities-records.utilities.ts:45` |
| `generatedEdgeOf` | 1 | `classChain` | `projects/common/persistence/src/modules/render/modules/render-entities/render-entities-generated.utilities.ts:41` |
| `filter(…)` | 1 | `isGraphEntity` | `projects/common/persistence/src/modules/render/modules/render-entities/render-entities-generated.utilities.ts:58` |
| `GraphIncomingEdges` | 1 | `reverseRelation` | `projects/common/persistence/src/modules/render/modules/render-entities/render-entities-generated.utilities.ts:108` |
| `GraphOutgoingEdges` | 1 | `reverseRelation` | `projects/common/persistence/src/modules/render/modules/render-entities/render-entities-generated.utilities.ts:116` |
| `withGeneratedEdges` | 1 | `generatedEdgeOf` | `projects/common/persistence/src/modules/render/modules/render-entities/render-entities-generated.utilities.ts:126` |
| `recordEdge` | 1 | `edgeRecordOf` | `projects/common/persistence/src/modules/render/modules/render-entities/render-entities-generated.utilities.ts:345` |
| `registerEdge` | 1 | `copiedKeyOptions` | `projects/common/persistence/src/modules/render/modules/render-entities/render-entities-generated.utilities.ts:363` |
| `assertPostgresEnvironmentKeys` | 1 | `postgresEnvironmentKeys` | `projects/common/persistence/src/modules/postgresql/postgresql.utilities.ts:37` |
| `postgresDataSourceOptions` | 1 | `postgresSearchPathOption` | `projects/common/persistence/src/modules/postgresql/postgresql.utilities.ts:120` |
| `postgresEnvironment` | 1 | `postgresEnvironmentKey` | `projects/common/persistence/src/modules/postgresql/postgresql.utilities.ts:146` |
| `postgresEnvironmentKeys` | 1 | `postgresEnvironmentKey` | `projects/common/persistence/src/modules/postgresql/postgresql.utilities.ts:179` |
| `postgresSearchPathOption` | 1 | `assertUnquotedSchema` | `projects/common/persistence/src/modules/postgresql/postgresql.utilities.ts:212` |
| `postgresSetLocalSearchPath` | 1 | `assertUnquotedSchema` | `projects/common/persistence/src/modules/postgresql/postgresql.utilities.ts:222` |
| `runMigrationsLocked` | 1 | `postgresSetLocalSearchPath` | `projects/common/persistence/src/modules/postgresql/postgresql.utilities.ts:271` |
| `withGeneratedEntities` | 1 | `generatedEntitiesOf` | `projects/common/persistence/src/modules/postgresql/postgresql.utilities.ts:306` |
| `entityColumnNames` | 1 | `isClass` | `projects/common/persistence/src/modules/render/modules/render-entities/render-entities.utilities.ts:81` |
| `GraphLabel` | 1 | `edgePropertyDecorator` | `projects/common/persistence/src/modules/render/modules/render-entities/render-entities.utilities.ts:157` |
| `GraphSource` | 1 | `edgePropertyDecorator` | `projects/common/persistence/src/modules/render/modules/render-entities/render-entities.utilities.ts:162` |
| `GraphTarget` | 1 | `edgePropertyDecorator` | `projects/common/persistence/src/modules/render/modules/render-entities/render-entities.utilities.ts:167` |
| `GraphWeight` | 1 | `edgePropertyDecorator` | `projects/common/persistence/src/modules/render/modules/render-entities/render-entities.utilities.ts:172` |
| `filter(…)` | 1 | `isEntityClass` | `projects/common/persistence/src/modules/render/modules/render-entities/render-entities.utilities.ts:188` |
| `flatMap(…)` | 1 | `find(…)` | `projects/common/persistence/src/modules/render/modules/render-entities/render-entities.utilities.ts:270` |
| `filter(…)` | 1 | `generatedEdgeOf` | `projects/common/persistence/src/modules/render/modules/render-entities/render-entities.utilities.ts:274` |
| `map(…)` | 1 | `entityTableName` | `projects/common/persistence/src/modules/render/modules/render-entities/render-entities.utilities.ts:279` |
| `anonymous` | 1 | `edgeRecordOf` | `projects/common/persistence/src/modules/render/modules/render-entities/render-entities.utilities.ts:305` |
| `isEntityClass` | 1 | `some(…)` | `projects/common/persistence/src/modules/render/modules/render-entities/render-entities.utilities.ts:316` |
| `adjacent` | 1 | `flatMap(…)` | `projects/common/persistence/src/modules/graph-repository/graph-repository.utilities.ts:64` |
| `closureSql` | 1 | `edgeColumn` | `projects/common/persistence/src/modules/graph-repository/graph-repository.utilities.ts:79` |
| `find` | 1 | `walk` | `projects/common/persistence/src/modules/graph-repository/graph-repository.utilities.ts:143` |
| `keyColumnOf` | 1 | `graphRepositoryNoKeyMessage` | `projects/common/persistence/src/modules/graph-repository/graph-repository.utilities.ts:161` |
| `map(…)` | 1 | `keyOf` | `projects/common/persistence/src/modules/graph-repository/graph-repository.utilities.ts:190` |
| `filter(…)` | 1 | `keyOf` | `projects/common/persistence/src/modules/graph-repository/graph-repository.utilities.ts:248` |
| `countAncestors` | 1 | `walk` | `projects/common/persistence/src/modules/graph-repository/graph-repository.utilities.ts:265` |
| `countDescendants` | 1 | `walk` | `projects/common/persistence/src/modules/graph-repository/graph-repository.utilities.ts:271` |
| `createAncestorsQueryBuilder` | 1 | `walk` | `projects/common/persistence/src/modules/graph-repository/graph-repository.utilities.ts:277` |
| `createDescendantsQueryBuilder` | 1 | `walk` | `projects/common/persistence/src/modules/graph-repository/graph-repository.utilities.ts:279` |
| `anonymous` | 1 | `map(…)` | `projects/common/persistence/src/modules/graph-repository/graph-repository.utilities.ts:286` |
| `getLeaves` | 1 | `withoutEdge` | `projects/common/persistence/src/modules/graph-repository/graph-repository.utilities.ts:329` |
| `getRoots` | 1 | `withoutEdge` | `projects/common/persistence/src/modules/graph-repository/graph-repository.utilities.ts:337` |
| `findAncestors` | 1 | `find` | `projects/common/persistence/src/modules/graph-repository/graph-repository.utilities.ts:380` |
| `findAncestorsTree` | 1 | `tree` | `projects/common/persistence/src/modules/graph-repository/graph-repository.utilities.ts:382` |
| `findDescendants` | 1 | `find` | `projects/common/persistence/src/modules/graph-repository/graph-repository.utilities.ts:388` |
| `findDescendantsTree` | 1 | `tree` | `projects/common/persistence/src/modules/graph-repository/graph-repository.utilities.ts:390` |
| `findLeaves` | 1 | `withoutEdge` | `projects/common/persistence/src/modules/graph-repository/graph-repository.utilities.ts:396` |
| `findRoots` | 1 | `withoutEdge` | `projects/common/persistence/src/modules/graph-repository/graph-repository.utilities.ts:398` |
| `map(…)` | 1 | `keyOf` | `projects/common/persistence/src/modules/graph-repository/graph-repository.utilities.ts:411` |
| `map(…)` | 1 | `build` | `projects/common/persistence/src/modules/graph-repository/graph-repository.utilities.ts:427` |
| `withoutEdge` | 1 | `andWhere(…)` | `projects/common/persistence/src/modules/graph-repository/graph-repository.utilities.ts:461` |
| `andWhere(…)` | 1 | `edgeColumn` | `projects/common/persistence/src/modules/graph-repository/graph-repository.utilities.ts:469` |
| `GraphRepositoryService.create` | 1 | `createGraphRepository` | `projects/common/persistence/src/modules/graph-repository/graph-repository.service.ts:28` |
| `GraphRepositoryModule.useFactory` | 1 | `createGraphRepository` | `projects/common/persistence/src/modules/graph-repository/graph-repository.module.ts:33` |
| `RenderMermaidFlowchartService.loneNodes` | 1 | `RenderMermaidFlowchartService.mention` | `projects/common/persistence/src/modules/render/modules/render-mermaid/modules/render-mermaid-flowchart/render-mermaid-flowchart.service.ts:154` |
| `RenderMermaidSectionsService.packNeighborhoods` | 1 | `RenderMermaidSectionsService.map(…)` | `projects/common/persistence/src/modules/render/modules/render-mermaid/modules/render-mermaid-sections/render-mermaid-sections.service.ts:183` |
| `RenderMermaidService.drawNode` | 1 | `RenderMermaidService.fileTreeText` | `projects/common/persistence/src/modules/render/modules/render-mermaid/render-mermaid.service.ts:53` |
| `RenderMermaidService.truncationParts` | 1 | `RenderMermaidService.truncationId` | `projects/common/persistence/src/modules/render/modules/render-mermaid/render-mermaid.service.ts:353` |
| `PostgresqlErdSectionsService.groupTitle` | 1 | `PostgresqlErdSectionsService.tableOf` | `projects/common/persistence/src/modules/postgresql-erd/modules/postgresql-erd-sections/postgresql-erd-sections.service.ts:101` |
| `PostgresqlErdSectionsService.indexTables` | 1 | `PostgresqlErdSectionsService.tableOf` | `projects/common/persistence/src/modules/postgresql-erd/modules/postgresql-erd-sections/postgresql-erd-sections.service.ts:119` |
| `PostgresqlErdRenderService.appendAnchoredBlock` | 1 | `PostgresqlErdRenderService.findLineBreak` | `projects/common/persistence/src/modules/postgresql-erd/modules/postgresql-erd-render/postgresql-erd-render.service.ts:34` |
| `PostgresqlErdRenderService.findAnchorIndexes` | 1 | `PostgresqlErdRenderService.flatMap(…)` | `projects/common/persistence/src/modules/postgresql-erd/modules/postgresql-erd-render/postgresql-erd-render.service.ts:48` |
| `PostgresqlErdRenderService.findAnchorRange` | 1 | `PostgresqlErdRenderService.findAnchorIndexes` | `projects/common/persistence/src/modules/postgresql-erd/modules/postgresql-erd-render/postgresql-erd-render.service.ts:55` |
| `PostgresqlErdRenderService.findLineBreak` | 1 | `PostgresqlErdRenderService.find(…)` | `projects/common/persistence/src/modules/postgresql-erd/modules/postgresql-erd-render/postgresql-erd-render.service.ts:90` |
| `PostgresqlErdRenderService.map(…)` | 1 | `PostgresqlErdRenderService.renderColumn` | `projects/common/persistence/src/modules/postgresql-erd/modules/postgresql-erd-render/postgresql-erd-render.service.ts:136` |
| `PostgresqlErdRenderService.replaceAnchoredBlock` | 1 | `PostgresqlErdRenderService.findLineBreak` | `projects/common/persistence/src/modules/postgresql-erd/modules/postgresql-erd-render/postgresql-erd-render.service.ts:171` |
| `PostgresqlErdRenderService.isPostgresqlErdMarkdownCurrent` | 1 | `PostgresqlErdRenderService.splicePostgresqlErdMarkdown` | `projects/common/persistence/src/modules/postgresql-erd/modules/postgresql-erd-render/postgresql-erd-render.service.ts:188` |
| `PostgresqlErdRenderService.filter(…)` | 1 | `PostgresqlErdRenderService.isEntityDetails` | `projects/common/persistence/src/modules/postgresql-erd/modules/postgresql-erd-render/postgresql-erd-render.service.ts:197` |
| `PostgresqlErdRenderService.renderPostgresqlErdSections(…)` | 1 | `PostgresqlErdRenderService.renderPostgresqlErdModel` | `projects/common/persistence/src/modules/postgresql-erd/modules/postgresql-erd-render/postgresql-erd-render.service.ts:246` |
| `PostgresqlErdService.map(…)` | 1 | `PostgresqlErdService.isEntityClass` | `projects/common/persistence/src/modules/postgresql-erd/postgresql-erd.service.ts:112` |
| `PostgresqlErdService.map(…)` | 1 | `PostgresqlErdService.getRelationTarget` | `projects/common/persistence/src/modules/postgresql-erd/postgresql-erd.service.ts:174` |
| `PostgresqlErdService.getEntityTargets` | 1 | `PostgresqlErdService.isEntityClass` | `projects/common/persistence/src/modules/postgresql-erd/postgresql-erd.service.ts:185` |
| `PostgresqlErdService.isListedOrInherited` | 1 | `PostgresqlErdService.some(…)` | `projects/common/persistence/src/modules/postgresql-erd/postgresql-erd.service.ts:262` |
| `PostgresqlErdService.map(…)` | 1 | `PostgresqlErdService.derivedTable` | `projects/common/persistence/src/modules/postgresql-erd/postgresql-erd.service.ts:299` |
| `PostgresqlErdService.withRelationTargets` | 1 | `PostgresqlErdService.isListedOrInherited` | `projects/common/persistence/src/modules/postgresql-erd/postgresql-erd.service.ts:304` |
| `PostgresqlErdService.map(…)` | 1 | `PostgresqlErdService.getEntityModel` | `projects/common/persistence/src/modules/postgresql-erd/postgresql-erd.service.ts:346` |
| `PostgresqlErdCommand.outputPaths` | 1 | `PostgresqlErdCommand.filter(…)` | `projects/common/persistence/src/modules/postgresql-erd/postgresql-erd.command.ts:47` |
| `PostgresqlErdCommand.plan` | 1 | `PostgresqlErdOptionsError.constructor` | `projects/common/persistence/src/modules/postgresql-erd/postgresql-erd.command.ts:54` |
| `PostgresqlModule.dataSourceFactory` | 1 | `openDataSource` | `projects/common/persistence/src/modules/postgresql/postgresql.module.ts:37` |
| `PostgresqlCredentialsService.postgresProcessEnvironment` | 1 | `PostgresqlCredentialsService.filter(…)` | `projects/common/persistence/src/modules/postgresql-utilities/modules/postgresql-credentials/postgresql-credentials.service.ts:97` |
| `PostgresqlDumpService.dependencyIds` | 1 | `PostgresqlDumpService.filter(…)` | `projects/common/persistence/src/modules/postgresql-utilities/modules/postgresql-dump/postgresql-dump.service.ts:35` |
| `PostgresqlDumpService.describeEntry` | 1 | `PostgresqlDumpService.tableEntry` | `projects/common/persistence/src/modules/postgresql-utilities/modules/postgresql-dump/postgresql-dump.service.ts:43` |
| `PostgresqlDumpService.dumpedTables` | 1 | `PostgresqlDumpService.flatMap(…)` | `projects/common/persistence/src/modules/postgresql-utilities/modules/postgresql-dump/postgresql-dump.service.ts:81` |
| `PostgresqlDumpService.missingDumpTables` | 1 | `PostgresqlDumpService.map(…)` | `projects/common/persistence/src/modules/postgresql-utilities/modules/postgresql-dump/postgresql-dump.service.ts:96` |
| `PostgresqlTablesService.quotePostgresTable` | 1 | `PostgresqlTablesService.map(…)` | `projects/common/persistence/src/modules/postgresql-utilities/modules/postgresql-tables/postgresql-tables.service.ts:43` |
| `PostgresqlUtilitiesService.map(…)` | 1 | `PostgresqlTablesService.quotePostgresTable` | `projects/common/persistence/src/modules/postgresql-utilities/postgresql-utilities.service.ts:322` |
| `dryRunMessages` | 1 | `map(…)` | `projects/common/persistence/src/modules/postgresql-export/postgresql-export.constants.ts:55` |
| `PostgresqlExportCommand.dryRunMessages(…)` | 1 | `PostgresqlDumpService.describePostgresContent` | `projects/common/persistence/src/modules/postgresql-export/postgresql-export.command.ts:82` |
| `PostgresqlExportCommand.requireOption` | 1 | `PostgresqlExportOptionsError.constructor` | `projects/common/persistence/src/modules/postgresql-export/postgresql-export.command.ts:135` |
| `PostgresqlExportCommand.selectContent` | 1 | `PostgresqlExportOptionsError.constructor` | `projects/common/persistence/src/modules/postgresql-export/postgresql-export.command.ts:148` |
| `referencedTablesMessage` | 1 | `map(…)` | `projects/common/persistence/src/modules/postgresql-import/postgresql-import.constants.ts:84` |
| `dryRunMessages` | 1 | `map(…)` | `projects/common/persistence/src/modules/postgresql-import/postgresql-import.constants.ts:103` |
| `PostgresqlImportCommand.dryRunMessages(…)` | 1 | `PostgresqlDumpService.describePostgresContent` | `projects/common/persistence/src/modules/postgresql-import/postgresql-import.command.ts:127` |
| `PostgresqlImportCommand.requireOption` | 1 | `PostgresqlImportOptionsError.constructor` | `projects/common/persistence/src/modules/postgresql-import/postgresql-import.command.ts:182` |
| `PostgresqlImportCommand.selectContent` | 1 | `PostgresqlImportOptionsError.constructor` | `projects/common/persistence/src/modules/postgresql-import/postgresql-import.command.ts:217` |
| `PostgresqlMergeService.advanceSequences` | 1 | `PostgresqlMergeService.quoteIdentifier` | `projects/common/persistence/src/modules/postgresql-sync/modules/postgresql-merge/postgresql-merge.service.ts:68` |
| `PostgresqlMergeService.open` | 1 | `PostgresqlMergeService.connect` | `projects/common/persistence/src/modules/postgresql-sync/modules/postgresql-merge/postgresql-merge.service.ts:278` |
| `PostgresqlMergeService.map(…)` | 1 | `PostgresqlMergeService.quoteIdentifier` | `projects/common/persistence/src/modules/postgresql-sync/modules/postgresql-merge/postgresql-merge.service.ts:366` |
| `PostgresqlMergeService.map(…)` | 1 | `PostgresqlMergeService.quoteIdentifier` | `projects/common/persistence/src/modules/postgresql-sync/modules/postgresql-merge/postgresql-merge.service.ts:367` |
| `PostgresqlMergeService.orderParentsFirst` | 1 | `PostgresqlMergeService.nextIndex` | `projects/common/persistence/src/modules/postgresql-sync/modules/postgresql-merge/postgresql-merge.service.ts:396` |
| `PostgresqlMergeService.map(…)` | 1 | `PostgresqlMergeService.quoteIdentifier` | `projects/common/persistence/src/modules/postgresql-sync/modules/postgresql-merge/postgresql-merge.service.ts:425` |
| `PostgresqlMergeService.map(…)` | 1 | `PostgresqlMergeService.quoteIdentifier` | `projects/common/persistence/src/modules/postgresql-sync/modules/postgresql-merge/postgresql-merge.service.ts:426` |
| `PostgresqlMergeService.map(…)` | 1 | `PostgresqlMergeService.quoteIdentifier` | `projects/common/persistence/src/modules/postgresql-sync/modules/postgresql-merge/postgresql-merge.service.ts:429` |
| `PostgresqlPortForwardService.anonymous` | 1 | `PostgresqlPortForwardService.close(…)` | `projects/common/persistence/src/modules/postgresql-sync/modules/postgresql-port-forward/postgresql-port-forward.service.ts:53` |
| `PostgresqlPortForwardService.guard` | 1 | `PostgresqlPortForwardService.map(…)` | `projects/common/persistence/src/modules/postgresql-sync/modules/postgresql-port-forward/postgresql-port-forward.service.ts:66` |
| `PostgresqlPortForwardService.anonymous` | 1 | `PostgresqlPortForwardService.execFile(…)` | `projects/common/persistence/src/modules/postgresql-sync/modules/postgresql-port-forward/postgresql-port-forward.service.ts:100` |
| `PostgresqlPortForwardService.stop` | 1 | `PostgresqlPortForwardService.anonymous` | `projects/common/persistence/src/modules/postgresql-sync/modules/postgresql-port-forward/postgresql-port-forward.service.ts:192` |
| `PostgresqlPortForwardService.anonymous` | 1 | `PostgresqlPortForwardService.once(…)` | `projects/common/persistence/src/modules/postgresql-sync/modules/postgresql-port-forward/postgresql-port-forward.service.ts:194` |
| `PostgresqlPortForwardService.close` | 1 | `PostgresqlPortForwardService.stop` | `projects/common/persistence/src/modules/postgresql-sync/modules/postgresql-port-forward/postgresql-port-forward.service.ts:218` |
| `PostgresqlTransferService.announce` | 1 | `transferStartMessage` | `projects/common/persistence/src/modules/postgresql-sync/modules/postgresql-transfer/postgresql-transfer.service.ts:62` |
| `RenderOptionsSqlService.filterClause` | 1 | `RenderOptionsSqlService.comparisonSql` | `projects/common/persistence/src/modules/render/modules/render-options/modules/render-options-sql/render-options-sql.service.ts:53` |
| `RenderOptionsColumnsService.resolveOrder` | 1 | `RenderOptionsColumnsService.resolveColumn` | `projects/common/persistence/src/modules/render/modules/render-options/modules/render-options-columns/render-options-columns.service.ts:110` |
| `RenderOptionsColumnsService.assertGraphColumnNames` | 1 | `RenderOptionsColumnsService.assertNamed` | `projects/common/persistence/src/modules/render/modules/render-options/modules/render-options-columns/render-options-columns.service.ts:139` |
| `RenderOptionsParserService.parseGraphFields` | 1 | `RenderOptionsParserService.namedField` | `projects/common/persistence/src/modules/render/modules/render-options/modules/render-options-parser/render-options-parser.service.ts:107` |
| `RenderOptionsParserService.map(…)` | 1 | `RenderOptionsParserService.positiveIntegerFlag` | `projects/common/persistence/src/modules/render/modules/render-options/modules/render-options-parser/render-options-parser.service.ts:152` |
| `RenderOptionsParserService.map(…)` | 1 | `RenderOptionsParserService.parseGraphFilter` | `projects/common/persistence/src/modules/render/modules/render-options/modules/render-options-parser/render-options-parser.service.ts:178` |
| `RenderOptionsParserService.map(…)` | 1 | `RenderOptionsParserService.parseGraphSort` | `projects/common/persistence/src/modules/render/modules/render-options/modules/render-options-parser/render-options-parser.service.ts:179` |
| `RenderOptionsParserService.requireGraphOptions` | 1 | `RenderOptionsError.constructor` | `projects/common/persistence/src/modules/render/modules/render-options/modules/render-options-parser/render-options-parser.service.ts:242` |
| `RenderOptionsService.graphOutputPaths` | 1 | `RenderOptionsService.filter(…)` | `projects/common/persistence/src/modules/render/modules/render-options/render-options.service.ts:126` |
| `RenderOptionsService.maskedError` | 1 | `PostgresqlCredentialsService.maskPostgresCredentials` | `projects/common/persistence/src/modules/render/modules/render-options/render-options.service.ts:136` |
| `graphDrawDryRunMessages` | 1 | `map(…)` | `projects/common/persistence/src/modules/render/render.constants.ts:12` |
| `RenderService.map(…)` | 1 | `graphRenderWroteMessage` | `projects/common/persistence/src/modules/render/render.service.ts:74` |
| `RenderService.readEveryPage` | 1 | `RenderService.map(…)` | `projects/common/persistence/src/modules/render/render.service.ts:78` |
| `RenderEdgesCyclesService.toSorted(…)` | 1 | `RenderEdgesCyclesService.compareText` | `projects/common/persistence/src/modules/render/modules/render-edges/modules/render-edges-cycles/render-edges-cycles.service.ts:134` |
| `RenderEdgesLinksService.distinctLinks` | 1 | `RenderEdgesLinksService.filter(…)` | `projects/common/persistence/src/modules/render/modules/render-edges/modules/render-edges-links/render-edges-links.service.ts:31` |
| `RenderEdgesLinksService.filter(…)` | 1 | `RenderEdgesLinksService.edgeKey` | `projects/common/persistence/src/modules/render/modules/render-edges/modules/render-edges-links/render-edges-links.service.ts:33` |
| `RenderEdgesLinksService.map(…)` | 1 | `RenderEdgesLinksService.modelEdge` | `projects/common/persistence/src/modules/render/modules/render-edges/modules/render-edges-links/render-edges-links.service.ts:100` |
| `RenderEdgesLinksService.map(…)` | 1 | `renderEdgesCycleMessage` | `projects/common/persistence/src/modules/render/modules/render-edges/modules/render-edges-links/render-edges-links.service.ts:108` |
| `RenderEdgesLinksService.graphLinks` | 1 | `RenderEdgesLinksService.linksOf` | `projects/common/persistence/src/modules/render/modules/render-edges/modules/render-edges-links/render-edges-links.service.ts:126` |
| `RenderEdgesLinksService.reachableFrom` | 1 | `RenderEdgesLinksService.childrenOf` | `projects/common/persistence/src/modules/render/modules/render-edges/modules/render-edges-links/render-edges-links.service.ts:159` |
| `RenderEdgesService.map(…)` | 1 | `RenderOptionsSqlService.escapeName` | `projects/common/persistence/src/modules/render/modules/render-edges/render-edges.service.ts:119` |
| `RenderEdgesService.keepEdge` | 1 | `RenderEdgesLinksService.edgeKey` | `projects/common/persistence/src/modules/render/modules/render-edges/render-edges.service.ts:135` |
| `RenderEdgesService.flatMap(…)` | 1 | `RenderEdgesService.rowEdge` | `projects/common/persistence/src/modules/render/modules/render-edges/render-edges.service.ts:182` |
| `RenderEdgesService.walkEdges` | 1 | `RenderEdgesService.flatMap(…)` | `projects/common/persistence/src/modules/render/modules/render-edges/render-edges.service.ts:232` |
| `RenderEdgesService.flatMap(…)` | 1 | `RenderEdgesService.walkParent` | `projects/common/persistence/src/modules/render/modules/render-edges/render-edges.service.ts:246` |
| `RenderEdgesService.filter(…)` | 1 | `RenderEdgesService.keepEdge` | `projects/common/persistence/src/modules/render/modules/render-edges/render-edges.service.ts:324` |
| `RenderEntitiesService.tableNames` | 1 | `RenderEntitiesService.map(…)` | `projects/common/persistence/src/modules/render/modules/render-entities/render-entities.service.ts:152` |
| `RenderEntitiesService.createDataSource` | 1 | `createGraphDataSource` | `projects/common/persistence/src/modules/render/modules/render-entities/render-entities.service.ts:176` |
| `RenderEntitiesService.describeEdge` | 1 | `getGraphEdgeMetadata` | `projects/common/persistence/src/modules/render/modules/render-entities/render-entities.service.ts:187` |
| `RenderEntitiesService.resolveFiles` | 1 | `resolveEntityFiles` | `projects/common/persistence/src/modules/render/modules/render-entities/render-entities.service.ts:279` |
| `RenderNodesService.joinedMetadata` | 1 | `RenderNodesService.find(…)` | `projects/common/persistence/src/modules/render/modules/render-nodes/render-nodes.service.ts:46` |
| `RenderNodesService.find(…)` | 1 | `RenderNodesService.some(…)` | `projects/common/persistence/src/modules/render/modules/render-nodes/render-nodes.service.ts:50` |
| `RenderTreesGraphService.walkTree` | 1 | `RenderTreesGraphService.childrenToShow` | `projects/common/persistence/src/modules/render/modules/render-trees/modules/render-trees-graph/render-trees-graph.service.ts:148` |
| `RenderTreesGraphService.matchedAncestors` | 1 | `RenderTreesGraphService.parentIdsOf` | `projects/common/persistence/src/modules/render/modules/render-trees/modules/render-trees-graph/render-trees-graph.service.ts:261` |
| `RenderTreesGraphService.matchedSubtrees` | 1 | `RenderTreesGraphService.parentIdsOf` | `projects/common/persistence/src/modules/render/modules/render-trees/modules/render-trees-graph/render-trees-graph.service.ts:283` |
| `RenderTreesService.otherParentsSql` | 1 | `RenderTreesService.firstParentSql` | `projects/common/persistence/src/modules/render/modules/render-trees/render-trees.service.ts:212` |
| `TypeormMigrationSqlExtractorService.maybeFile` | 1 | `TypeormMigrationSqlExtractorService.catch(…)` | `projects/common/persistence/src/modules/typeorm-migration-sql/typeorm-migration-sql-extractor.service.ts:89` |
| `TypeormMigrationSqlExtractorService.sortedMigrationEntries` | 1 | `TypeormMigrationSqlExtractorService.filter(…)` | `projects/common/persistence/src/modules/typeorm-migration-sql/typeorm-migration-sql-extractor.service.ts:198` |
| `TypeormMigrationSqlExtractorService.sqlFromQueryCall` | 1 | `TypeormMigrationSqlExtractorService.sqlLiteral` | `projects/common/persistence/src/modules/typeorm-migration-sql/typeorm-migration-sql-extractor.service.ts:210` |
| `TypeormMigrationSqlExtractorService.statementsFromClass` | 1 | `TypeormMigrationSqlExtractorService.statementsFromMethod` | `projects/common/persistence/src/modules/typeorm-migration-sql/typeorm-migration-sql-extractor.service.ts:252` |
| `TypeormMigrationSqlExtractorService.visit` | 1 | `TypeormMigrationSqlExtractorService.sqlFromQueryCall` | `projects/common/persistence/src/modules/typeorm-migration-sql/typeorm-migration-sql-extractor.service.ts:283` |
| `TypeormMigrationSqlExtractorService.visit` | 1 | `TypeormMigrationSqlExtractorService.statementsFromClass` | `projects/common/persistence/src/modules/typeorm-migration-sql/typeorm-migration-sql-extractor.service.ts:305` |
| `TypeormMigrationSqlExtractorService.map(…)` | 1 | `TypeormMigrationSqlExtractorService.parsedProjectTarget` | `projects/common/persistence/src/modules/typeorm-migration-sql/typeorm-migration-sql-extractor.service.ts:473` |
| `TypeormMigrationSqlCommand.synchronize` | 1 | `TypeormMigrationSqlExtractorService.synchronize` | `projects/common/persistence/src/modules/typeorm-migration-sql/typeorm-migration-sql.command.ts:120` |

</details>
<!-- callidescope:end -->
