<!-- callidescope:start -->

## 🔬 Callidescope

Call stacks traced through `projects/common/persistence`, deepest first. Each frame shows what it takes, what it returns, and what its documentation says.

| Measure | Value |
| --- | --- |
| Callables | 1180 |
| Files | 194 |
| Calls traced | 1333 |
| Call stacks | 51 |
| Deepest stack | 7 |
| Stacks through recursion | 0 |
| Unfollowable calls | 112 |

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
  └─> PostgresqlErdModelService.readModel(fileGlobs: string[]): Promise<PostgresqlErdModel> [projects/common/persistence/src/modules/postgresql-erd/modules/postgresql-erd-model/postgresql-erd-model.service.ts:330]
     ↳ Imports matched files and returns validated entity metadata, adding external relation targets as name-only entities.
    └─> PostgresqlErdModelService.map(…)(…): { columns: { name: string; nullable: boolean; primaryKey: boolean; type: string; }[]; name: string; relations: { cardinality: "one-to-one" | "one-to-many" | "many-to-one" | "many-to-many"; name: string; target: string; }[]; tableName: string; kind?: "closure-table" | ... 3 more ... | undefined; } [projects/common/persistence/src/modules/postgresql-erd/modules/postgresql-erd-model/postgresql-erd-model.service.ts:345]
      └─> PostgresqlErdModelService.getEntityModel(…): { columns: { name: string; nullable: boolean; primaryKey: boolean; type: string; }[]; name: string; relations: { cardinality: "one-to-one" | "one-to-many" | "many-to-one" | "many-to-many"; name: string; target: string; }[]; tableName: string; kind?: "closure-table" | ... 3 more ... | undefined; } [projects/common/persistence/src/modules/postgresql-erd/modules/postgresql-erd-model/postgresql-erd-model.service.ts:142]
         ↳ Builds one entity record from TypeORM's decorator metadata.
        └─> PostgresqlErdModelService.getEntityColumns(…): { name: string; nullable: boolean; primaryKey: boolean; type: string; }[] [projects/common/persistence/src/modules/postgresql-erd/modules/postgresql-erd-model/postgresql-erd-model.service.ts:101]
           ↳ Reads column options or emitted property types across an entity's bases.
          └─> PostgresqlErdModelService.map(…)(…): { name: string; nullable: boolean; primaryKey: boolean; type: string; } [projects/common/persistence/src/modules/postgresql-erd/modules/postgresql-erd-model/postgresql-erd-model.service.ts:112]
            └─> PostgresqlErdModelService.isEntityClass(value: unknown): value is PostgresqlErdEntityClass [projects/common/persistence/src/modules/postgresql-erd/modules/postgresql-erd-model/postgresql-erd-model.service.ts:252]
               ↳ Narrows decorator targets to class constructors.
```

**2. `PostgresqlSyncCommand.run`** — depth ≥ 7 · decorated-method

```text
🚀 PostgresqlSyncCommand.run(…): Promise<void> [projects/common/persistence/src/modules/postgresql-sync/postgresql-sync.command.ts:204]
   ↳ Syncs the project's tables from the source to the target.
  └─> PostgresqlTransferService.run(plan: PostgresqlTransferPlan): Promise<void> [projects/common/persistence/src/modules/postgresql-sync/modules/postgresql-transfer/postgresql-transfer.service.ts:240]
     ↳ Syncs the plan's tables from source to target, closing the forward however it ends.
    └─> PostgresqlTransferService.connect(plan: PostgresqlTransferPlan): Promise<PostgresqlTransferSession> [projects/common/persistence/src/modules/postgresql-sync/modules/postgresql-transfer/postgresql-transfer.service.ts:92]
       ↳ Opens the forward, then reads the source and target as the plan names them.
      └─> PostgresqlPortForwardService.open(…): Promise<PostgresqlPortForward> [projects/common/persistence/src/modules/postgresql-sync/modules/postgresql-port-forward/postgresql-port-forward.service.ts:227]
         ↳ Opens a forward to the cluster's Postgres, which the caller closes; it also stops at process exit.
        └─> PostgresqlPortForwardService.readRole(secret: string): Promise<PostgresqlClusterRole> [projects/common/persistence/src/modules/postgresql-sync/modules/postgresql-port-forward/postgresql-port-forward.service.ts:95]
           ↳ The role in `secret`.
          └─> PostgresqlPortForwardService.anonymous(…): void [projects/common/persistence/src/modules/postgresql-sync/modules/postgresql-port-forward/postgresql-port-forward.service.ts:100]
            └─> PostgresqlPortForwardService.execFile(…)(failure: ExecException | null, output: string, errorOutput: string): void [projects/common/persistence/src/modules/postgresql-sync/modules/postgresql-port-forward/postgresql-port-forward.service.ts:112]
```

**3. `PostgresqlImportCommand.run`** — depth ≥ 7 · decorated-method

```text
🚀 PostgresqlImportCommand.run(…): Promise<void> [projects/common/persistence/src/modules/postgresql-utilities/modules/postgresql-import/postgresql-import.command.ts:356]
   ↳ Checks the dump, applies any `--clean`, then restores the tables in one transaction. `--dry-run` stops before any…
  └─> PostgresqlImportCommand.truncate(…): Promise<boolean> [projects/common/persistence/src/modules/postgresql-utilities/modules/postgresql-import/postgresql-import.command.ts:245]
     ↳ Empties the plan's tables before a `--clean --data` restore, unless `--ddl` drops and recreates them.
    └─> PostgresqlUtilitiesService.truncate({ connection, tables, }: PostgresTruncateOptions): Promise<void> [projects/common/persistence/src/modules/postgresql-utilities/postgresql-utilities.service.ts:344]
       ↳ Empties tables through the `pg` driver, since `pg_restore` cannot do data-only restores. Commits on its own.
      └─> PostgresqlUtilitiesService.truncatePostgresTables(query: PostgresQuery, tables: readonly string[]): Promise<void> [projects/common/persistence/src/modules/postgresql-utilities/postgresql-utilities.service.ts:374]
         ↳ Empties exactly `tables` in one `TRUNCATE` without `CASCADE`, which fails if an outside table references them.
        └─> PostgresqlUtilitiesService.map(…)(table: string): string [projects/common/persistence/src/modules/postgresql-utilities/postgresql-utilities.service.ts:378]
          └─> PostgresqlTablesService.quotePostgresTable(table: string): string [projects/common/persistence/src/modules/postgresql-utilities/modules/postgresql-tables/postgresql-tables.service.ts:43]
             ↳ Quotes a schema-qualified `table` as `"schema"."table"`, doubling any quote inside either part.
            └─> PostgresqlTablesService.map(…)(part: string): string [projects/common/persistence/src/modules/postgresql-utilities/modules/postgresql-tables/postgresql-tables.service.ts:46]
```

<details>
<summary>48 more call stacks</summary>

**4. `IngestAnalyticalDataCommand.run`** — depth ≥ 7 · decorated-method

```text
🚀 IngestAnalyticalDataCommand.run(…): Promise<void> [projects/common/persistence/src/modules/postgresql/modules/ingest-analytical-data/ingest-analytical-data.command.ts:149]
   ↳ Runs the ingest of the options' tables.
  └─> IngestRunService.run(plan: IngestRunPlan): Promise<void> [projects/common/persistence/src/modules/postgresql/modules/ingest-analytical-data/modules/ingest-run/ingest-run.service.ts:169]
     ↳ Ingests the plan's tables into the plan's database, closing the forward however it ends.
    └─> IngestRunService.open(plan: IngestRunPlan): Promise<IngestRunSession> [projects/common/persistence/src/modules/postgresql/modules/ingest-analytical-data/modules/ingest-run/ingest-run.service.ts:71]
       ↳ The connection to the plan's database, opening a port forward for one in the cluster.
      └─> PostgresqlPortForwardService.open(…): Promise<PostgresqlPortForward> [projects/common/persistence/src/modules/postgresql-sync/modules/postgresql-port-forward/postgresql-port-forward.service.ts:227]
         ↳ Opens a forward to the cluster's Postgres, which the caller closes; it also stops at process exit.
        └─> PostgresqlPortForwardService.readRole(secret: string): Promise<PostgresqlClusterRole> [projects/common/persistence/src/modules/postgresql-sync/modules/postgresql-port-forward/postgresql-port-forward.service.ts:95]
           ↳ The role in `secret`.
          └─> PostgresqlPortForwardService.anonymous(…): void [projects/common/persistence/src/modules/postgresql-sync/modules/postgresql-port-forward/postgresql-port-forward.service.ts:100]
            └─> PostgresqlPortForwardService.execFile(…)(failure: ExecException | null, output: string, errorOutput: string): void [projects/common/persistence/src/modules/postgresql-sync/modules/postgresql-port-forward/postgresql-port-forward.service.ts:112]
```

**5. `RenderDirectedAcyclicGraphDataCommand.run`** — depth ≥ 7 · decorated-method

```text
🚀 RenderDirectedAcyclicGraphDataCommand.run(_passedParameters: string[], options: GraphCommandOptions): Promise<void> [projects/common/persistence/src/modules/render/modules/render-command/modules/render-directed-acyclic-graph-data/render-directed-acyclic-graph-data.command.ts:176]
   ↳ Validates the options, then draws the picked entity.
  └─> RenderEntitiesService.prepareEdge(…): Promise<GraphEdgeTarget> [projects/common/persistence/src/modules/render/modules/render-entities/render-entities.service.ts:347]
     ↳ Imports the entities, picks the one edge entity of `kinds` to draw, and checks its columns, before any connection opens.
    └─> RenderEntitiesService.pickEdge(…): GraphEntity [projects/common/persistence/src/modules/render/modules/render-entities/render-entities.service.ts:292]
       ↳ The `@DirectedAcyclicGraph` or `@Graph` entity of one of `kinds` that the command draws; `table` picks among several.
      └─> RenderEntitiesService.pickEdgeCandidate(…): GraphEdgeCandidate [projects/common/persistence/src/modules/render/modules/render-entities/render-entities.service.ts:158]
         ↳ The one edge entity of `kinds` the command draws; `table` picks among several.
        └─> RenderEntitiesService.namedEdges(…): [GraphEdgeCandidate, ...GraphEdgeCandidate[]] [projects/common/persistence/src/modules/render/modules/render-entities/render-entities.service.ts:138]
           ↳ The edge entities `table` names, or all of them without it.
          └─> RenderEntitiesService.tableNames(candidates: readonly (GraphEdgeCandidate | GraphTreeCandidate)[]): string[] [projects/common/persistence/src/modules/render/modules/render-entities/render-entities.service.ts:186]
             ↳ The table name of each candidate, in order.
            └─> RenderEntitiesService.map(…)(candidate: GraphEdgeCandidate | GraphTreeCandidate): string [projects/common/persistence/src/modules/render/modules/render-entities/render-entities.service.ts:189]
```

**6. `RenderGraphDataCommand.run`** — depth ≥ 7 · decorated-method

```text
🚀 RenderGraphDataCommand.run(_passedParameters: string[], options: GraphCommandOptions): Promise<void> [projects/common/persistence/src/modules/render/modules/render-command/modules/render-graph-data/render-graph-data.command.ts:176]
   ↳ Validates the options, then draws the picked entity.
  └─> RenderEntitiesService.prepareEdge(…): Promise<GraphEdgeTarget> [projects/common/persistence/src/modules/render/modules/render-entities/render-entities.service.ts:347]
     ↳ Imports the entities, picks the one edge entity of `kinds` to draw, and checks its columns, before any connection opens.
    └─> RenderEntitiesService.pickEdge(…): GraphEntity [projects/common/persistence/src/modules/render/modules/render-entities/render-entities.service.ts:292]
       ↳ The `@DirectedAcyclicGraph` or `@Graph` entity of one of `kinds` that the command draws; `table` picks among several.
      └─> RenderEntitiesService.pickEdgeCandidate(…): GraphEdgeCandidate [projects/common/persistence/src/modules/render/modules/render-entities/render-entities.service.ts:158]
         ↳ The one edge entity of `kinds` the command draws; `table` picks among several.
        └─> RenderEntitiesService.namedEdges(…): [GraphEdgeCandidate, ...GraphEdgeCandidate[]] [projects/common/persistence/src/modules/render/modules/render-entities/render-entities.service.ts:138]
           ↳ The edge entities `table` names, or all of them without it.
          └─> RenderEntitiesService.tableNames(candidates: readonly (GraphEdgeCandidate | GraphTreeCandidate)[]): string[] [projects/common/persistence/src/modules/render/modules/render-entities/render-entities.service.ts:186]
             ↳ The table name of each candidate, in order.
            └─> RenderEntitiesService.map(…)(candidate: GraphEdgeCandidate | GraphTreeCandidate): string [projects/common/persistence/src/modules/render/modules/render-entities/render-entities.service.ts:189]
```

**7. `RenderTreeDataCommand.run`** — depth ≥ 7 · decorated-method

```text
🚀 RenderTreeDataCommand.run(_passedParameters: string[], options: GraphCommandOptions): Promise<void> [projects/common/persistence/src/modules/render/modules/render-command/modules/render-tree-data/render-tree-data.command.ts:203]
   ↳ Validates the options, then draws the picked entity.
  └─> RenderService.render(plan: GraphPlan, drawing: GraphDrawing): Promise<string[]> [projects/common/persistence/src/modules/render/render.service.ts:120]
     ↳ Connects, reads, and draws the graph, returning a line naming each file written.
    └─> RenderMermaidService.render(graph: GraphModel, options?: GraphMermaidOptions): GraphMermaidRendering [projects/common/persistence/src/modules/render/modules/render-mermaid/render-mermaid.service.ts:272]
       ↳ Draws `graph` as the diagram `options` name: a flowchart by default, see `renderGraphMermaid`, or a file tree, see…
      └─> RenderMermaidService.renderGraphFileTree(graph: GraphModel, options?: GraphMermaidOptions): GraphMermaidRendering [projects/common/persistence/src/modules/render/modules/render-mermaid/render-mermaid.service.ts:215]
         ↳ Draws `graph` as a text tree, one line per node.
        └─> RenderMermaidSectionsService.findNeighborhoods(graph: GraphModel): GraphNeighborhood[] [projects/common/persistence/src/modules/render/modules/render-mermaid/modules/render-mermaid-sections/render-mermaid-sections.service.ts:161]
           ↳ Splits the model into weakly connected, titled neighborhoods.
          └─> RenderMermaidSectionsService.groupMembers(graph: GraphModel): Map<string, { edges: GraphEdge[]; nodes: GraphNode[]; }> [projects/common/persistence/src/modules/render/modules/render-mermaid/modules/render-mermaid-sections/render-mermaid-sections.service.ts:47]
             ↳ The nodes and edges of each weakly connected group, in order of its first node.
            └─> RenderMermaidSectionsService.map(…)(node: GraphNode): [string, string] [projects/common/persistence/src/modules/render/modules/render-mermaid/modules/render-mermaid-sections/render-mermaid-sections.service.ts:50]
```

**8. `TypeormMigrationSqlCommand.run`** — depth 7 · decorated-method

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

**9. `GraphRepository.findShortestPath`** — depth ≥ 7 · orphan-root

```text
🚀 GraphRepository.findShortestPath(…): Promise<GraphSubgraph<Node> | null> [projects/common/persistence/src/modules/graph-repository/graph-repository.entities.ts:489]
   ↳ A path from `source` down to `target` with the fewest edges, or null.
  └─> GraphRepository.findPaths(…): Promise<GraphSubgraph<Node>[]> [projects/common/persistence/src/modules/graph-repository/graph-repository.entities.ts:468]
     ↳ The paths from `source` down to `target` that pass no node twice, shortest first, within a depth and up to a limit.
    └─> GraphRepository.findEdgesBetween(source: GraphKey, target: GraphKey): Promise<GraphRepositoryEdge[]> [projects/common/persistence/src/modules/graph-repository/graph-repository.entities.ts:140]
       ↳ The edges on every walk from `source` to `target`.
      └─> GraphRepository.describeEdges(): GraphEdges [projects/common/persistence/src/modules/graph-repository/graph-repository.entities.ts:92]
         ↳ The edges walked: their repository, and the quoted names a walk needs.
        └─> GraphRepository.nameOf(property: string): string [projects/common/persistence/src/modules/graph-repository/graph-repository.entities.ts:103]
          └─> GraphRepository.quote(path: string): string [projects/common/persistence/src/modules/graph-repository/graph-repository.entities.ts:300]
             ↳ Quotes a dotted path the way the connection's driver does.
            └─> GraphRepository.map(…)(part: string): string [projects/common/persistence/src/modules/graph-repository/graph-repository.entities.ts:303]
```

**10. `GraphRepositoryModule.useFactory`** — depth ≥ 7 · orphan-root

```text
🚀 GraphRepositoryModule.useFactory(dataSource: DataSource): GraphRepository<object> [projects/common/persistence/src/modules/graph-repository/graph-repository.module.ts:32]
  └─> GraphRepository.constructor(…): GraphRepository<Node> [projects/common/persistence/src/modules/graph-repository/graph-repository.entities.ts:58]
    └─> getGraphEdgeMetadata(source: GraphEntity): GraphEdgeMetadata [projects/common/persistence/src/modules/render/modules/render-entities/render-entities.utilities.ts:65]
       ↳ Describes `source` by its decorators, or its generated edge's.
      └─> requiredEdgeProperty(entity: GraphEntity, role: GraphEdgeRole): string [projects/common/persistence/src/modules/render/modules/render-entities/render-entities.utilities.ts:145]
         ↳ The one property under `role`, which an edge must have.
        └─> singleEdgeProperty(entity: GraphEntity, role: GraphEdgeRole): string | undefined [projects/common/persistence/src/modules/render/modules/render-entities/modules/render-entities-generated/render-entities-records.utilities.ts:82]
           ↳ The one property under `role`, or `undefined` when none is marked.
          └─> edgePropertiesOf(entity: GraphEntity, role: GraphEdgeRole): string[] [projects/common/persistence/src/modules/render/modules/render-entities/modules/render-entities-generated/render-entities-records.utilities.ts:45]
             ↳ The property names marked under `role` up the class chain, nearest class first and without repeats, so a redeclared…
            └─> classChain(entity: GraphEntity): object[] [projects/common/persistence/src/modules/render/modules/render-entities/modules/render-entities-generated/render-entities-records.utilities.ts:17]
               ↳ `entity` and each class it extends, nearest first, up to the first class with no base.
```

**11. `RenderDirectedAcyclicGraphDataCommand.read`** — depth ≥ 7 · orphan-root

```text
🚀 RenderDirectedAcyclicGraphDataCommand.read(paging: GraphPaging | undefined): Promise<GraphModel> [projects/common/persistence/src/modules/render/modules/render-command/modules/render-directed-acyclic-graph-data/render-directed-acyclic-graph-data.command.ts:195]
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

**12. `RenderGraphDataCommand.read`** — depth ≥ 7 · orphan-root

```text
🚀 RenderGraphDataCommand.read(paging: GraphPaging | undefined): Promise<GraphModel> [projects/common/persistence/src/modules/render/modules/render-command/modules/render-graph-data/render-graph-data.command.ts:195]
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

**13. `RenderTreeDataCommand.read`** — depth ≥ 7 · orphan-root

```text
🚀 RenderTreeDataCommand.read(paging: GraphPaging | undefined): Promise<GraphModel> [projects/common/persistence/src/modules/render/modules/render-command/modules/render-tree-data/render-tree-data.command.ts:218]
  └─> RenderTreesService.load(…): Promise<GraphModel> [projects/common/persistence/src/modules/render/modules/render-command/modules/render-tree-data/modules/render-trees/render-trees.service.ts:363]
     ↳ Reads the tree `metadata` describes, filtered, sorted, then capped.
    └─> RenderTreesService.loadTreeGraph(…): Promise<GraphModel> [projects/common/persistence/src/modules/render/modules/render-command/modules/render-tree-data/modules/render-trees/render-trees.service.ts:135]
       ↳ Reads `metadata`'s tree as a graph model: filtered, sorted, then cut to `paging`.
      └─> RenderTreesService.treeTable(…): GraphTreeTable [projects/common/persistence/src/modules/render/modules/render-command/modules/render-tree-data/modules/render-trees/render-trees.service.ts:305]
         ↳ The tree table `metadata` describes, with SQL names escaped.
        └─> RenderTreesService.graphTreeEdge(dataSource: DataSource, metadata: EntityMetadata): GraphTreeEdge | undefined [projects/common/persistence/src/modules/render/modules/render-command/modules/render-tree-data/modules/render-trees/render-trees.service.ts:69]
           ↳ The generated edge table of an entity whose `@Graph` edges join its own rows, with SQL names escaped; none for any…
          └─> generatedEdgeOf(entity: GraphEntity): GraphGeneratedEdge | undefined [projects/common/persistence/src/modules/render/modules/render-entities/modules/render-entities-generated/render-entities-generated.utilities.ts:42]
             ↳ The edge entity `entity`, or a class it extends, generated, or is one.
            └─> classChain(entity: GraphEntity): object[] [projects/common/persistence/src/modules/render/modules/render-entities/modules/render-entities-generated/render-entities-records.utilities.ts:17]
               ↳ `entity` and each class it extends, nearest first, up to the first class with no base.
```

**14. `PostgresqlSeedCommand.run`** — depth ≥ 6 · decorated-method

```text
🚀 PostgresqlSeedCommand.run(…): Promise<void> [projects/common/persistence/src/modules/postgresql-sync/modules/postgresql-seed/postgresql-seed.command.ts:90]
   ↳ Seeds the project as the options say.
  └─> PostgresqlSeedService.plan(options: PostgresqlSeedCommandOptions): PostgresqlSeedPlan [projects/common/persistence/src/modules/postgresql-sync/modules/postgresql-seed/postgresql-seed.service.ts:197]
     ↳ Validates every option and the source.
    └─> PostgresqlSeedService.limitsOf(…): Pick<PostgresqlSeedPlan, "filters" | "period"> [projects/common/persistence/src/modules/postgresql-sync/modules/postgresql-seed/postgresql-seed.service.ts:65]
       ↳ The filters with each placeholder filled as a quoted SQL literal.
      └─> PostgresqlSeedService.map(…)(template: string): string [projects/common/persistence/src/modules/postgresql-sync/modules/postgresql-seed/postgresql-seed.service.ts:96]
        └─> PostgresqlSeedService.replaceAll(…)(placeholder: string, name: string, offset: number): string [projects/common/persistence/src/modules/postgresql-sync/modules/postgresql-seed/postgresql-seed.service.ts:99]
          └─> PostgresqlSeedError.constructor(message: string): PostgresqlSeedError [projects/common/persistence/src/modules/postgresql-sync/modules/postgresql-seed/postgresql-seed.constants.ts:75]
```

**15. `anonymous`** — depth ≥ 6 · orphan-root

```text
🚀 anonymous(target: object): void [projects/common/persistence/src/modules/render/modules/render-entities/render-entities.utilities.ts:121]
  └─> generateEdgeEntity(…): GraphGeneratedEdge [projects/common/persistence/src/modules/render/modules/render-entities/modules/render-entities-generated/render-entities-generated.utilities.ts:90]
     ↳ Generates the edge entity, as `@Tree` does its closure table, and registers it with TypeORM.
    └─> planEdge(…): GraphGeneratedPlan [projects/common/persistence/src/modules/render/modules/render-entities/modules/render-entities-generated/render-entities-generated.utilities.ts:325]
       ↳ Checks the entities can be joined, then names the edge's columns and table.
      └─> assertOwnEndpointsUnmarked(graph: GraphEntity, edge: string): void [projects/common/persistence/src/modules/render/modules/render-entities/modules/render-entities-generated/render-entities-generated.utilities.ts:176]
         ↳ Passes unless `graph` marks endpoints of its own, which a generated edge replaces.
        └─> edgePropertiesOf(entity: GraphEntity, role: GraphEdgeRole): string[] [projects/common/persistence/src/modules/render/modules/render-entities/modules/render-entities-generated/render-entities-records.utilities.ts:45]
           ↳ The property names marked under `role` up the class chain, nearest class first and without repeats, so a redeclared…
          └─> classChain(entity: GraphEntity): object[] [projects/common/persistence/src/modules/render/modules/render-entities/modules/render-entities-generated/render-entities-records.utilities.ts:17]
             ↳ `entity` and each class it extends, nearest first, up to the first class with no base.
```

**16. `GraphRepository.findAncestors`** — depth 6 · orphan-root

```text
🚀 GraphRepository.findAncestors(nodes: GraphNodes<Node>, options?: GraphFindOptions<Node>): Promise<Node[]> [projects/common/persistence/src/modules/graph-repository/graph-repository.entities.ts:409]
   ↳ Every node above `nodes` through any number of edges, each once, never `nodes` themselves.
  └─> GraphRepository.findReachable(…): Promise<Node[]> [projects/common/persistence/src/modules/graph-repository/graph-repository.entities.ts:164]
     ↳ The nodes reached in `direction` from `nodes` through any number of edges, never `nodes` themselves.
    └─> GraphRepository.keysOf(nodes: GraphNodes<Node>): GraphKey[] [projects/common/persistence/src/modules/graph-repository/graph-repository.entities.ts:248]
       ↳ The keys of one node, a key, or a list of either.
      └─> GraphRepository.map(…)(node: Node | GraphKey): GraphKey [projects/common/persistence/src/modules/graph-repository/graph-repository.entities.ts:251]
        └─> GraphRepository.keyOf(node: GraphKey | Node): GraphKey [projects/common/persistence/src/modules/graph-repository/graph-repository.entities.ts:238]
           ↳ The key of a node row or of a key.
          └─> graphRepositoryNoKeyMessage(entity: string): string [projects/common/persistence/src/modules/graph-repository/graph-repository.constants.ts:31]
             ↳ The entity has no single primary key to walk by.
```

**17. `GraphRepository.findChildren`** — depth 6 · orphan-root

```text
🚀 GraphRepository.findChildren(nodes: GraphNodes<Node>, options?: GraphFindOptions<Node>): Promise<Node[]> [projects/common/persistence/src/modules/graph-repository/graph-repository.entities.ts:417]
   ↳ The nodes one edge below `nodes`.
  └─> GraphRepository.findAdjacent(…): Promise<Node[]> [projects/common/persistence/src/modules/graph-repository/graph-repository.entities.ts:120]
     ↳ The nodes one edge from `nodes`.
    └─> GraphRepository.keysOf(nodes: GraphNodes<Node>): GraphKey[] [projects/common/persistence/src/modules/graph-repository/graph-repository.entities.ts:248]
       ↳ The keys of one node, a key, or a list of either.
      └─> GraphRepository.map(…)(node: Node | GraphKey): GraphKey [projects/common/persistence/src/modules/graph-repository/graph-repository.entities.ts:251]
        └─> GraphRepository.keyOf(node: GraphKey | Node): GraphKey [projects/common/persistence/src/modules/graph-repository/graph-repository.entities.ts:238]
           ↳ The key of a node row or of a key.
          └─> graphRepositoryNoKeyMessage(entity: string): string [projects/common/persistence/src/modules/graph-repository/graph-repository.constants.ts:31]
             ↳ The entity has no single primary key to walk by.
```

**18. `GraphRepository.findDescendants`** — depth 6 · orphan-root

```text
🚀 GraphRepository.findDescendants(nodes: GraphNodes<Node>, options?: GraphFindOptions<Node>): Promise<Node[]> [projects/common/persistence/src/modules/graph-repository/graph-repository.entities.ts:447]
   ↳ Every node beneath `nodes` through any number of edges, each once, never `nodes` themselves.
  └─> GraphRepository.findReachable(…): Promise<Node[]> [projects/common/persistence/src/modules/graph-repository/graph-repository.entities.ts:164]
     ↳ The nodes reached in `direction` from `nodes` through any number of edges, never `nodes` themselves.
    └─> GraphRepository.keysOf(nodes: GraphNodes<Node>): GraphKey[] [projects/common/persistence/src/modules/graph-repository/graph-repository.entities.ts:248]
       ↳ The keys of one node, a key, or a list of either.
      └─> GraphRepository.map(…)(node: Node | GraphKey): GraphKey [projects/common/persistence/src/modules/graph-repository/graph-repository.entities.ts:251]
        └─> GraphRepository.keyOf(node: GraphKey | Node): GraphKey [projects/common/persistence/src/modules/graph-repository/graph-repository.entities.ts:238]
           ↳ The key of a node row or of a key.
          └─> graphRepositoryNoKeyMessage(entity: string): string [projects/common/persistence/src/modules/graph-repository/graph-repository.constants.ts:31]
             ↳ The entity has no single primary key to walk by.
```

**19. `GraphRepository.findLeaves`** — depth 6 · orphan-root

```text
🚀 GraphRepository.findLeaves(options?: GraphFindOptions<Node>): Promise<Node[]> [projects/common/persistence/src/modules/graph-repository/graph-repository.entities.ts:455]
   ↳ The nodes with no children.
  └─> GraphRepository.findWithout(direction: GraphDirection, options?: GraphFindOptions<Node>): Promise<Node[]> [projects/common/persistence/src/modules/graph-repository/graph-repository.entities.ts:205]
     ↳ The nodes with no edge to another in `direction`.
    └─> GraphRepository.describeEdges(): GraphEdges [projects/common/persistence/src/modules/graph-repository/graph-repository.entities.ts:92]
       ↳ The edges walked: their repository, and the quoted names a walk needs.
      └─> GraphRepository.nameOf(property: string): string [projects/common/persistence/src/modules/graph-repository/graph-repository.entities.ts:103]
        └─> GraphRepository.quote(path: string): string [projects/common/persistence/src/modules/graph-repository/graph-repository.entities.ts:300]
           ↳ Quotes a dotted path the way the connection's driver does.
          └─> GraphRepository.map(…)(part: string): string [projects/common/persistence/src/modules/graph-repository/graph-repository.entities.ts:303]
```

**20. `GraphRepository.findParents`** — depth 6 · orphan-root

```text
🚀 GraphRepository.findParents(nodes: GraphNodes<Node>, options?: GraphFindOptions<Node>): Promise<Node[]> [projects/common/persistence/src/modules/graph-repository/graph-repository.entities.ts:460]
   ↳ The nodes one edge above `nodes`.
  └─> GraphRepository.findAdjacent(…): Promise<Node[]> [projects/common/persistence/src/modules/graph-repository/graph-repository.entities.ts:120]
     ↳ The nodes one edge from `nodes`.
    └─> GraphRepository.keysOf(nodes: GraphNodes<Node>): GraphKey[] [projects/common/persistence/src/modules/graph-repository/graph-repository.entities.ts:248]
       ↳ The keys of one node, a key, or a list of either.
      └─> GraphRepository.map(…)(node: Node | GraphKey): GraphKey [projects/common/persistence/src/modules/graph-repository/graph-repository.entities.ts:251]
        └─> GraphRepository.keyOf(node: GraphKey | Node): GraphKey [projects/common/persistence/src/modules/graph-repository/graph-repository.entities.ts:238]
           ↳ The key of a node row or of a key.
          └─> graphRepositoryNoKeyMessage(entity: string): string [projects/common/persistence/src/modules/graph-repository/graph-repository.constants.ts:31]
             ↳ The entity has no single primary key to walk by.
```

**21. `GraphRepository.findRoots`** — depth 6 · orphan-root

```text
🚀 GraphRepository.findRoots(options?: GraphFindOptions<Node>): Promise<Node[]> [projects/common/persistence/src/modules/graph-repository/graph-repository.entities.ts:484]
   ↳ The nodes with no parents.
  └─> GraphRepository.findWithout(direction: GraphDirection, options?: GraphFindOptions<Node>): Promise<Node[]> [projects/common/persistence/src/modules/graph-repository/graph-repository.entities.ts:205]
     ↳ The nodes with no edge to another in `direction`.
    └─> GraphRepository.describeEdges(): GraphEdges [projects/common/persistence/src/modules/graph-repository/graph-repository.entities.ts:92]
       ↳ The edges walked: their repository, and the quoted names a walk needs.
      └─> GraphRepository.nameOf(property: string): string [projects/common/persistence/src/modules/graph-repository/graph-repository.entities.ts:103]
        └─> GraphRepository.quote(path: string): string [projects/common/persistence/src/modules/graph-repository/graph-repository.entities.ts:300]
           ↳ Quotes a dotted path the way the connection's driver does.
          └─> GraphRepository.map(…)(part: string): string [projects/common/persistence/src/modules/graph-repository/graph-repository.entities.ts:303]
```

**22. `GraphRepository.withEdges`** — depth ≥ 6 · orphan-root

```text
🚀 GraphRepository.withEdges(edge: GraphEntity): this [projects/common/persistence/src/modules/graph-repository/graph-repository.entities.ts:502]
   ↳ This repository walking the rows of `edge`, an entity marked `@Graph` or `@DirectedAcyclicGraph`.
  └─> getGraphEdgeMetadata(source: GraphEntity): GraphEdgeMetadata [projects/common/persistence/src/modules/render/modules/render-entities/render-entities.utilities.ts:65]
     ↳ Describes `source` by its decorators, or its generated edge's.
    └─> requiredEdgeProperty(entity: GraphEntity, role: GraphEdgeRole): string [projects/common/persistence/src/modules/render/modules/render-entities/render-entities.utilities.ts:145]
       ↳ The one property under `role`, which an edge must have.
      └─> singleEdgeProperty(entity: GraphEntity, role: GraphEdgeRole): string | undefined [projects/common/persistence/src/modules/render/modules/render-entities/modules/render-entities-generated/render-entities-records.utilities.ts:82]
         ↳ The one property under `role`, or `undefined` when none is marked.
        └─> edgePropertiesOf(entity: GraphEntity, role: GraphEdgeRole): string[] [projects/common/persistence/src/modules/render/modules/render-entities/modules/render-entities-generated/render-entities-records.utilities.ts:45]
           ↳ The property names marked under `role` up the class chain, nearest class first and without repeats, so a redeclared…
          └─> classChain(entity: GraphEntity): object[] [projects/common/persistence/src/modules/render/modules/render-entities/modules/render-entities-generated/render-entities-records.utilities.ts:17]
             ↳ `entity` and each class it extends, nearest first, up to the first class with no base.
```

**23. `createDataSource`** — depth 6 · orphan-root

```text
🚀 createDataSource(…): DataSource [projects/common/persistence/src/modules/postgresql/modules/postgresql-connection/postgresql-connection.utilities.ts:62]
   ↳ The `DataSource` a project's TypeORM command-line entry exports, built from the same options as…
  └─> withGeneratedEntities(…): NonNullable<MixedList<string | Function | EntitySchema<any>> | undefined> [projects/common/persistence/src/modules/postgresql/modules/postgresql-connection/postgresql-connection.utilities.ts:291]
     ↳ `entities` plus the edge, node, and graph entities that each `@Graph` or `@DirectedAcyclicGraph` among them generates,…
    └─> generatedEntitiesOf(entities: readonly unknown[]): GraphEntity[] [projects/common/persistence/src/modules/render/modules/render-entities/modules/render-entities-generated/render-entities-generated.utilities.ts:56]
       ↳ The edge, node, and graph entities of each generated edge whose graph is among `entities`, other than those `entities`…
      └─> withGeneratedEdges(entities: readonly GraphEntity[]): GraphEntity[] [projects/common/persistence/src/modules/render/modules/render-entities/modules/render-entities-generated/render-entities-generated.utilities.ts:127]
         ↳ `entities` plus the edge, node, and graph entities of each generated edge in them, once each.
        └─> generatedEdgeOf(entity: GraphEntity): GraphGeneratedEdge | undefined [projects/common/persistence/src/modules/render/modules/render-entities/modules/render-entities-generated/render-entities-generated.utilities.ts:42]
           ↳ The edge entity `entity`, or a class it extends, generated, or is one.
          └─> classChain(entity: GraphEntity): object[] [projects/common/persistence/src/modules/render/modules/render-entities/modules/render-entities-generated/render-entities-records.utilities.ts:17]
             ↳ `entity` and each class it extends, nearest first, up to the first class with no base.
```

**24. `PostgresqlService.createTypeOrmOptions`** — depth ≥ 6 · orphan-root

```text
🚀 PostgresqlService.createTypeOrmOptions(): TypeOrmModuleOptions [projects/common/persistence/src/modules/postgresql/postgresql.service.ts:68]
   ↳ TypeORM's options for the project's connection, with the migrations it was given, if any.
  └─> PostgresqlConnectionService.typeOrmOptions(…): TypeOrmModuleOptions [projects/common/persistence/src/modules/postgresql/modules/postgresql-connection/postgresql-connection.service.ts:74]
     ↳ Builds TypeORM's module options for `connection`, expanding generated graph entities and retrying only non-migration…
    └─> generatedEntitiesOf(entities: readonly unknown[]): GraphEntity[] [projects/common/persistence/src/modules/render/modules/render-entities/modules/render-entities-generated/render-entities-generated.utilities.ts:56]
       ↳ The edge, node, and graph entities of each generated edge whose graph is among `entities`, other than those `entities`…
      └─> withGeneratedEdges(entities: readonly GraphEntity[]): GraphEntity[] [projects/common/persistence/src/modules/render/modules/render-entities/modules/render-entities-generated/render-entities-generated.utilities.ts:127]
         ↳ `entities` plus the edge, node, and graph entities of each generated edge in them, once each.
        └─> generatedEdgeOf(entity: GraphEntity): GraphGeneratedEdge | undefined [projects/common/persistence/src/modules/render/modules/render-entities/modules/render-entities-generated/render-entities-generated.utilities.ts:42]
           ↳ The edge entity `entity`, or a class it extends, generated, or is one.
          └─> classChain(entity: GraphEntity): object[] [projects/common/persistence/src/modules/render/modules/render-entities/modules/render-entities-generated/render-entities-records.utilities.ts:17]
             ↳ `entity` and each class it extends, nearest first, up to the first class with no base.
```

**25. `PostgresqlExportCommand.run`** — depth ≥ 5 · decorated-method

```text
🚀 PostgresqlExportCommand.run(…): Promise<void> [projects/common/persistence/src/modules/postgresql-utilities/modules/postgresql-export/postgresql-export.command.ts:243]
   ↳ Validates the options, then dumps the selected tables to `--file`, which a failed dump leaves untouched. `--dry-run`…
  └─> PostgresqlUtilitiesService.dump({ connection, content, file, tables, }: PostgresDumpOptions): Promise<void> [projects/common/persistence/src/modules/postgresql-utilities/postgresql-utilities.service.ts:190]
     ↳ Dumps exactly `tables` to a custom-format `file`; `--strict-names` makes a missing table an error.
    └─> PostgresqlUtilitiesService.run(…): Promise<PostgresClientOutput> [projects/common/persistence/src/modules/postgresql-utilities/postgresql-utilities.service.ts:150]
       ↳ Runs `tool` with its connection in the environment, resolving its output once it exits zero.
      └─> ExecutionService.executeAsync(command: Command, options?: ExecutionOptions): Promise<ExecutionResult> [projects/common/processes/src/modules/execution/execution.service.ts:292]
         ↳ Runs a command to completion without blocking. Never rejects.
        └─> ExecutionService.resolveSpawnOptions(…): SpawnOptions [projects/common/processes/src/modules/execution/execution.service.ts:124]
           ↳ A child's folder, environment, deadline and three standard streams.
```

**26. `PostgresqlModule.dataSourceFactory`** — depth 5 · orphan-root

```text
🚀 PostgresqlModule.dataSourceFactory(dataSourceOptions: DataSourceOptions | undefined): Promise<DataSource> [projects/common/persistence/src/modules/postgresql/postgresql.module.ts:38]
  └─> openDataSource(options: DataSourceOptions): Promise<DataSource> [projects/common/persistence/src/modules/postgresql/modules/postgresql-connection/postgresql-connection.utilities.ts:78]
     ↳ Opens a data source and applies its pending migrations.
    └─> runMigrationsLocked(dataSource: DataSource): Promise<void> [projects/common/persistence/src/modules/postgresql/modules/postgresql-connection/postgresql-connection.utilities.ts:253]
       ↳ Applies pending migrations, then the read-only login's grants, in one locked transaction, so instances starting…
      └─> postgresSetLocalSearchPath(schema: string): string [projects/common/persistence/src/modules/postgresql/modules/postgresql-connection/postgresql-connection.utilities.ts:223]
         ↳ Sets a transaction's `search_path` to `schema` alone.
        └─> assertUnquotedSchema(schema: string): void [projects/common/persistence/src/modules/postgresql/modules/postgresql-connection/postgresql-connection.utilities.ts:304]
           ↳ Refuses a schema name that could not be written unquoted in a search path.
```

**27. `postgresEnvironmentSchema`** — depth 4 · orphan-root

```text
🚀 postgresEnvironmentSchema(…): PostgresEnvironmentShape<Project> [projects/common/persistence/src/modules/postgresql/modules/postgresql-connection/postgresql-connection.utilities.ts:194]
   ↳ The zod fragment for a project's `<PROJECT>_POSTGRES_*` variables, which each application spreads into its own…
  └─> assertPostgresEnvironmentKeys(…): void [projects/common/persistence/src/modules/postgresql/modules/postgresql-connection/postgresql-connection.utilities.ts:38]
     ↳ Throws, naming each missing variable, unless `shape` has a key for every `<PROJECT>_POSTGRES_*` variable.
    └─> postgresEnvironmentKeys(project: string): string[] [projects/common/persistence/src/modules/postgresql/modules/postgresql-connection/postgresql-connection.utilities.ts:180]
       ↳ The `<PROJECT>_POSTGRES_*` variable names a project reads.
      └─> postgresEnvironmentKey(project: string, field: PostgresConnectionField): string [projects/common/persistence/src/modules/postgresql/modules/postgresql-connection/postgresql-connection.utilities.ts:166]
         ↳ The variable a project reads `field` from, such as `LEXICO_POSTGRES_DATABASE`.
```

**28. `PostgresqlPortForwardService.close`** — depth ≥ 4 · orphan-root

```text
🚀 PostgresqlPortForwardService.close(): Promise<void> [projects/common/persistence/src/modules/postgresql-sync/modules/postgresql-port-forward/postgresql-port-forward.service.ts:244]
  └─> PostgresqlPortForwardService.stop(child: ChildProcess): Promise<void> [projects/common/persistence/src/modules/postgresql-sync/modules/postgresql-port-forward/postgresql-port-forward.service.ts:192]
     ↳ Stops `child`, resolving once it has exited.
    └─> PostgresqlPortForwardService.anonymous(resolve: (value: void | PromiseLike<void>) => void): void [projects/common/persistence/src/modules/postgresql-sync/modules/postgresql-port-forward/postgresql-port-forward.service.ts:194]
      └─> PostgresqlPortForwardService.once(…)(): void [projects/common/persistence/src/modules/postgresql-sync/modules/postgresql-port-forward/postgresql-port-forward.service.ts:195]
```

**29. `DirectedAcyclicGraph`** — depth ≥ 3 · orphan-root

```text
🚀 DirectedAcyclicGraph(names?: Partial<GraphGeneratedNames>): ClassDecorator [projects/common/persistence/src/modules/render/modules/render-entities/render-entities.utilities.ts:31]
   ↳ Marks a directed acyclic graph. With `edge` and `nodes`, it generates the edge entity.
  └─> generatedNamesOf(…): GraphGeneratedNames | undefined [projects/common/persistence/src/modules/render/modules/render-entities/modules/render-entities-generated/render-entities-generated.utilities.ts:68]
     ↳ The names `options` carries, or `undefined` when it asks for no generation.
    └─> RenderEntitiesEdgeError.constructor(message: string): RenderEntitiesEdgeError [projects/common/persistence/src/modules/render/modules/render-entities/render-entities.constants.ts:109]
```

**30. `Graph`** — depth ≥ 3 · orphan-root

```text
🚀 Graph(options?: GraphEdgeOptions | GraphGeneratedOptions): ClassDecorator [projects/common/persistence/src/modules/render/modules/render-entities/render-entities.utilities.ts:82]
   ↳ Marks a graph, directed unless `directed` is false. With `edge` and `nodes`, it generates the edge entity.
  └─> generatedNamesOf(…): GraphGeneratedNames | undefined [projects/common/persistence/src/modules/render/modules/render-entities/modules/render-entities-generated/render-entities-generated.utilities.ts:68]
     ↳ The names `options` carries, or `undefined` when it asks for no generation.
    └─> RenderEntitiesEdgeError.constructor(message: string): RenderEntitiesEdgeError [projects/common/persistence/src/modules/render/modules/render-entities/render-entities.constants.ts:109]
```

**31. `AnalyticalIngestService.install`** — depth ≥ 3 · orphan-root

```text
🚀 AnalyticalIngestService.install(…): Promise<void> [projects/common/persistence/src/modules/postgresql/modules/analytical-ingest/analytical-ingest.service.ts:263]
   ↳ Installs the ingest of `tables` and its job, before any `USING ducklake` table.
  └─> AnalyticalIngestService.requireIdentifiers(names: readonly string[]): void [projects/common/persistence/src/modules/postgresql/modules/analytical-ingest/analytical-ingest.service.ts:184]
     ↳ Throws unless every name can go into SQL unquoted.
    └─> AnalyticalIngestService.find(…)(name: string): boolean [projects/common/persistence/src/modules/postgresql/modules/analytical-ingest/analytical-ingest.service.ts:185]
```

**32. `AnalyticalIngestService.uninstall`** — depth ≥ 3 · orphan-root

```text
🚀 AnalyticalIngestService.uninstall(queryRunner: QueryRunner, schema: string): Promise<void> [projects/common/persistence/src/modules/postgresql/modules/analytical-ingest/analytical-ingest.service.ts:351]
   ↳ Removes the triggers, procedure, change marks, and job, keeping the schema and its tables. For non-migrations.
  └─> AnalyticalIngestService.requireIdentifiers(names: readonly string[]): void [projects/common/persistence/src/modules/postgresql/modules/analytical-ingest/analytical-ingest.service.ts:184]
     ↳ Throws unless every name can go into SQL unquoted.
    └─> AnalyticalIngestService.find(…)(name: string): boolean [projects/common/persistence/src/modules/postgresql/modules/analytical-ingest/analytical-ingest.service.ts:185]
```

**33. `TypeormMigrationSqlExtractorService.visit`** — depth 3 · orphan-root

```text
🚀 TypeormMigrationSqlExtractorService.visit(node: ts.Node): void [projects/common/persistence/src/modules/typeorm-migration-sql/typeorm-migration-sql-extractor.service.ts:283]
  └─> TypeormMigrationSqlExtractorService.sqlFromQueryCall(…): string | undefined [projects/common/persistence/src/modules/typeorm-migration-sql/typeorm-migration-sql-extractor.service.ts:210]
     ↳ One migration SQL statement text extracted from a query call node.
    └─> TypeormMigrationSqlExtractorService.sqlLiteral(…): string | undefined [projects/common/persistence/src/modules/typeorm-migration-sql/typeorm-migration-sql-extractor.service.ts:233]
       ↳ SQL text from a query argument literal.
```

**34. `TypeormMigrationSqlExtractorService.visit`** — depth 3 · orphan-root

```text
🚀 TypeormMigrationSqlExtractorService.visit(node: ts.Node): void [projects/common/persistence/src/modules/typeorm-migration-sql/typeorm-migration-sql-extractor.service.ts:305]
  └─> TypeormMigrationSqlExtractorService.statementsFromClass(…): MigrationSqlStatements | undefined [projects/common/persistence/src/modules/typeorm-migration-sql/typeorm-migration-sql-extractor.service.ts:252]
     ↳ SQL statements extracted from a migration class declaration node.
    └─> TypeormMigrationSqlExtractorService.statementsFromMethod(…): string[] [projects/common/persistence/src/modules/typeorm-migration-sql/typeorm-migration-sql-extractor.service.ts:277]
       ↳ SQL statements extracted from one migration method body.
```

**35. `main`** — depth 2 · module-bootstrap

```text
🚀 main(): Promise<void> [projects/common/persistence/src/persistence.main.ts:11]
   ↳ Bootstraps the database command line with logs routed through a pino `LoggerService`.
  └─> createCommandFactoryOptions(…): Readonly<CommandFactoryRunOptions> [projects/common/persistence/src/persistence.constants.ts:10]
     ↳ Builds the options for `CommandFactory.run`, creating the logger when called.
```

**36. `GraphIncomingEdges`** — depth 2 · orphan-root

```text
🚀 GraphIncomingEdges(edge: string): PropertyDecorator [projects/common/persistence/src/modules/render/modules/render-entities/modules/render-entities-generated/render-entities-generated.utilities.ts:109]
   ↳ Marks a property of a node entity that lists the edge rows of the generated entity `edge` that end at the node.
  └─> reverseRelation(edge: string, inverse: "source" | "target"): PropertyDecorator [projects/common/persistence/src/modules/render/modules/render-entities/modules/render-entities-generated/render-entities-generated.utilities.ts:445]
     ↳ Registers the one-to-many side of edge `edge`'s `inverse` relation by name, as its class does not yet exist.
```

**37. `GraphOutgoingEdges`** — depth 2 · orphan-root

```text
🚀 GraphOutgoingEdges(edge: string): PropertyDecorator [projects/common/persistence/src/modules/render/modules/render-entities/modules/render-entities-generated/render-entities-generated.utilities.ts:117]
   ↳ Marks a property of a node entity that lists the edge rows of the generated entity `edge` that start at the node.
  └─> reverseRelation(edge: string, inverse: "source" | "target"): PropertyDecorator [projects/common/persistence/src/modules/render/modules/render-entities/modules/render-entities-generated/render-entities-generated.utilities.ts:445]
     ↳ Registers the one-to-many side of edge `edge`'s `inverse` relation by name, as its class does not yet exist.
```

**38. `GraphLabel`** — depth 2 · orphan-root

```text
🚀 GraphLabel(): PropertyDecorator [projects/common/persistence/src/modules/render/modules/render-entities/render-entities.utilities.ts:92]
   ↳ Marks a property as the label of each edge, optionally.
  └─> edgePropertyDecorator(role: GraphEdgeRole): PropertyDecorator [projects/common/persistence/src/modules/render/modules/render-entities/render-entities.utilities.ts:130]
     ↳ A property decorator that names the property under `role` on its class.
```

**39. `GraphSource`** — depth 2 · orphan-root

```text
🚀 GraphSource(): PropertyDecorator [projects/common/persistence/src/modules/render/modules/render-entities/render-entities.utilities.ts:97]
   ↳ Marks a property as the source endpoint of each edge.
  └─> edgePropertyDecorator(role: GraphEdgeRole): PropertyDecorator [projects/common/persistence/src/modules/render/modules/render-entities/render-entities.utilities.ts:130]
     ↳ A property decorator that names the property under `role` on its class.
```

**40. `GraphTarget`** — depth 2 · orphan-root

```text
🚀 GraphTarget(): PropertyDecorator [projects/common/persistence/src/modules/render/modules/render-entities/render-entities.utilities.ts:102]
   ↳ Marks a property as the target endpoint of each edge.
  └─> edgePropertyDecorator(role: GraphEdgeRole): PropertyDecorator [projects/common/persistence/src/modules/render/modules/render-entities/render-entities.utilities.ts:130]
     ↳ A property decorator that names the property under `role` on its class.
```

**41. `GraphWeight`** — depth 2 · orphan-root

```text
🚀 GraphWeight(): PropertyDecorator [projects/common/persistence/src/modules/render/modules/render-entities/render-entities.utilities.ts:107]
   ↳ Marks a property as the weight of each edge, optionally.
  └─> edgePropertyDecorator(role: GraphEdgeRole): PropertyDecorator [projects/common/persistence/src/modules/render/modules/render-entities/render-entities.utilities.ts:130]
     ↳ A property decorator that names the property under `role` on its class.
```

**42. `anonymous`** — depth 2 · orphan-root

```text
🚀 anonymous(target: object, propertyKey: string | symbol): void [projects/common/persistence/src/modules/render/modules/render-entities/render-entities.utilities.ts:131]
  └─> edgeRecordOf(target: object): GraphEdgeRecord [projects/common/persistence/src/modules/render/modules/render-entities/modules/render-entities-generated/render-entities-records.utilities.ts:61]
     ↳ The edge record for `target`, created empty on its first decorator.
```

**43. `GraphRepositoryModule.forFeature`** — depth 2 · orphan-root

```text
🚀 GraphRepositoryModule.forFeature(entities: readonly GraphEntity[]): DynamicModule [projects/common/persistence/src/modules/graph-repository/graph-repository.module.ts:28]
   ↳ Provides and exports a graph repository for each of `entities`.
  └─> GraphRepositoryModule.map(…)(…): { inject: (string | Function | Type<DataSource>)[]; provide: string | Function; useFactory: (dataSource: DataSource) => GraphRepository<object>; } [projects/common/persistence/src/modules/graph-repository/graph-repository.module.ts:29]
```

**44. `postgresEnvironment`** — depth 2 · orphan-root

```text
🚀 postgresEnvironment({ connection, project, }: PostgresEnvironmentSource): Record<string, string> [projects/common/persistence/src/modules/postgresql/modules/postgresql-connection/postgresql-connection.utilities.ts:147]
   ↳ `connection` as the project's `<PROJECT>_POSTGRES_*` variables: what to stub into the environment for a…
  └─> postgresEnvironmentKey(project: string, field: PostgresConnectionField): string [projects/common/persistence/src/modules/postgresql/modules/postgresql-connection/postgresql-connection.utilities.ts:166]
     ↳ The variable a project reads `field` from, such as `LEXICO_POSTGRES_DATABASE`.
```

**45. `QuerySqlBinder.get expressions`** — depth 2 · orphan-root

```text
🚀 QuerySqlBinder.get expressions(): readonly string[] [projects/common/persistence/src/modules/query-sql/query-sql.entities.ts:122]
   ↳ The common table expressions, in the order they were added.
  └─> QuerySqlBinder.map(…)([sql, name]: [string, string]): string [projects/common/persistence/src/modules/query-sql/query-sql.entities.ts:123]
```

**46. `anonymous`** — depth 2 · orphan-root

```text
🚀 anonymous(number: number, operands: readonly (number | undefined)[]): boolean [projects/common/persistence/src/modules/query-sql/modules/query-sql-filter/query-sql-filter.constants.ts:67]
  └─> every(…)(each: number | undefined): boolean [projects/common/persistence/src/modules/query-sql/modules/query-sql-filter/query-sql-filter.constants.ts:67]
```

**47. `QuerySqlLevelService.anonymous`** — depth 2 · orphan-root

```text
🚀 QuerySqlLevelService.anonymous(key: string): string [projects/common/persistence/src/modules/query-sql/modules/query-sql-level/query-sql-level.service.ts:129]
  └─> QuerySqlLevelService.numberKey(key: string): string [projects/common/persistence/src/modules/query-sql/modules/query-sql-level/query-sql-level.service.ts:189]
     ↳ A double's key as its slug: DuckDB writes a whole one as `2.0`, not `2`.
```

**48. `QuerySqlLevelService.anonymous`** — depth 2 · orphan-root

```text
🚀 QuerySqlLevelService.anonymous(key: string): string [projects/common/persistence/src/modules/query-sql/modules/query-sql-level/query-sql-level.service.ts:130]
  └─> QuerySqlLevelService.textKey(key: string): string [projects/common/persistence/src/modules/query-sql/modules/query-sql-level/query-sql-level.service.ts:242]
     ↳ A key as its slug, when nothing else writes it.
```

**49. `QuerySqlLevelService.anonymous`** — depth 2 · orphan-root

```text
🚀 QuerySqlLevelService.anonymous(key: string): string [projects/common/persistence/src/modules/query-sql/modules/query-sql-level/query-sql-level.service.ts:135]
  └─> QuerySqlLevelService.numberKey(key: string): string [projects/common/persistence/src/modules/query-sql/modules/query-sql-level/query-sql-level.service.ts:189]
     ↳ A double's key as its slug: DuckDB writes a whole one as `2.0`, not `2`.
```

**50. `QuerySqlLevelService.anonymous`** — depth 2 · orphan-root

```text
🚀 QuerySqlLevelService.anonymous(text: string): string [projects/common/persistence/src/modules/query-sql/modules/query-sql-level/query-sql-level.service.ts:150]
  └─> QuerySqlLevelService.textKey(key: string): string [projects/common/persistence/src/modules/query-sql/modules/query-sql-level/query-sql-level.service.ts:242]
     ↳ A key as its slug, when nothing else writes it.
```

**51. `PostgresqlPortForwardService.connect`** — depth ≥ 2 · orphan-root

```text
🚀 PostgresqlPortForwardService.connect(…): { database: string; host: string; port: number; password: string; username: string; } [projects/common/persistence/src/modules/postgresql-sync/modules/postgresql-port-forward/postgresql-port-forward.service.ts:248]
  └─> PostgresPortForwardError.constructor(message: string): PostgresPortForwardError [projects/common/persistence/src/modules/postgresql-sync/modules/postgresql-port-forward/postgresql-port-forward.constants.ts:45]
```

</details>

### Breadth

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `GraphRepository.searchPaths` | 7 | `GraphRepository.groupBy(…)`, `GraphRepository.groupBy`, `GraphRepository.groupBy(…)`, `GraphRepository.map(…)`, `GraphRepository.measureDistances`, `GraphRepository.flatMap(…)`, `GraphRepository.sort(…)` | `projects/common/persistence/src/modules/graph-repository/graph-repository.entities.ts:330` |
| `GraphRepository.findConnectedComponents` | 7 | `GraphRepository.findStored`, `GraphRepository.labelComponents`, `GraphRepository.map(…)`, `GraphRepository.groupBy(…)`, `GraphRepository.groupBy`, `GraphRepository.groupBy(…)`, `GraphRepository.map(…)` | `projects/common/persistence/src/modules/graph-repository/graph-repository.entities.ts:425` |
| `PostgresqlErdModelService.readModel` | 7 | `PostgresqlErdModelService.findEntityFiles`, `PostgresqlErdModelService.importEntityFiles`, `PostgresqlErdModelService.map(…)`, `PostgresqlErdModelService.readDerivedTables`, `PostgresqlErdModelService.map(…)`, `PostgresqlErdModelService.flatMap(…)`, `PostgresqlErdModelService.map(…)` | `projects/common/persistence/src/modules/postgresql-erd/modules/postgresql-erd-model/postgresql-erd-model.service.ts:330` |

<details>
<summary>478 more callables</summary>

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `RenderMermaidFlowchartService.drawFlowchart` | 7 | `RenderMermaidFlowchartService.fanOut`, `RenderMermaidFlowchartService.trails`, `RenderMermaidFlowchartService.trailsOf`, `RenderMermaidFlowchartService.loneNodes`, `RenderMermaidFlowchartService.subgraphLines`, `RenderMermaidFlowchartService.gridRows`, `RenderMermaidFlowchartService.flowchartText` | `projects/common/persistence/src/modules/render/modules/render-mermaid/modules/render-mermaid-flowchart/render-mermaid-flowchart.service.ts:299` |
| `RenderMermaidService.renderGraphMermaid` | 7 | `RenderMermaidFlowchartService.flowchartContext`, `RenderMermaidSectionsService.packNeighborhoods`, `RenderMermaidSectionsService.findNeighborhoods`, `RenderMermaidFlowchartService.drawFlowchart`, `RenderMermaidService.map(…)`, `RenderMermaidService.groupWarnings`, `RenderMermaidService.map(…)` | `projects/common/persistence/src/modules/render/modules/render-mermaid/render-mermaid.service.ts:285` |
| `PostgresqlErdCommand.run` | 7 | `PostgresqlErdCommand.plan`, `PostgresqlErdModelService.readModel`, `PostgresqlErdRenderService.splicePostgresqlErdMarkdown`, `PostgresqlErdCommand.staleFiles`, `PostgresqlErdCheckError.constructor`, `PostgresqlErdCommand.outputPaths`, `PostgresqlErdCommand.writeFiles` | `projects/common/persistence/src/modules/postgresql-erd/postgresql-erd.command.ts:142` |
| `QuerySqlPageService.compilePage` | 7 | `QuerySqlFilterService.compileFilter`, `QuerySqlPageService.map(…)`, `QuerySqlPageService.map(…)`, `QuerySqlPageService.map(…)`, `QuerySqlPageService.selectTerms`, `QuerySqlPageService.offsetPaging`, `QuerySqlBinder.joins` | `projects/common/persistence/src/modules/query-sql/modules/query-sql-page/query-sql-page.service.ts:147` |
| `PostgresqlMergeLinksService.linkTables` | 7 | `PostgresqlMergeLinksService.translatableKeys`, `PostgresqlMergeLinksService.cyclicKeys`, `PostgresqlMergeLinksService.mapsOf`, `PostgresqlMergeLinksService.withLinks`, `PostgresqlMergeLinksService.createMap`, `PostgresqlMergeLinksService.find(…)`, `PostgresqlMergeLinksService.readParents` | `projects/common/persistence/src/modules/postgresql-sync/modules/postgresql-merge/modules/postgresql-merge-links/postgresql-merge-links.service.ts:245` |
| `PostgresqlMergeRowsService.mergeRows` | 7 | `PostgresqlMergeRowsService.declarationsOf`, `PostgresqlMergeRowsService.linkStatementsOf`, `PostgresqlMergeRowsService.writeStatementsOf`, `PostgresqlMergeRowsService.pagesOf`, `PostgresqlMergeRowsService.verifyPage`, `PostgresqlMergeRowsService.upsertPage`, `PostgresqlMergeRowsService.advanceSequences` | `projects/common/persistence/src/modules/postgresql-sync/modules/postgresql-merge/modules/postgresql-merge-rows/postgresql-merge-rows.service.ts:281` |
| `PostgresqlMergeService.transfer` | 7 | `PostgresqlMergeCatalogService.tablesOf`, `PostgresqlMergeLimitsService.limitTables`, `PostgresqlMergeLinksService.foreignKeysOf`, `PostgresqlMergeLinksService.linkTables`, `PostgresqlMergeLinksService.orderTables`, `PostgresqlMergeRowsService.mergeRows`, `PostgresqlMergeRowsService.finishDeferred` | `projects/common/persistence/src/modules/postgresql-sync/modules/postgresql-merge/postgresql-merge.service.ts:165` |
| `PostgresqlMergeService.merge` | 7 | `PostgresqlMergeService.open`, `PostgresqlMergeService.begin`, `PostgresqlMergeService.transfer`, `PostgresqlMergeService.finish`, `PostgresqlMergeService.abort`, `PostgresqlMergeService.explain`, `PostgresqlMergeService.close` | `projects/common/persistence/src/modules/postgresql-sync/modules/postgresql-merge/postgresql-merge.service.ts:222` |
| `PostgresqlTransferService.run` | 7 | `PostgresqlTransferService.connect`, `PostgresqlTransferService.tablesOf`, `PostgresqlTransferService.announce`, `PostgresqlMergeService.merge`, `PostgresqlTransferService.replaceTables`, `PostgresqlTransferService.conclude`, `PostgresqlTransferService.refreshViews` | `projects/common/persistence/src/modules/postgresql-sync/modules/postgresql-transfer/postgresql-transfer.service.ts:240` |
| `PostgresqlExportCommand.plan` | 7 | `PostgresqlExportCommand.requireOption`, `PostgresqlExportCommand.selectContent`, `PostgresqlCredentialsService.parsePostgresUri`, `PostgresqlExportOptionsError.constructor`, `existingFileMessage`, `PostgresqlCredentialsService.maskPostgresCredentials`, `PostgresqlTablesService.qualifyTableNames` | `projects/common/persistence/src/modules/postgresql-utilities/modules/postgresql-export/postgresql-export.command.ts:92` |
| `PostgresqlImportCommand.plan` | 7 | `PostgresqlImportCommand.requireOption`, `PostgresqlImportCommand.selectContent`, `PostgresqlCredentialsService.parsePostgresUri`, `PostgresqlImportOptionsError.constructor`, `missingFileMessage`, `PostgresqlTablesService.qualifyTableNames`, `PostgresqlCredentialsService.maskPostgresCredentials` | `projects/common/persistence/src/modules/postgresql-utilities/modules/postgresql-import/postgresql-import.command.ts:142` |
| `IngestRunService.run` | 7 | `IngestRunService.open`, `postgresDataSourceOptions`, `IngestRunService.tablesOf`, `ingestStartMessage`, `IngestRunService.preview`, `IngestRunService.call`, `ingestDoneMessage` | `projects/common/persistence/src/modules/postgresql/modules/ingest-analytical-data/modules/ingest-run/ingest-run.service.ts:169` |
| `RenderOptionsService.plan` | 7 | `RenderOptionsParserService.requireGraphOptions`, `RenderOptionsParserService.parseGraphSource`, `RenderOptionsParserService.parseGraphRows`, `RenderOptionsParserService.parseGraphDrawing`, `RenderOptionsService.resolveGraphOutputs`, `RenderOptionsParserService.parseGraphPaging`, `RenderOptionsService.tableName` | `projects/common/persistence/src/modules/render/modules/render-options/render-options.service.ts:149` |
| `RenderEdgesLinksService.buildEdgeGraph` | 7 | `RenderEdgesLinksService.distinctLinks`, `RenderEdgesLinksService.flatMap(…)`, `RenderEdgesLinksService.startIds`, `RenderEdgesLinksService.map(…)`, `RenderEdgesLinksService.map(…)`, `RenderEdgesLinksService.map(…)`, `RenderEdgesCyclesService.findEdgesCycles` | `projects/common/persistence/src/modules/render/modules/render-edges/modules/render-edges-links/render-edges-links.service.ts:89` |
| `RenderEntitiesService.pickTree` | 7 | `RenderEntitiesService.treeCandidates`, `RenderEntitiesService.filter(…)`, `RenderEntitiesError.constructor`, `renderEntitiesNoTreeMessage`, `renderEntitiesNoTableMessage`, `RenderEntitiesService.tableNames`, `renderEntitiesSeveralTreesMessage` | `projects/common/persistence/src/modules/render/modules/render-entities/render-entities.service.ts:315` |
| `RenderNodesService.labelSql` | 7 | `RenderNodesService.isEntityClass`, `singleEdgeProperty`, `RenderNodesService.find(…)`, `RenderEntitiesEdgeError.constructor`, `renderNodesColumnMessage`, `RenderNodesService.map(…)`, `RenderOptionsSqlService.escapeName` | `projects/common/persistence/src/modules/render/modules/render-nodes/render-nodes.service.ts:59` |
| `RenderTreesService.loadTreeGraph` | 7 | `RenderTreesService.treeTable`, `RenderTreesService.treeSql`, `RenderTreesBatchesService.loadTreeRows`, `RenderTreesService.keepMatchingRows`, `RenderTreesService.orderByRank`, `RenderTreesGraphService.pageTreeRows`, `RenderTreesGraphService.buildTreeGraph` | `projects/common/persistence/src/modules/render/modules/render-command/modules/render-tree-data/modules/render-trees/render-trees.service.ts:135` |
| `RenderMermaidService.renderGraphFileTree` | 6 | `RenderMermaidService.indexNodes`, `RenderMermaidSectionsService.packNeighborhoods`, `RenderMermaidSectionsService.findNeighborhoods`, `RenderMermaidService.fileTreeLines`, `RenderMermaidService.map(…)`, `RenderMermaidService.map(…)` | `projects/common/persistence/src/modules/render/modules/render-mermaid/render-mermaid.service.ts:215` |
| `QuerySqlLevelService.valuesHeaded` | 6 | `QuerySqlBinder.bind`, `QuerySqlLevelService.rankedRow`, `QuerySqlFilterService.compileValueHeading`, `QuerySqlLevelService.overKeys`, `QuerySqlLevelService.aggregated`, `QuerySqlLevelService.groupingSql` | `projects/common/persistence/src/modules/query-sql/modules/query-sql-level/query-sql-level.service.ts:255` |
| `PostgresqlMergeCatalogService.readColumns` | 6 | `PostgresqlMergeCatalogService.map(…)`, `PostgresqlMergeCatalogService.map(…)`, `PostgresqlMergeCatalogService.filter(…)`, `PostgresqlMergeCatalogService.filter(…)`, `PostgresqlMergeCatalogService.columnsWhere`, `columnMismatchMessage` | `projects/common/persistence/src/modules/postgresql-sync/modules/postgresql-merge/modules/postgresql-merge-catalog/postgresql-merge-catalog.service.ts:79` |
| `PostgresqlMergeLimitsService.limitTables` | 6 | `PostgresqlMergeLimitsService.checkFilters`, `PostgresqlMergeLimitsService.map(…)`, `PostgresqlMergeLimitsService.limitedBy`, `PostgresqlMergeLimitsService.refuseCycles`, `PostgresqlMergeLimitsService.pathsFrom`, `PostgresqlMergeLimitsService.clauseOf` | `projects/common/persistence/src/modules/postgresql-sync/modules/postgresql-merge/modules/postgresql-merge-limits/postgresql-merge-limits.service.ts:163` |
| `PostgresqlExportCommand.run` | 6 | `PostgresqlExportCommand.plan`, `PostgresqlUtilitiesService.ensureTool`, `PostgresqlExportCommand.logDryRun`, `PostgresqlDumpService.describePostgresContent`, `PostgresqlUtilitiesService.dump`, `PostgresqlExportCommand.explain` | `projects/common/persistence/src/modules/postgresql-utilities/modules/postgresql-export/postgresql-export.command.ts:243` |
| `RenderOptionsService.checkOutputFile` | 6 | `RenderOptionsError.constructor`, `renderOptionsOutputDirectoryMessage`, `renderOptionsOutputExistsMessage`, `RenderOptionsService.nearestExistingFolder`, `RenderOptionsService.isWritable`, `renderOptionsOutputParentMessage` | `projects/common/persistence/src/modules/render/modules/render-options/render-options.service.ts:51` |
| `RenderEdgesService.loadEdgesGraph` | 6 | `RenderEdgesService.edgeReadSql`, `RenderEdgesService.edgeTable`, `RenderOptionsSqlService.selectPages`, `RenderEdgesService.flatMap(…)`, `RenderEdgesLinksService.buildEdgeGraph`, `renderEdgesIgnoredMessage` | `projects/common/persistence/src/modules/render/modules/render-edges/render-edges.service.ts:158` |
| `RenderEdgesService.pageEdgesGraph` | 6 | `RenderEdgesService.rootIds`, `renderEdgesPageMessage`, `RenderEdgesLinksService.reachableFrom`, `RenderEdgesLinksService.graphLinks`, `RenderEdgesService.filter(…)`, `RenderEdgesService.filter(…)` | `projects/common/persistence/src/modules/render/modules/render-edges/render-edges.service.ts:388` |
| `RenderEntitiesService.drawnEdge` | 6 | `RenderEntitiesService.filter(…)`, `RenderEntitiesError.constructor`, `renderEntitiesEdgeWrongKindMessage`, `RenderEntitiesService.tableNames`, `renderEntitiesSeveralEdgesMessage`, `RenderEntitiesService.map(…)` | `projects/common/persistence/src/modules/render/modules/render-entities/render-entities.service.ts:79` |
| `RenderTreesGraphService.pageTreeRows` | 6 | `RenderTreesGraphService.map(…)`, `RenderTreesGraphService.map(…)`, `RenderTreesGraphService.filter(…)`, `renderTreesPageMessage`, `RenderTreesGraphService.keepRowsIn`, `RenderTreesGraphService.subtreeIds` | `projects/common/persistence/src/modules/render/modules/render-command/modules/render-tree-data/modules/render-trees/modules/render-trees-graph/render-trees-graph.service.ts:338` |
| `RenderTreesService.keepMatchingRows` | 6 | `RenderOptionsSqlService.filterClause`, `RenderOptionsSqlService.selectPages`, `RenderTreesService.map(…)`, `RenderTreesGraphService.matchedAncestors`, `RenderTreesGraphService.matchedSubtrees`, `RenderTreesGraphService.keepRowsIn` | `projects/common/persistence/src/modules/render/modules/render-command/modules/render-tree-data/modules/render-trees/render-trees.service.ts:103` |
| `planEdge` | 5 | `assertSingleGeneration`, `assertOwnEndpointsUnmarked`, `edgeEndpoints`, `discardStaleEdge`, `assertNoCollision` | `projects/common/persistence/src/modules/render/modules/render-entities/modules/render-entities-generated/render-entities-generated.utilities.ts:325` |
| `PostgresqlErdModelService.importEntityFiles` | 5 | `PostgresqlErdModelService.isGraphEntity`, `PostgresqlErdModelService.some(…)`, `PostgresqlErdModelService.toSorted(…)`, `PostgresqlErdModelService.map(…)`, `withGeneratedEdges` | `projects/common/persistence/src/modules/postgresql-erd/modules/postgresql-erd-model/postgresql-erd-model.service.ts:222` |
| `RenderMermaidSectionsService.neighborhoodTitle` | 5 | `RenderMermaidSectionsService.map(…)`, `RenderMermaidSectionsService.filter(…)`, `RenderMermaidSectionsService.filter(…)`, `RenderMermaidSectionsService.map(…)`, `RenderMermaidSectionsService.find(…)` | `projects/common/persistence/src/modules/render/modules/render-mermaid/modules/render-mermaid-sections/render-mermaid-sections.service.ts:82` |
| `PostgresqlErdRenderService.renderPostgresqlErdModel` | 5 | `PostgresqlErdRenderService.filter(…)`, `PostgresqlErdRenderService.renderRelationship`, `PostgresqlErdRenderService.isEntityDetails`, `PostgresqlErdRenderService.renderEntityDefinition`, `PostgresqlErdRenderService.renderMermaidEntityName` | `projects/common/persistence/src/modules/postgresql-erd/modules/postgresql-erd-render/postgresql-erd-render.service.ts:188` |
| `PostgresqlErdRenderService.splicePostgresqlErdMarkdown` | 5 | `PostgresqlErdRenderService.renderPostgresqlErdSections(…)`, `PostgresqlErdSectionsService.renderPostgresqlErdSections`, `PostgresqlErdRenderService.findAnchorRange`, `PostgresqlErdRenderService.appendAnchoredBlock`, `PostgresqlErdRenderService.replaceAnchoredBlock` | `projects/common/persistence/src/modules/postgresql-erd/modules/postgresql-erd-render/postgresql-erd-render.service.ts:231` |
| `AnalyticalIngestService.install` | 5 | `AnalyticalIngestService.requireIdentifiers`, `AnalyticalIngestService.setDatabaseDuckLakePath`, `AnalyticalIngestService.map(…)`, `AnalyticalIngestService.queryCronDatabase(…)`, `AnalyticalIngestService.queryCronDatabase` | `projects/common/persistence/src/modules/postgresql/modules/analytical-ingest/analytical-ingest.service.ts:263` |
| `QuerySqlLinks.join` | 5 | `QuerySqlLinks.map(…)`, `QuerySqlLinks.map(…)`, `QuerySqlLinks.flatMap(…)`, `QuerySqlLinks.map(…)`, `QuerySqlLinks.map(…)` | `projects/common/persistence/src/modules/query-sql/query-sql.entities.ts:71` |
| `QuerySqlLevelService.pagedLevel` | 5 | `QuerySqlLevelService.map(…)`, `QuerySqlLevelService.map(…)`, `QuerySqlBinder.bind`, `QuerySqlLevelService.map(…)`, `QuerySqlLevelService.map(…)` | `projects/common/persistence/src/modules/query-sql/modules/query-sql-level/query-sql-level.service.ts:194` |
| `QuerySqlLevelService.compileLevel` | 5 | `QuerySqlFilterService.compileFilter`, `QuerySqlLevelService.map(…)`, `QuerySqlLevelService.headedSql`, `QuerySqlLevelService.measuresOf`, `QuerySqlLevelService.pagedLevel` | `projects/common/persistence/src/modules/query-sql/modules/query-sql-level/query-sql-level.service.ts:347` |
| `PostgresqlSeedService.limitsOf` | 5 | `PostgresqlSeedService.flatMap(…)`, `PostgresqlSeedService.find(…)`, `PostgresqlSeedError.constructor`, `PostgresqlSeedService.periodOf`, `PostgresqlSeedService.map(…)` | `projects/common/persistence/src/modules/postgresql-sync/modules/postgresql-seed/postgresql-seed.service.ts:65` |
| `PostgresqlSeedService.run` | 5 | `PostgresqlSeedService.kubeconfig`, `PostgresqlSeedService.runTarget`, `nothingToLoadMessage`, `PostgresqlSeedService.flatMap(…)`, `PostgresqlSeedService.flatMap(…)` | `projects/common/persistence/src/modules/postgresql-sync/modules/postgresql-seed/postgresql-seed.service.ts:225` |
| `PostgresqlUtilitiesService.recreatingRuns` | 5 | `PostgresqlViewsService.readingViews`, `PostgresqlUtilitiesService.map(…)`, `PostgresqlDumpService.dumpedTables`, `PostgresqlTablesService.quotePostgresTable`, `PostgresqlUtilitiesService.map(…)` | `projects/common/persistence/src/modules/postgresql-utilities/postgresql-utilities.service.ts:84` |
| `PostgresqlUtilitiesService.run` | 5 | `ExecutionService.executeAsync`, `PostgresqlCredentialsService.postgresProcessEnvironment`, `PostgresClientError.constructor`, `PostgresqlCredentialsService.maskPostgresCredentials`, `PostgresqlCredentialsService.describePostgresFailure` | `projects/common/persistence/src/modules/postgresql-utilities/postgresql-utilities.service.ts:150` |
| `PostgresqlUtilitiesService.truncate` | 5 | `PostgresqlCredentialsService.dataSource`, `PostgresqlUtilitiesService.truncatePostgresTables(…)`, `PostgresqlUtilitiesService.truncatePostgresTables`, `PostgresTruncateError.constructor`, `PostgresqlCredentialsService.maskPostgresCredentials` | `projects/common/persistence/src/modules/postgresql-utilities/postgresql-utilities.service.ts:344` |
| `PostgresqlMergeCatalogService.tablesOf` | 5 | `PostgresqlTablesService.quotePostgresTable`, `PostgresqlMergeCatalogService.checkNaturalKey`, `PostgresqlMergeCatalogService.readColumns`, `PostgresMergeError.constructor`, `missingMatchKeyMessage` | `projects/common/persistence/src/modules/postgresql-sync/modules/postgresql-merge/modules/postgresql-merge-catalog/postgresql-merge-catalog.service.ts:119` |
| `PostgresqlMergeLinksService.orderTables` | 5 | `PostgresqlMergeLinksService.map(…)`, `PostgresqlMergeLinksService.orderParentsFirst`, `PostgresqlMergeLinksService.map(…)`, `PostgresqlMergeLinksService.withoutDeferred`, `PostgresqlMergeLinksService.toSorted(…)` | `projects/common/persistence/src/modules/postgresql-sync/modules/postgresql-merge/modules/postgresql-merge-links/postgresql-merge-links.service.ts:304` |
| `PostgresqlTransferService.replaceTables` | 5 | `PostgresqlUtilitiesService.ensureTool`, `replaceDryRunMessage`, `PostgresqlUtilitiesService.dump`, `PostgresqlUtilitiesService.restore`, `PostgresqlUtilitiesService.list` | `projects/common/persistence/src/modules/postgresql-sync/modules/postgresql-transfer/postgresql-transfer.service.ts:169` |
| `PostgresqlSyncCommand.plan` | 5 | `PostgresqlSyncOptionsError.constructor`, `PostgresqlSyncCommand.map(…)`, `PostgresqlSyncCommand.localOf`, `PostgresqlSyncCommand.filtersOf`, `replaceFilterMessage` | `projects/common/persistence/src/modules/postgresql-sync/postgresql-sync.command.ts:91` |
| `PostgresqlImportCommand.run` | 5 | `PostgresqlImportCommand.check`, `PostgresqlImportCommand.logDryRun`, `PostgresqlDumpService.describePostgresContent`, `PostgresqlImportCommand.truncate`, `PostgresqlImportCommand.restore` | `projects/common/persistence/src/modules/postgresql-utilities/modules/postgresql-import/postgresql-import.command.ts:356` |
| `RenderService.emit` | 5 | `RenderMermaidService.renderGraphPagesMarkdown`, `RenderOptionsService.renderGraphJson`, `RenderService.map(…)`, `RenderOptionsService.writeGraphOutputs`, `RenderService.map(…)` | `projects/common/persistence/src/modules/render/render.service.ts:39` |
| `RenderEdgesCyclesService.findEdgesCycles` | 5 | `RenderEdgesCyclesService.vertexOf`, `RenderEdgesCyclesService.enterVertex`, `RenderEdgesCyclesService.stepFrame`, `RenderEdgesCyclesService.toSorted(…)`, `RenderEdgesCyclesService.map(…)` | `projects/common/persistence/src/modules/render/modules/render-edges/modules/render-edges-cycles/render-edges-cycles.service.ts:92` |
| `RenderEdgesLinksService.startIds` | 5 | `RenderEdgesLinksService.map(…)`, `RenderEdgesLinksService.filter(…)`, `RenderEdgesLinksService.filter(…)`, `RenderEdgesLinksService.linksOf`, `RenderEdgesLinksService.reachableFrom` | `projects/common/persistence/src/modules/render/modules/render-edges/modules/render-edges-links/render-edges-links.service.ts:60` |
| `RenderEdgesService.columnOf` | 5 | `RenderEdgesService.find(…)`, `RenderEntitiesEdgeError.constructor`, `renderEdgesColumnMessage`, `RenderEdgesService.map(…)`, `RenderOptionsSqlService.escapeName` | `projects/common/persistence/src/modules/render/modules/render-edges/render-edges.service.ts:96` |
| `RenderEdgesService.withoutHidden` | 5 | `RenderEdgesService.filter(…)`, `RenderMermaidService.truncationParts`, `RenderEdgesService.map(…)`, `RenderEdgesService.filter(…)`, `RenderEdgesService.filter(…)` | `projects/common/persistence/src/modules/render/modules/render-edges/render-edges.service.ts:303` |
| `RenderEdgesService.limitEdgesGraph` | 5 | `RenderEdgesLinksService.graphLinks`, `RenderEdgesService.rootIds`, `RenderEdgesService.withoutHidden`, `RenderEdgesLinksService.reachableFrom`, `RenderEdgesService.walkEdges` | `projects/common/persistence/src/modules/render/modules/render-edges/render-edges.service.ts:343` |
| `RenderEdgesService.load` | 5 | `RenderOptionsColumnsService.resolveGraphView`, `RenderOptionsColumnsService.graphColumns`, `RenderEdgesService.loadEdgesGraph`, `RenderEdgesService.limitEdgesGraph`, `RenderEdgesService.pageEdgesGraph` | `projects/common/persistence/src/modules/render/modules/render-edges/render-edges.service.ts:361` |
| `RenderEntitiesService.namedEdges` | 5 | `RenderEntitiesService.filter(…)`, `RenderEntitiesError.constructor`, `renderEntitiesNoEdgeMessage`, `renderEntitiesNoEdgeTableMessage`, `RenderEntitiesService.tableNames` | `projects/common/persistence/src/modules/render/modules/render-entities/render-entities.service.ts:138` |
| `RenderNodesService.relabel` | 5 | `RenderNodesService.joinedMetadata`, `RenderNodesService.relabelGraph`, `RenderNodesService.labels`, `RenderNodesService.nodeIds`, `RenderNodesService.edgeLabels` | `projects/common/persistence/src/modules/render/modules/render-nodes/render-nodes.service.ts:149` |
| `RenderDirectedAcyclicGraphDataCommand.run` | 5 | `RenderOptionsService.plan`, `RenderCommandService.dryRun`, `RenderEntitiesService.prepareEdge`, `RenderEntitiesService.describeEdge`, `RenderService.render` | `projects/common/persistence/src/modules/render/modules/render-command/modules/render-directed-acyclic-graph-data/render-directed-acyclic-graph-data.command.ts:176` |
| `RenderGraphDataCommand.run` | 5 | `RenderOptionsService.plan`, `RenderCommandService.dryRun`, `RenderEntitiesService.prepareEdge`, `RenderEntitiesService.describeEdge`, `RenderService.render` | `projects/common/persistence/src/modules/render/modules/render-command/modules/render-graph-data/render-graph-data.command.ts:176` |
| `RenderTreesGraphService.capTree` | 5 | `RenderTreesGraphService.childrenByParent`, `RenderTreesGraphService.map(…)`, `RenderTreesGraphService.filter(…)`, `RenderTreesGraphService.walkTree`, `RenderTreesGraphService.filter(…)` | `projects/common/persistence/src/modules/render/modules/render-command/modules/render-tree-data/modules/render-trees/modules/render-trees-graph/render-trees-graph.service.ts:38` |
| `RenderTreesGraphService.limitTreeGraph` | 5 | `RenderTreesGraphService.capTree`, `RenderMermaidService.truncationParts`, `RenderTreesGraphService.map(…)`, `RenderTreesGraphService.filter(…)`, `RenderTreesGraphService.filter(…)` | `projects/common/persistence/src/modules/render/modules/render-command/modules/render-tree-data/modules/render-trees/modules/render-trees-graph/render-trees-graph.service.ts:227` |
| `RenderTreesBatchesService.readLevels` | 5 | `RenderOptionsSqlService.selectPages`, `RenderTreesBatchesService.rowsSql`, `RenderTreesBatchesService.admitRows`, `RenderTreesBatchesService.chunkIds`, `RenderTreesBatchesService.filter(…)` | `projects/common/persistence/src/modules/render/modules/render-command/modules/render-tree-data/modules/render-trees/modules/render-trees-batches/render-trees-batches.service.ts:86` |
| `RenderTreesService.treeTable` | 5 | `RenderTreesService.graphTreeEdge`, `RenderTreesGraphService.requireTreeMetadata`, `RenderTreesService.find(…)`, `RenderOptionsSqlService.escapeName`, `RenderTreesService.fieldColumn` | `projects/common/persistence/src/modules/render/modules/render-command/modules/render-tree-data/modules/render-trees/render-trees.service.ts:305` |
| `RenderTreesService.load` | 5 | `RenderOptionsColumnsService.graphColumns`, `RenderOptionsColumnsService.resolveGraphView`, `RenderTreesService.sortsOf`, `RenderTreesService.loadTreeGraph`, `RenderTreesGraphService.limitTreeGraph` | `projects/common/persistence/src/modules/render/modules/render-command/modules/render-tree-data/modules/render-trees/render-trees.service.ts:363` |
| `TypeormMigrationSqlExtractorService.synchronize` | 5 | `TypeormMigrationSqlExtractorService.targets`, `TypeormMigrationSqlExtractorService.migrationFiles`, `TypeormMigrationSqlExtractorService.migrationOption`, `TypeormMigrationSqlExtractorService.synchronizeMigration`, `TypeormMigrationSqlExtractorService.migrationSqlPaths` | `projects/common/persistence/src/modules/typeorm-migration-sql/typeorm-migration-sql-extractor.service.ts:410` |
| `TypeormMigrationSqlExtractorService.targets` | 5 | `TypeormMigrationSqlExtractorService.explicitTarget`, `TypeormMigrationSqlExtractorService.projectJsonPaths`, `TypeormMigrationSqlExtractorService.map(…)`, `TypeormMigrationSqlExtractorService.filter(…)`, `TypeormMigrationSqlExtractorService.map(…)` | `projects/common/persistence/src/modules/typeorm-migration-sql/typeorm-migration-sql-extractor.service.ts:465` |
| `generateEdgeEntity` | 4 | `resolveNodes`, `planEdge`, `buildEdge`, `rememberEdge` | `projects/common/persistence/src/modules/render/modules/render-entities/modules/render-entities-generated/render-entities-generated.utilities.ts:90` |
| `buildEdge` | 4 | `namedClass`, `registerEdge`, `registerIndices`, `recordEdge` | `projects/common/persistence/src/modules/render/modules/render-entities/modules/render-entities-generated/render-entities-generated.utilities.ts:199` |
| `getGraphEdgeDeclaration` | 4 | `edgeDeclarationsOf`, `RenderEntitiesEdgeError.constructor`, `renderEntitiesEdgeNoKindMessage`, `renderEntitiesEdgeKindsMessage` | `projects/common/persistence/src/modules/render/modules/render-entities/render-entities.utilities.ts:44` |
| `getGraphEdgeMetadata` | 4 | `generatedEdgeOf`, `getGraphEdgeDeclaration`, `singleEdgeProperty`, `requiredEdgeProperty` | `projects/common/persistence/src/modules/render/modules/render-entities/render-entities.utilities.ts:65` |
| `GraphRepository.constructor` | 4 | `graphRepositoryNoKeyMessage`, `isGraphEntity`, `generatedEdgeOf`, `getGraphEdgeMetadata` | `projects/common/persistence/src/modules/graph-repository/graph-repository.entities.ts:58` |
| `GraphRepository.describeEdges` | 4 | `graphRepositoryNoEdgeMessage`, `graphRepositoryUndirectedMessage`, `GraphRepository.nameOf`, `GraphRepository.rowsOf` | `projects/common/persistence/src/modules/graph-repository/graph-repository.entities.ts:92` |
| `GraphRepository.findReachable` | 4 | `GraphRepository.keysOf`, `GraphRepository.describeEdges`, `GraphRepository.quote`, `GraphRepository.reachable` | `projects/common/persistence/src/modules/graph-repository/graph-repository.entities.ts:164` |
| `GraphRepository.findStored` | 4 | `GraphRepository.describeEdges`, `GraphRepository.map(…)`, `GraphRepository.filter(…)`, `GraphRepository.toEdges` | `projects/common/persistence/src/modules/graph-repository/graph-repository.entities.ts:187` |
| `GraphRepository.toPaths` | 4 | `GraphRepository.map(…)`, `GraphRepository.map(…)`, `GraphRepository.filter(…)`, `GraphRepository.map(…)` | `projects/common/persistence/src/modules/graph-repository/graph-repository.entities.ts:381` |
| `GraphRepository.findPaths` | 4 | `GraphRepository.keyOf`, `GraphRepository.findEdgesBetween`, `GraphRepository.searchPaths`, `GraphRepository.toPaths` | `projects/common/persistence/src/modules/graph-repository/graph-repository.entities.ts:468` |
| `PostgresqlErdModelService.getEntityModel` | 4 | `PostgresqlErdModelService.getEntityTargets`, `PostgresqlErdModelService.find(…)`, `PostgresqlErdModelService.getEntityColumns`, `PostgresqlErdModelService.getEntityRelations` | `projects/common/persistence/src/modules/postgresql-erd/modules/postgresql-erd-model/postgresql-erd-model.service.ts:142` |
| `PostgresqlErdModelService.readDerivedTables` | 4 | `PostgresqlErdModelService.withRelationTargets`, `PostgresqlErdModelService.toSorted(…)`, `PostgresqlErdModelService.map(…)`, `PostgresqlErdModelService.filter(…)` | `projects/common/persistence/src/modules/postgresql-erd/modules/postgresql-erd-model/postgresql-erd-model.service.ts:277` |
| `PostgresqlErdSectionsService.groupPostgresqlErdTables` | 4 | `PostgresqlErdSectionsService.connectTables`, `PostgresqlErdSectionsService.indexTables`, `PostgresqlErdSectionsService.tableOf`, `PostgresqlErdSectionsService.groupTitle` | `projects/common/persistence/src/modules/postgresql-erd/modules/postgresql-erd-sections/postgresql-erd-sections.service.ts:65` |
| `PostgresqlErdSectionsService.renderPostgresqlErdSections` | 4 | `PostgresqlErdSectionsService.groupPostgresqlErdTables`, `RenderMermaidSectionsService.fencedBlock`, `RenderMermaidSectionsService.slugger`, `RenderMermaidSectionsService.markdownText` | `projects/common/persistence/src/modules/postgresql-erd/modules/postgresql-erd-sections/postgresql-erd-sections.service.ts:136` |
| `AnalyticalIngestService.repairSession` | 4 | `AnalyticalIngestService.attempt(…)`, `AnalyticalIngestService.attempt`, `AnalyticalIngestService.attempt(…)`, `AnalyticalIngestService.attempt(…)` | `projects/common/persistence/src/modules/postgresql/modules/analytical-ingest/analytical-ingest.service.ts:157` |
| `AnalyticalIngestService.query` | 4 | `AnalyticalIngestService.sortedStatement`, `AnalyticalIngestService.takeQueryPlace`, `AnalyticalIngestService.queryInTransaction`, `AnalyticalIngestService.giveBackQueryPlace` | `projects/common/persistence/src/modules/postgresql/modules/analytical-ingest/analytical-ingest.service.ts:322` |
| `QuerySqlFilterService.compileCondition` | 4 | `QuerySqlFilterService.columnSql`, `QuerySqlFilterService.rangeSql`, `QuerySqlFilterService.heldSql`, `QuerySqlFilterService.numberSql` | `projects/common/persistence/src/modules/query-sql/modules/query-sql-filter/query-sql-filter.service.ts:70` |
| `QuerySqlFilterService.namedValues` | 4 | `QuerySqlFilterService.every(…)`, `QuerySqlFilterService.numberTest`, `QuerySqlFilterService.filter(…)`, `QuerySqlFilterService.map(…)` | `projects/common/persistence/src/modules/query-sql/modules/query-sql-filter/query-sql-filter.service.ts:150` |
| `QuerySqlFilterService.numberSql` | 4 | `QuerySqlFilterService.numberTest`, `QuerySqlFilterService.filter(…)`, `QuerySqlBinder.holds`, `QuerySqlFilterService.map(…)` | `projects/common/persistence/src/modules/query-sql/modules/query-sql-filter/query-sql-filter.service.ts:167` |
| `QuerySqlFilterService.map(…)` | 4 | `QuerySqlBinder.holds`, `QuerySqlFilterService.flatMap(…)`, `QuerySqlFilterService.joined`, `QuerySqlFilterService.map(…)` | `projects/common/persistence/src/modules/query-sql/modules/query-sql-filter/query-sql-filter.service.ts:298` |
| `QuerySqlLevelService.groupingSql` | 4 | `QuerySqlLevelService.map(…)`, `QuerySqlLevelService.map(…)`, `QuerySqlLevelService.map(…)`, `QuerySqlBinder.joins` | `projects/common/persistence/src/modules/query-sql/modules/query-sql-level/query-sql-level.service.ts:59` |
| `QuerySqlLevelService.compileHeadingJoin` | 4 | `QuerySqlLevelService.keyOf`, `QuerySqlLevelService.linkRows`, `QuerySqlLevelService.some(…)`, `QuerySqlLevelService.flatMap(…)` | `projects/common/persistence/src/modules/query-sql/modules/query-sql-level/query-sql-level.service.ts:305` |
| `PostgresqlSeedService.plan` | 4 | `PostgresqlSeedService.flatMap(…)`, `PostgresqlSeedError.constructor`, `PostgresqlSeedService.map(…)`, `PostgresqlSeedService.limitsOf` | `projects/common/persistence/src/modules/postgresql-sync/modules/postgresql-seed/postgresql-seed.service.ts:197` |
| `PostgresqlDumpService.selectPostgresDumpEntries` | 4 | `PostgresqlDumpService.map(…)`, `PostgresqlDumpService.every(…)`, `PostgresqlDumpService.filter(…)`, `PostgresqlDumpService.every(…)` | `projects/common/persistence/src/modules/postgresql-utilities/modules/postgresql-dump/postgresql-dump.service.ts:148` |
| `PostgresqlUtilitiesService.ensureTool` | 4 | `ExecutionService.executeAsync`, `PostgresClientToolError.constructor`, `PostgresqlCredentialsService.describePostgresFailure`, `PostgresqlUtilitiesService.parsePostgresMajorVersion` | `projects/common/persistence/src/modules/postgresql-utilities/postgresql-utilities.service.ts:214` |
| `PostgresqlUtilitiesService.listTables` | 4 | `PostgresqlCredentialsService.dataSource`, `PostgresqlUtilitiesService.map(…)`, `PostgresListTablesError.constructor`, `PostgresqlCredentialsService.maskPostgresCredentials` | `projects/common/persistence/src/modules/postgresql-utilities/postgresql-utilities.service.ts:262` |
| `PostgresqlUtilitiesService.restore` | 4 | `PostgresqlUtilitiesService.writeRestoreList`, `PostgresqlDumpService.postgresContentFlags`, `PostgresqlUtilitiesService.recreatingRuns`, `PostgresqlUtilitiesService.run` | `projects/common/persistence/src/modules/postgresql-utilities/postgresql-utilities.service.ts:301` |
| `PostgresqlUtilitiesService.truncatePostgresTables` | 4 | `PostgresqlUtilitiesService.map(…)`, `PostgresqlUtilitiesService.postgresErrorCode`, `PostgresqlUtilitiesService.map(…)`, `PostgresReferencedTablesError.constructor` | `projects/common/persistence/src/modules/postgresql-utilities/postgresql-utilities.service.ts:374` |
| `PostgresqlMergeLimitsService.checkFilters` | 4 | `PostgresqlMergeLimitsService.find(…)`, `PostgresMergeError.constructor`, `skippedFilterMessage`, `emptyFilterMessage` | `projects/common/persistence/src/modules/postgresql-sync/modules/postgresql-merge/modules/postgresql-merge-limits/postgresql-merge-limits.service.ts:42` |
| `PostgresqlMergeRowsService.verifyPage` | 4 | `PostgresqlMergeRowsService.findValues`, `PostgresMergeError.constructor`, `unresolvedLinkMessage`, `primaryKeyCollisionMessage` | `projects/common/persistence/src/modules/postgresql-sync/modules/postgresql-merge/modules/postgresql-merge-rows/postgresql-merge-rows.service.ts:175` |
| `PostgresqlMergeRowsService.writeStatementsOf` | 4 | `PostgresqlMergeSqlService.translatedRowsSql`, `PostgresqlMergeSqlService.collisionSql`, `PostgresqlMergeSqlService.fillMapSql`, `PostgresqlMergeSqlService.upsertPageSql` | `projects/common/persistence/src/modules/postgresql-sync/modules/postgresql-merge/modules/postgresql-merge-rows/postgresql-merge-rows.service.ts:248` |
| `PostgresqlPortForwardService.start` | 4 | `PostgresqlPortForwardService.on(…)`, `PostgresqlPortForwardService.anonymous`, `PostgresPortForwardError.constructor`, `PostgresqlPortForwardService.forwardFailureMessage` | `projects/common/persistence/src/modules/postgresql-sync/modules/postgresql-port-forward/postgresql-port-forward.service.ts:143` |
| `PostgresqlPortForwardService.anonymous` | 4 | `PostgresqlPortForwardService.setTimeout(…)`, `PostgresqlPortForwardService.on(…)`, `PostgresqlPortForwardService.once(…)`, `PostgresqlPortForwardService.once(…)` | `projects/common/persistence/src/modules/postgresql-sync/modules/postgresql-port-forward/postgresql-port-forward.service.ts:162` |
| `PostgresqlPortForwardService.open` | 4 | `PostgresqlPortForwardService.readRole`, `PostgresqlPortForwardService.freePort`, `PostgresqlPortForwardService.start`, `PostgresqlPortForwardService.guard` | `projects/common/persistence/src/modules/postgresql-sync/modules/postgresql-port-forward/postgresql-port-forward.service.ts:227` |
| `PostgresqlRefreshService.refresh` | 4 | `PostgresqlCredentialsService.dataSource`, `PostgresqlRefreshService.map(…)`, `PostgresqlRefreshService.map(…)`, `PostgresqlRefreshService.refreshInOrder` | `projects/common/persistence/src/modules/postgresql-sync/modules/postgresql-refresh/postgresql-refresh.service.ts:70` |
| `PostgresqlTransferService.tablesOf` | 4 | `PostgresqlUtilitiesService.listTables`, `PostgresqlTablesService.qualifyTableNames`, `PostgresqlTransferError.constructor`, `noTablesMessage` | `projects/common/persistence/src/modules/postgresql-sync/modules/postgresql-transfer/postgresql-transfer.service.ts:216` |
| `PostgresqlSyncCommand.filtersOf` | 4 | `PostgresqlTablesService.qualifyTableNames`, `PostgresqlSyncCommand.map(…)`, `PostgresqlSyncOptionsError.constructor`, `repeatedFilterMessage` | `projects/common/persistence/src/modules/postgresql-sync/postgresql-sync.command.ts:54` |
| `PostgresqlImportCommand.check` | 4 | `PostgresqlImportCommand.plan`, `PostgresqlUtilitiesService.ensureTool`, `PostgresqlUtilitiesService.list`, `PostgresqlImportCommand.ensureContents` | `projects/common/persistence/src/modules/postgresql-utilities/modules/postgresql-import/postgresql-import.command.ts:79` |
| `PostgresqlImportCommand.logDryRun` | 4 | `PostgresqlDumpService.dumpedTables`, `PostgresqlImportCommand.map(…)`, `PostgresqlImportCommand.dryRunMessages(…)`, `dryRunMessages` | `projects/common/persistence/src/modules/postgresql-utilities/modules/postgresql-import/postgresql-import.command.ts:120` |
| `PostgresqlImportCommand.restore` | 4 | `PostgresqlUtilitiesService.restore`, `PostgresqlImportRestoreError.constructor`, `truncatedMessage`, `rolledBackMessage` | `projects/common/persistence/src/modules/postgresql-utilities/modules/postgresql-import/postgresql-import.command.ts:200` |
| `PostgresqlImportCommand.truncate` | 4 | `PostgresqlUtilitiesService.truncate`, `PostgresqlImportCleanError.constructor`, `referencedTablesMessage`, `notTruncatedMessage` | `projects/common/persistence/src/modules/postgresql-utilities/modules/postgresql-import/postgresql-import.command.ts:245` |
| `RenderOptionsColumnsService.assertComparable` | 4 | `RenderOptionsError.constructor`, `renderOptionsComparisonKindMessage`, `renderOptionsNumberValueMessage`, `renderOptionsDateValueMessage` | `projects/common/persistence/src/modules/render/modules/render-options/modules/render-options-columns/render-options-columns.service.ts:46` |
| `RenderService.render` | 4 | `RenderService.readPages`, `RenderMermaidService.render`, `RenderService.emit`, `RenderOptionsService.maskedError` | `projects/common/persistence/src/modules/render/render.service.ts:120` |
| `RenderEdgesService.edgeReadSql` | 4 | `RenderOptionsSqlService.filterClause`, `RenderOptionsSqlService.sortClause`, `RenderEdgesService.map(…)`, `RenderEdgesService.edgeColumnsSql` | `projects/common/persistence/src/modules/render/modules/render-edges/render-edges.service.ts:71` |
| `RenderEntitiesService.edgeCandidates` | 4 | `RenderEntitiesService.edgeEntities`, `RenderEntitiesGeneratedService.generatedEdge`, `getGraphEdgeDeclaration`, `RenderEntitiesService.tableName` | `projects/common/persistence/src/modules/render/modules/render-entities/render-entities.service.ts:107` |
| `RenderEntitiesService.prepareEdge` | 4 | `RenderEntitiesService.load`, `RenderEntitiesService.createDataSource`, `RenderEntitiesService.pickEdge`, `RenderEntitiesService.assertColumns` | `projects/common/persistence/src/modules/render/modules/render-entities/render-entities.service.ts:347` |
| `RenderEntitiesService.prepareTree` | 4 | `RenderEntitiesService.load`, `RenderEntitiesService.createDataSource`, `RenderEntitiesService.pickTree`, `RenderEntitiesService.assertColumns` | `projects/common/persistence/src/modules/render/modules/render-entities/render-entities.service.ts:372` |
| `RenderTreesBatchesService.loadTreeRows` | 4 | `RenderTreesBatchesService.assertBatchSize`, `RenderTreesBatchesService.rankIds`, `RenderTreesBatchesService.readLevels`, `RenderTreesGraphService.orderRowsByRank` | `projects/common/persistence/src/modules/render/modules/render-command/modules/render-tree-data/modules/render-trees/modules/render-trees-batches/render-trees-batches.service.ts:152` |
| `RenderTreesService.graphTreeEdge` | 4 | `isGraphEntity`, `generatedEdgeOf`, `RenderOptionsSqlService.escapeName`, `RenderTreesService.column` | `projects/common/persistence/src/modules/render/modules/render-command/modules/render-tree-data/modules/render-trees/render-trees.service.ts:69` |
| `RenderTreesService.orderByRank` | 4 | `RenderOptionsSqlService.selectPages`, `RenderOptionsSqlService.sortClause`, `RenderTreesGraphService.orderRowsByRank`, `RenderTreesService.map(…)` | `projects/common/persistence/src/modules/render/modules/render-command/modules/render-tree-data/modules/render-trees/render-trees.service.ts:186` |
| `RenderTreeDataCommand.run` | 4 | `RenderOptionsService.plan`, `RenderCommandService.dryRun`, `RenderEntitiesService.prepareTree`, `RenderService.render` | `projects/common/persistence/src/modules/render/modules/render-command/modules/render-tree-data/render-tree-data.command.ts:203` |
| `TypeormMigrationSqlExtractorService.synchronizeMigration` | 4 | `TypeormMigrationSqlExtractorService.statementsFromMigrationFile`, `TypeormMigrationSqlExtractorService.renderSql`, `TypeormMigrationSqlExtractorService.writeExtractedSql`, `TypeormMigrationSqlExtractorService.checkExtractedSql` | `projects/common/persistence/src/modules/typeorm-migration-sql/typeorm-migration-sql-extractor.service.ts:322` |
| `singleEdgeProperty` | 3 | `edgePropertiesOf`, `RenderEntitiesEdgeError.constructor`, `renderEntitiesEdgeSeveralMessage` | `projects/common/persistence/src/modules/render/modules/render-entities/modules/render-entities-generated/render-entities-records.utilities.ts:82` |
| `generatedNamesOf` | 3 | `RenderEntitiesEdgeError.constructor`, `renderEntitiesGeneratedPartialMessage`, `definedNames` | `projects/common/persistence/src/modules/render/modules/render-entities/modules/render-entities-generated/render-entities-generated.utilities.ts:68` |
| `assertNoCollision` | 3 | `some(…)`, `RenderEntitiesEdgeError.constructor`, `renderEntitiesGeneratedCollisionMessage` | `projects/common/persistence/src/modules/render/modules/render-entities/modules/render-entities-generated/render-entities-generated.utilities.ts:150` |
| `assertOwnEndpointsUnmarked` | 3 | `edgePropertiesOf`, `RenderEntitiesEdgeError.constructor`, `renderEntitiesGeneratedBothMessage` | `projects/common/persistence/src/modules/render/modules/render-entities/modules/render-entities-generated/render-entities-generated.utilities.ts:176` |
| `singleKey` | 3 | `classChain`, `RenderEntitiesEdgeError.constructor`, `renderEntitiesGeneratedKeyMessage` | `projects/common/persistence/src/modules/render/modules/render-entities/modules/render-entities-generated/render-entities-generated.utilities.ts:466` |
| `anonymous` | 3 | `edgeRecordOf`, `isClass`, `generateEdgeEntity` | `projects/common/persistence/src/modules/render/modules/render-entities/render-entities.utilities.ts:121` |
| `requiredEdgeProperty` | 3 | `singleEdgeProperty`, `RenderEntitiesEdgeError.constructor`, `renderEntitiesEdgeMissingMessage` | `projects/common/persistence/src/modules/render/modules/render-entities/render-entities.utilities.ts:145` |
| `GraphRepository.findAdjacent` | 3 | `GraphRepository.keysOf`, `GraphRepository.describeEdges`, `GraphRepository.quote` | `projects/common/persistence/src/modules/graph-repository/graph-repository.entities.ts:120` |
| `GraphRepository.findEdgesBetween` | 3 | `GraphRepository.describeEdges`, `GraphRepository.reachable`, `GraphRepository.toEdges` | `projects/common/persistence/src/modules/graph-repository/graph-repository.entities.ts:140` |
| `GraphRepository.findWithout` | 3 | `GraphRepository.describeEdges`, `GraphRepository.quote`, `GraphRepository.rowsOf` | `projects/common/persistence/src/modules/graph-repository/graph-repository.entities.ts:205` |
| `GraphRepository.labelComponents` | 3 | `GraphRepository.flatMap(…)`, `GraphRepository.groupBy(…)`, `GraphRepository.groupBy` | `projects/common/persistence/src/modules/graph-repository/graph-repository.entities.ts:255` |
| `GraphRepository.map(…)` | 3 | `GraphRepository.filter(…)`, `GraphRepository.map(…)`, `GraphRepository.map(…)` | `projects/common/persistence/src/modules/graph-repository/graph-repository.entities.ts:397` |
| `PostgresqlErdModelService.getEntityColumns` | 3 | `PostgresqlErdModelService.toSorted(…)`, `PostgresqlErdModelService.map(…)`, `PostgresqlErdModelService.filter(…)` | `projects/common/persistence/src/modules/postgresql-erd/modules/postgresql-erd-model/postgresql-erd-model.service.ts:101` |
| `PostgresqlErdModelService.getEntityRelations` | 3 | `PostgresqlErdModelService.toSorted(…)`, `PostgresqlErdModelService.map(…)`, `PostgresqlErdModelService.filter(…)` | `projects/common/persistence/src/modules/postgresql-erd/modules/postgresql-erd-model/postgresql-erd-model.service.ts:163` |
| `RenderMermaidFlowchartService.fanOut` | 3 | `RenderMermaidFlowchartService.escapeMermaidText`, `RenderMermaidFlowchartService.edgeText`, `RenderMermaidFlowchartService.mention` | `projects/common/persistence/src/modules/render/modules/render-mermaid/modules/render-mermaid-flowchart/render-mermaid-flowchart.service.ts:75` |
| `RenderMermaidFlowchartService.trails` | 3 | `RenderMermaidFlowchartService.escapeMermaidText`, `RenderMermaidFlowchartService.edgeText`, `RenderMermaidFlowchartService.mention` | `projects/common/persistence/src/modules/render/modules/render-mermaid/modules/render-mermaid-flowchart/render-mermaid-flowchart.service.ts:234` |
| `RenderMermaidSectionsService.renderSectionsMarkdown` | 3 | `RenderMermaidSectionsService.slugger`, `RenderMermaidSectionsService.pageParts`, `RenderMermaidSectionsService.warningLines` | `projects/common/persistence/src/modules/render/modules/render-mermaid/modules/render-mermaid-sections/render-mermaid-sections.service.ts:242` |
| `RenderMermaidService.renderGraphPagesMarkdown` | 3 | `RenderMermaidSectionsService.sectionCount`, `RenderMermaidSectionsService.renderSectionsMarkdown`, `RenderMermaidSectionsService.renderPagesMarkdown` | `projects/common/persistence/src/modules/render/modules/render-mermaid/render-mermaid.service.ts:321` |
| `createDataSource` | 3 | `postgresDataSourceOptions`, `postgresConnection`, `withGeneratedEntities` | `projects/common/persistence/src/modules/postgresql/modules/postgresql-connection/postgresql-connection.utilities.ts:62` |
| `postgresEnvironmentSchema` | 3 | `postgresSettingsSchema`, `postgresEnvironmentKey`, `assertPostgresEnvironmentKeys` | `projects/common/persistence/src/modules/postgresql/modules/postgresql-connection/postgresql-connection.utilities.ts:194` |
| `AnalyticalIngestService.queryInTransaction` | 3 | `postgresSetLocalSearchPath`, `AnalyticalIngestService.queryCapped`, `AnalyticalIngestService.repairSession` | `projects/common/persistence/src/modules/postgresql/modules/analytical-ingest/analytical-ingest.service.ts:103` |
| `AnalyticalIngestService.uninstall` | 3 | `AnalyticalIngestService.requireIdentifiers`, `AnalyticalIngestService.queryCronDatabase(…)`, `AnalyticalIngestService.queryCronDatabase` | `projects/common/persistence/src/modules/postgresql/modules/analytical-ingest/analytical-ingest.service.ts:351` |
| `PostgresqlService.connection` | 3 | `PostgresqlService.databaseOptions`, `PostgresqlService.readConnection(…)`, `PostgresqlConnectionService.readConnection` | `projects/common/persistence/src/modules/postgresql/postgresql.service.ts:59` |
| `PostgresqlService.createTypeOrmOptions` | 3 | `PostgresqlService.databaseOptions`, `PostgresqlConnectionService.typeOrmOptions`, `PostgresqlService.connection` | `projects/common/persistence/src/modules/postgresql/postgresql.service.ts:68` |
| `QuerySqlFilterService.columnSql` | 3 | `QuerySqlBinder.bind`, `QuerySqlFilterService.boundTypeOf`, `QuerySqlFilterService.joined` | `projects/common/persistence/src/modules/query-sql/modules/query-sql-filter/query-sql-filter.service.ts:45` |
| `QuerySqlFilterService.heldSql` | 3 | `QuerySqlFilterService.namedValues`, `QuerySqlFilterService.valuesParts`, `QuerySqlFilterService.valuesSql` | `projects/common/persistence/src/modules/query-sql/modules/query-sql-filter/query-sql-filter.service.ts:125` |
| `QuerySqlFilterService.rangeSql` | 3 | `QuerySqlBinder.bind`, `QuerySqlFilterService.boundTypeOf`, `QuerySqlFilterService.joined` | `projects/common/persistence/src/modules/query-sql/modules/query-sql-filter/query-sql-filter.service.ts:208` |
| `QuerySqlFilterService.valuesParts` | 3 | `QuerySqlFilterService.map(…)`, `QuerySqlFilterService.find(…)`, `QuerySqlFilterService.filter(…)` | `projects/common/persistence/src/modules/query-sql/modules/query-sql-filter/query-sql-filter.service.ts:259` |
| `QuerySqlFilterService.compileFilter` | 3 | `QuerySqlFilterService.map(…)`, `QuerySqlFilterService.conditionsOf`, `QuerySqlFilterService.treeSql` | `projects/common/persistence/src/modules/query-sql/modules/query-sql-filter/query-sql-filter.service.ts:341` |
| `QuerySqlLevelService.headedSql` | 3 | `QuerySqlLevelService.valuesHeaded`, `QuerySqlLevelService.keyedHeaded`, `QuerySqlLevelService.keyOf` | `projects/common/persistence/src/modules/query-sql/modules/query-sql-level/query-sql-level.service.ts:77` |
| `QuerySqlPageService.placeTerm` | 3 | `QuerySqlPageService.flatMap(…)`, `QuerySqlBinder.least`, `QuerySqlPageService.map(…)` | `projects/common/persistence/src/modules/query-sql/modules/query-sql-page/query-sql-page.service.ts:55` |
| `QuerySqlPageService.selectTerms` | 3 | `QuerySqlPageService.map(…)`, `QuerySqlPageService.map(…)`, `QuerySqlPageService.map(…)` | `projects/common/persistence/src/modules/query-sql/modules/query-sql-page/query-sql-page.service.ts:84` |
| `PostgresqlSeedService.kubeconfig` | 3 | `PostgresqlSeedService.some(…)`, `PostgresqlSeedError.constructor`, `missingKubeconfigMessage` | `projects/common/persistence/src/modules/postgresql-sync/modules/postgresql-seed/postgresql-seed.service.ts:51` |
| `PostgresqlTablesService.qualifyTableNames` | 3 | `PostgresqlTablesService.filter(…)`, `PostgresTableNameError.constructor`, `PostgresqlTablesService.map(…)` | `projects/common/persistence/src/modules/postgresql-utilities/modules/postgresql-tables/postgresql-tables.service.ts:26` |
| `PostgresqlViewsService.readingViews` | 3 | `PostgresqlCredentialsService.dataSource`, `PostgresViewsError.constructor`, `PostgresqlCredentialsService.maskPostgresCredentials` | `projects/common/persistence/src/modules/postgresql-utilities/modules/postgresql-views/postgresql-views.service.ts:37` |
| `PostgresqlUtilitiesService.dump` | 3 | `PostgresqlUtilitiesService.run`, `PostgresqlDumpService.postgresContentFlags`, `PostgresqlUtilitiesService.map(…)` | `projects/common/persistence/src/modules/postgresql-utilities/postgresql-utilities.service.ts:190` |
| `PostgresqlMergeCatalogService.checkNaturalKey` | 3 | `PostgresMergeError.constructor`, `unusableNaturalKeyMessage`, `nullsDistinctNaturalKeyMessage` | `projects/common/persistence/src/modules/postgresql-sync/modules/postgresql-merge/modules/postgresql-merge-catalog/postgresql-merge-catalog.service.ts:46` |
| `PostgresqlMergeLimitsService.refuseCycles` | 3 | `PostgresqlMergeLimitsService.filter(…)`, `PostgresMergeError.constructor`, `limitCycleMessage` | `projects/common/persistence/src/modules/postgresql-sync/modules/postgresql-merge/modules/postgresql-merge-limits/postgresql-merge-limits.service.ts:130` |
| `PostgresqlMergeLinksService.translatableKeys` | 3 | `PostgresqlMergeLinksService.find(…)`, `PostgresMergeError.constructor`, `compositeForeignKeyMessage` | `projects/common/persistence/src/modules/postgresql-sync/modules/postgresql-merge/modules/postgresql-merge-links/postgresql-merge-links.service.ts:176` |
| `PostgresqlMergeRowsService.declarationsOf` | 3 | `PostgresqlMergeSqlService.declareCursorSql`, `PostgresqlMergeRowsService.find(…)`, `PostgresqlMergeSqlService.deferredColumns` | `projects/common/persistence/src/modules/postgresql-sync/modules/postgresql-merge/modules/postgresql-merge-rows/postgresql-merge-rows.service.ts:67` |
| `PostgresqlMergeRowsService.finishDeferred` | 3 | `PostgresqlMergeRowsService.declarationsOf`, `PostgresqlMergeRowsService.linkStatementsOf`, `PostgresqlMergeRowsService.writeDeferred` | `projects/common/persistence/src/modules/postgresql-sync/modules/postgresql-merge/modules/postgresql-merge-rows/postgresql-merge-rows.service.ts:265` |
| `PostgresqlMergeService.connect` | 3 | `PostgresqlCredentialsService.dataSource`, `PostgresqlMergeService.singleStatementOn`, `PostgresqlMergeService.queryOn` | `projects/common/persistence/src/modules/postgresql-sync/modules/postgresql-merge/postgresql-merge.service.ts:90` |
| `PostgresqlMergeService.explain` | 3 | `PostgresMergeError.constructor`, `mergeFailedMessage`, `PostgresqlCredentialsService.maskPostgresCredentials` | `projects/common/persistence/src/modules/postgresql-sync/modules/postgresql-merge/postgresql-merge.service.ts:103` |
| `PostgresqlPortForwardService.freePort` | 3 | `PostgresqlPortForwardService.anonymous`, `PostgresqlPortForwardService.anonymous`, `PostgresPortForwardError.constructor` | `projects/common/persistence/src/modules/postgresql-sync/modules/postgresql-port-forward/postgresql-port-forward.service.ts:50` |
| `PostgresqlPortForwardService.readRole` | 3 | `PostgresqlPortForwardService.anonymous`, `PostgresPortForwardError.constructor`, `secretUnreadableMessage` | `projects/common/persistence/src/modules/postgresql-sync/modules/postgresql-port-forward/postgresql-port-forward.service.ts:95` |
| `PostgresqlRefreshService.refreshInOrder` | 3 | `PostgresqlRefreshError.constructor`, `refreshFailedMessage`, `PostgresqlCredentialsService.maskPostgresCredentials` | `projects/common/persistence/src/modules/postgresql-sync/modules/postgresql-refresh/postgresql-refresh.service.ts:41` |
| `PostgresqlExportCommand.explain` | 3 | `PostgresqlDumpService.missingDumpTables`, `PostgresqlExportTableError.constructor`, `missingTablesMessage` | `projects/common/persistence/src/modules/postgresql-utilities/modules/postgresql-export/postgresql-export.command.ts:66` |
| `PostgresqlImportCommand.ensureContents` | 3 | `PostgresqlImportCommand.missing`, `PostgresqlImportContentsError.constructor`, `missingContentsMessage` | `projects/common/persistence/src/modules/postgresql-utilities/modules/postgresql-import/postgresql-import.command.ts:98` |
| `IngestRunService.tablesOf` | 3 | `IngestRunService.tablesIn`, `IngestRunService.filter(…)`, `IngestRunError.constructor` | `projects/common/persistence/src/modules/postgresql/modules/ingest-analytical-data/modules/ingest-run/ingest-run.service.ts:129` |
| `IngestAnalyticalDataCommand.plan` | 3 | `IngestAnalyticalDataError.constructor`, `IngestAnalyticalDataCommand.map(…)`, `IngestAnalyticalDataCommand.localOf` | `projects/common/persistence/src/modules/postgresql/modules/ingest-analytical-data/ingest-analytical-data.command.ts:65` |
| `RenderOptionsParserService.parseGraphDrawing` | 3 | `RenderOptionsParserService.parseGraphDiagram`, `RenderOptionsParserService.parseGraphFields`, `RenderOptionsParserService.positiveIntegerFlag` | `projects/common/persistence/src/modules/render/modules/render-options/modules/render-options-parser/render-options-parser.service.ts:71` |
| `RenderOptionsParserService.parseGraphPaging` | 3 | `RenderOptionsParserService.map(…)`, `RenderOptionsParserService.positiveIntegerFlag`, `RenderOptionsError.constructor` | `projects/common/persistence/src/modules/render/modules/render-options/modules/render-options-parser/render-options-parser.service.ts:145` |
| `RenderOptionsService.resolveGraphOutputs` | 3 | `RenderOptionsError.constructor`, `renderOptionsOutputSameFileMessage`, `RenderOptionsService.checkOutputFile` | `projects/common/persistence/src/modules/render/modules/render-options/render-options.service.ts:214` |
| `RenderOptionsService.writeGraphOutputs` | 3 | `RenderOptionsService.map(…)`, `RenderOptionsError.constructor`, `renderOptionsOutputExistsMessage` | `projects/common/persistence/src/modules/render/modules/render-options/render-options.service.ts:242` |
| `RenderEdgesService.edgeTable` | 3 | `RenderOptionsSqlService.escapeName`, `RenderEdgesService.map(…)`, `RenderEdgesService.columnOf` | `projects/common/persistence/src/modules/render/modules/render-edges/render-edges.service.ts:91` |
| `RenderEntitiesService.treeCandidates` | 3 | `RenderEntitiesService.flatMap(…)`, `RenderEntitiesGeneratedService.generatedEdge`, `RenderEntitiesService.map(…)` | `projects/common/persistence/src/modules/render/modules/render-entities/render-entities.service.ts:407` |
| `RenderCommandService.dryRun` | 3 | `RenderEntitiesService.resolveFiles`, `graphDrawDryRunMessages`, `RenderOptionsService.graphOutputDryRunMessages` | `projects/common/persistence/src/modules/render/modules/render-command/render-command.service.ts:28` |
| `RenderTreesGraphService.subtreeIds` | 3 | `RenderTreesGraphService.map(…)`, `RenderTreesGraphService.flatMap(…)`, `RenderTreesGraphService.childrenByParent` | `projects/common/persistence/src/modules/render/modules/render-command/modules/render-tree-data/modules/render-trees/modules/render-trees-graph/render-trees-graph.service.ts:121` |
| `RenderTreesGraphService.flatMap(…)` | 3 | `RenderTreesGraphService.map(…)`, `RenderTreesGraphService.filter(…)`, `RenderTreesGraphService.parentIdsOf` | `projects/common/persistence/src/modules/render/modules/render-command/modules/render-tree-data/modules/render-trees/modules/render-trees-graph/render-trees-graph.service.ts:126` |
| `RenderTreesGraphService.buildTreeGraph` | 3 | `RenderTreesGraphService.map(…)`, `RenderTreesGraphService.map(…)`, `RenderTreesGraphService.flatMap(…)` | `projects/common/persistence/src/modules/render/modules/render-command/modules/render-tree-data/modules/render-trees/modules/render-trees-graph/render-trees-graph.service.ts:180` |
| `RenderTreesGraphService.flatMap(…)` | 3 | `RenderTreesGraphService.map(…)`, `RenderTreesGraphService.filter(…)`, `RenderTreesGraphService.parentIdsOf` | `projects/common/persistence/src/modules/render/modules/render-command/modules/render-tree-data/modules/render-trees/modules/render-trees-graph/render-trees-graph.service.ts:202` |
| `RenderTreesService.parentKeySql` | 3 | `RenderTreesService.firstParentSql`, `RenderOptionsSqlService.escapeName`, `RenderTreesGraphService.requireTreeMetadata` | `projects/common/persistence/src/modules/render/modules/render-command/modules/render-tree-data/modules/render-trees/render-trees.service.ts:217` |
| `RenderTreesService.sortsOf` | 3 | `RenderTreesService.some(…)`, `RenderTreesService.some(…)`, `RenderTreesService.map(…)` | `projects/common/persistence/src/modules/render/modules/render-command/modules/render-tree-data/modules/render-trees/render-trees.service.ts:257` |
| `TypeormMigrationSqlExtractorService.migrationFiles` | 3 | `TypeormMigrationSqlExtractorService.singleMigrationFile`, `TypeormMigrationSqlExtractorService.sortedMigrationEntries`, `TypeormMigrationSqlExtractorService.map(…)` | `projects/common/persistence/src/modules/typeorm-migration-sql/typeorm-migration-sql-extractor.service.ts:94` |
| `generatedEntitiesOf` | 2 | `filter(…)`, `withGeneratedEdges` | `projects/common/persistence/src/modules/render/modules/render-entities/modules/render-entities-generated/render-entities-generated.utilities.ts:56` |
| `assertSingleGeneration` | 2 | `RenderEntitiesEdgeError.constructor`, `renderEntitiesEdgeKindsMessage` | `projects/common/persistence/src/modules/render/modules/render-entities/modules/render-entities-generated/render-entities-generated.utilities.ts:190` |
| `edgeEndpoints` | 2 | `singleKey`, `endpointOf` | `projects/common/persistence/src/modules/render/modules/render-entities/modules/render-entities-generated/render-entities-generated.utilities.ts:274` |
| `resolveNodes` | 2 | `RenderEntitiesEdgeError.constructor`, `renderEntitiesGeneratedNodesMessage` | `projects/common/persistence/src/modules/render/modules/render-entities/modules/render-entities-generated/render-entities-generated.utilities.ts:426` |
| `DirectedAcyclicGraph` | 2 | `declareGraph`, `generatedNamesOf` | `projects/common/persistence/src/modules/render/modules/render-entities/render-entities.utilities.ts:31` |
| `Graph` | 2 | `declareGraph`, `generatedNamesOf` | `projects/common/persistence/src/modules/render/modules/render-entities/render-entities.utilities.ts:82` |
| `GraphRepository.reachable` | 2 | `GraphRepository.quote`, `GraphRepository.rowsOf` | `projects/common/persistence/src/modules/graph-repository/graph-repository.entities.ts:308` |
| `GraphRepositoryModule.forFeature` | 2 | `GraphRepositoryModule.map(…)`, `GraphRepositoryModule.map(…)` | `projects/common/persistence/src/modules/graph-repository/graph-repository.module.ts:28` |
| `PostgresqlErdModelService.derivedTable` | 2 | `PostgresqlErdModelService.map(…)`, `PostgresqlErdModelService.map(…)` | `projects/common/persistence/src/modules/postgresql-erd/modules/postgresql-erd-model/postgresql-erd-model.service.ts:44` |
| `RenderMermaidFlowchartService.declareNodes` | 2 | `RenderMermaidFlowchartService.escapeMermaidText`, `RenderMermaidFlowchartService.nodeDetail` | `projects/common/persistence/src/modules/render/modules/render-mermaid/modules/render-mermaid-flowchart/render-mermaid-flowchart.service.ts:41` |
| `RenderMermaidFlowchartService.flowchartText` | 2 | `RenderMermaidFlowchartService.styledNodes`, `RenderMermaidFlowchartService.map(…)` | `projects/common/persistence/src/modules/render/modules/render-mermaid/modules/render-mermaid-flowchart/render-mermaid-flowchart.service.ts:106` |
| `RenderMermaidFlowchartService.subgraphLines` | 2 | `RenderMermaidFlowchartService.escapeMermaidText`, `RenderMermaidFlowchartService.map(…)` | `projects/common/persistence/src/modules/render/modules/render-mermaid/modules/render-mermaid-flowchart/render-mermaid-flowchart.service.ts:221` |
| `RenderMermaidFlowchartService.trailsOf` | 2 | `RenderMermaidFlowchartService.incidentEdges`, `RenderMermaidFlowchartService.walkTrail` | `projects/common/persistence/src/modules/render/modules/render-mermaid/modules/render-mermaid-flowchart/render-mermaid-flowchart.service.ts:258` |
| `RenderMermaidFlowchartService.flowchartContext` | 2 | `RenderMermaidFlowchartService.declareNodes`, `RenderMermaidFlowchartService.sharedNodes` | `projects/common/persistence/src/modules/render/modules/render-mermaid/modules/render-mermaid-flowchart/render-mermaid-flowchart.service.ts:349` |
| `RenderMermaidSectionsService.groupMembers` | 2 | `RenderMermaidSectionsService.map(…)`, `RenderMermaidSectionsService.findGroup` | `projects/common/persistence/src/modules/render/modules/render-mermaid/modules/render-mermaid-sections/render-mermaid-sections.service.ts:47` |
| `RenderMermaidSectionsService.pageParts` | 2 | `RenderMermaidSectionsService.markdownText`, `RenderMermaidSectionsService.fencedBlock` | `projects/common/persistence/src/modules/render/modules/render-mermaid/modules/render-mermaid-sections/render-mermaid-sections.service.ts:107` |
| `RenderMermaidSectionsService.findNeighborhoods` | 2 | `RenderMermaidSectionsService.groupMembers`, `RenderMermaidSectionsService.neighborhoodTitle` | `projects/common/persistence/src/modules/render/modules/render-mermaid/modules/render-mermaid-sections/render-mermaid-sections.service.ts:161` |
| `RenderMermaidSectionsService.renderGraphMarkdown` | 2 | `RenderMermaidSectionsService.fencedBlock`, `RenderMermaidSectionsService.warningLines` | `projects/common/persistence/src/modules/render/modules/render-mermaid/modules/render-mermaid-sections/render-mermaid-sections.service.ts:216` |
| `RenderMermaidService.fileTreeLines` | 2 | `RenderMermaidService.placeNodes`, `RenderMermaidService.drawNode` | `projects/common/persistence/src/modules/render/modules/render-mermaid/render-mermaid.service.ts:82` |
| `RenderMermaidService.groupWarnings` | 2 | `RenderMermaidService.map(…)`, `RenderMermaidService.limitWarnings` | `projects/common/persistence/src/modules/render/modules/render-mermaid/render-mermaid.service.ts:120` |
| `RenderMermaidService.placeNodes` | 2 | `RenderMermaidService.linkNodes`, `RenderMermaidService.place` | `projects/common/persistence/src/modules/render/modules/render-mermaid/render-mermaid.service.ts:180` |
| `RenderMermaidService.limitWarnings` | 2 | `RenderMermaidService.limitWarning`, `RenderMermaidService.filter(…)` | `projects/common/persistence/src/modules/render/modules/render-mermaid/render-mermaid.service.ts:254` |
| `RenderMermaidService.render` | 2 | `RenderMermaidService.renderGraphFileTree`, `RenderMermaidService.renderGraphMermaid` | `projects/common/persistence/src/modules/render/modules/render-mermaid/render-mermaid.service.ts:272` |
| `PostgresqlErdSectionsService.connectTables` | 2 | `PostgresqlErdSectionsService.tableOf`, `PostgresqlErdSectionsService.groupOf` | `projects/common/persistence/src/modules/postgresql-erd/modules/postgresql-erd-sections/postgresql-erd-sections.service.ts:31` |
| `PostgresqlErdRenderService.renderEntityDefinition` | 2 | `PostgresqlErdRenderService.renderMermaidEntityName`, `PostgresqlErdRenderService.map(…)` | `projects/common/persistence/src/modules/postgresql-erd/modules/postgresql-erd-render/postgresql-erd-render.service.ts:124` |
| `PostgresqlErdRenderService.renderRelationship` | 2 | `PostgresqlErdRenderService.renderMermaidEntityName`, `PostgresqlErdRenderService.renderMermaidLabel` | `projects/common/persistence/src/modules/postgresql-erd/modules/postgresql-erd-render/postgresql-erd-render.service.ts:160` |
| `PostgresqlErdCommand.staleFiles` | 2 | `PostgresqlErdCommand.map(…)`, `PostgresqlErdCommand.filter(…)` | `projects/common/persistence/src/modules/postgresql-erd/postgresql-erd.command.ts:84` |
| `openDataSource` | 2 | `runMigrationsLocked`, `catch(…)` | `projects/common/persistence/src/modules/postgresql/modules/postgresql-connection/postgresql-connection.utilities.ts:78` |
| `postgresConnection` | 2 | `postgresEnvironmentKey`, `postgresSettingsSchema` | `projects/common/persistence/src/modules/postgresql/modules/postgresql-connection/postgresql-connection.utilities.ts:103` |
| `runMigrationsLocked` | 2 | `postgresSetLocalSearchPath`, `grantReader` | `projects/common/persistence/src/modules/postgresql/modules/postgresql-connection/postgresql-connection.utilities.ts:253` |
| `PostgresqlConnectionService.readConnection` | 2 | `postgresEnvironmentKey`, `postgresSettingsSchema` | `projects/common/persistence/src/modules/postgresql/modules/postgresql-connection/postgresql-connection.service.ts:41` |
| `PostgresqlConnectionService.typeOrmOptions` | 2 | `postgresDataSourceOptions`, `generatedEntitiesOf` | `projects/common/persistence/src/modules/postgresql/modules/postgresql-connection/postgresql-connection.service.ts:74` |
| `QuerySqlBinder.holds` | 2 | `QuerySqlLinks.holds`, `QuerySqlBinder.linksOf` | `projects/common/persistence/src/modules/query-sql/query-sql.entities.ts:149` |
| `QuerySqlBinder.least` | 2 | `QuerySqlLinks.least`, `QuerySqlBinder.linksOf` | `projects/common/persistence/src/modules/query-sql/query-sql.entities.ts:167` |
| `QuerySqlFilterService.treeSql` | 2 | `QuerySqlFilterService.map(…)`, `QuerySqlFilterService.joined` | `projects/common/persistence/src/modules/query-sql/modules/query-sql-filter/query-sql-filter.service.ts:239` |
| `QuerySqlFilterService.valuesSql` | 2 | `QuerySqlFilterService.map(…)`, `QuerySqlFilterService.joined` | `projects/common/persistence/src/modules/query-sql/modules/query-sql-filter/query-sql-filter.service.ts:293` |
| `QuerySqlFilterService.compileValueHeading` | 2 | `QuerySqlFilterService.valuesParts`, `QuerySqlFilterService.valuesSql` | `projects/common/persistence/src/modules/query-sql/modules/query-sql-filter/query-sql-filter.service.ts:390` |
| `QuerySqlLevelService.keyedHeaded` | 2 | `QuerySqlLevelService.map(…)`, `QuerySqlLevelService.groupingSql` | `projects/common/persistence/src/modules/query-sql/modules/query-sql-level/query-sql-level.service.ts:88` |
| `QuerySqlLevelService.linkRows` | 2 | `QuerySqlLevelService.textSql`, `QuerySqlBinder.bind` | `projects/common/persistence/src/modules/query-sql/modules/query-sql-level/query-sql-level.service.ts:155` |
| `QuerySqlPageService.offsetPaging` | 2 | `QuerySqlPageService.map(…)`, `QuerySqlBinder.bind` | `projects/common/persistence/src/modules/query-sql/modules/query-sql-page/query-sql-page.service.ts:33` |
| `QuerySqlPageService.sortTerm` | 2 | `QuerySqlBinder.numberOf`, `QuerySqlPageService.placeTerm` | `projects/common/persistence/src/modules/query-sql/modules/query-sql-page/query-sql-page.service.ts:117` |
| `PostgresqlSeedService.periodOf` | 2 | `PostgresqlSeedError.constructor`, `PostgresqlSeedService.monthAfter` | `projects/common/persistence/src/modules/postgresql-sync/modules/postgresql-seed/postgresql-seed.service.ts:134` |
| `PostgresqlSeedService.runTarget` | 2 | `ExecutionService.executeAsync`, `PostgresqlSeedError.constructor` | `projects/common/persistence/src/modules/postgresql-sync/modules/postgresql-seed/postgresql-seed.service.ts:167` |
| `PostgresqlSeedCommand.run` | 2 | `PostgresqlSeedService.run`, `PostgresqlSeedService.plan` | `projects/common/persistence/src/modules/postgresql-sync/modules/postgresql-seed/postgresql-seed.command.ts:90` |
| `PostgresqlCredentialsService.parsePostgresUri` | 2 | `PostgresUriError.constructor`, `PostgresqlCredentialsService.postgresUriProblem` | `projects/common/persistence/src/modules/postgresql-utilities/modules/postgresql-credentials/postgresql-credentials.service.ts:94` |
| `PostgresqlDumpService.parsePostgresDumpContents` | 2 | `PostgresqlDumpService.describeEntry`, `PostgresqlDumpService.dependencyIds` | `projects/common/persistence/src/modules/postgresql-utilities/modules/postgresql-dump/postgresql-dump.service.ts:106` |
| `PostgresqlUtilitiesService.writeRestoreList` | 2 | `PostgresqlDumpService.selectPostgresDumpEntries`, `PostgresqlUtilitiesService.map(…)` | `projects/common/persistence/src/modules/postgresql-utilities/postgresql-utilities.service.ts:173` |
| `PostgresqlUtilitiesService.list` | 2 | `PostgresqlUtilitiesService.run`, `PostgresqlDumpService.parsePostgresDumpContents` | `projects/common/persistence/src/modules/postgresql-utilities/postgresql-utilities.service.ts:248` |
| `PostgresqlMergeLimitsService.clauseOf` | 2 | `PostgresqlMergeLimitsService.every(…)`, `PostgresqlMergeLimitsService.map(…)` | `projects/common/persistence/src/modules/postgresql-sync/modules/postgresql-merge/modules/postgresql-merge-limits/postgresql-merge-limits.service.ts:62` |
| `PostgresqlMergeLinksService.cyclicKeys` | 2 | `PostgresqlMergeLinksService.map(…)`, `PostgresqlMergeLinksService.filter(…)` | `projects/common/persistence/src/modules/postgresql-sync/modules/postgresql-merge/modules/postgresql-merge-links/postgresql-merge-links.service.ts:64` |
| `PostgresqlMergeLinksService.readParents` | 2 | `PostgresqlMergeSqlService.fillMapSql`, `PostgresqlMergeSqlService.translatedRowsSql` | `projects/common/persistence/src/modules/postgresql-sync/modules/postgresql-merge/modules/postgresql-merge-links/postgresql-merge-links.service.ts:148` |
| `PostgresqlMergeLinksService.foreignKeysOf` | 2 | `PostgresqlMergeLinksService.map(…)`, `PostgresqlMergeLinksService.map(…)` | `projects/common/persistence/src/modules/postgresql-sync/modules/postgresql-merge/modules/postgresql-merge-links/postgresql-merge-links.service.ts:227` |
| `PostgresqlMergeRowsService.linkStatementsOf` | 2 | `PostgresqlMergeSqlService.deferredWriteSql`, `PostgresqlMergeSqlService.unresolvedSql` | `projects/common/persistence/src/modules/postgresql-sync/modules/postgresql-merge/modules/postgresql-merge-rows/postgresql-merge-rows.service.ts:112` |
| `PostgresqlMergeRowsService.writeDeferred` | 2 | `PostgresqlMergeRowsService.pagesOf`, `PostgresqlMergeRowsService.writeDeferredPage` | `projects/common/persistence/src/modules/postgresql-sync/modules/postgresql-merge/modules/postgresql-merge-rows/postgresql-merge-rows.service.ts:205` |
| `PostgresqlMergeService.close` | 2 | `PostgresqlMergeService.map(…)`, `PostgresqlMergeService.filter(…)` | `projects/common/persistence/src/modules/postgresql-sync/modules/postgresql-merge/postgresql-merge.service.ts:77` |
| `PostgresqlPortForwardService.forwardFailureMessage` | 2 | `forwardTimeoutMessage`, `forwardExitedMessage` | `projects/common/persistence/src/modules/postgresql-sync/modules/postgresql-port-forward/postgresql-port-forward.service.ts:205` |
| `PostgresqlPortForwardService.connect` | 2 | `PostgresPortForwardError.constructor`, `accessNotOpenedMessage` | `projects/common/persistence/src/modules/postgresql-sync/modules/postgresql-port-forward/postgresql-port-forward.service.ts:248` |
| `PostgresqlTransferService.conclude` | 2 | `mergedTableMessage`, `transferDoneMessage` | `projects/common/persistence/src/modules/postgresql-sync/modules/postgresql-transfer/postgresql-transfer.service.ts:77` |
| `PostgresqlTransferService.connect` | 2 | `PostgresqlPortForwardService.open`, `PostgresqlTransferService.endpoint` | `projects/common/persistence/src/modules/postgresql-sync/modules/postgresql-transfer/postgresql-transfer.service.ts:92` |
| `PostgresqlTransferService.refreshViews` | 2 | `PostgresqlRefreshService.refresh`, `refreshedViewsMessage` | `projects/common/persistence/src/modules/postgresql-sync/modules/postgresql-transfer/postgresql-transfer.service.ts:149` |
| `PostgresqlSyncCommand.localOf` | 2 | `postgresConnection`, `PostgresqlSyncOptionsError.constructor` | `projects/common/persistence/src/modules/postgresql-sync/postgresql-sync.command.ts:76` |
| `PostgresqlSyncCommand.run` | 2 | `PostgresqlTransferService.run`, `PostgresqlSyncCommand.plan` | `projects/common/persistence/src/modules/postgresql-sync/postgresql-sync.command.ts:204` |
| `PostgresqlExportCommand.logDryRun` | 2 | `PostgresqlExportCommand.dryRunMessages(…)`, `dryRunMessages` | `projects/common/persistence/src/modules/postgresql-utilities/modules/postgresql-export/postgresql-export.command.ts:78` |
| `PostgresqlImportCommand.missing` | 2 | `PostgresqlDumpService.dumpedTables`, `PostgresqlImportCommand.filter(…)` | `projects/common/persistence/src/modules/postgresql-utilities/modules/postgresql-import/postgresql-import.command.ts:102` |
| `IngestRunService.open` | 2 | `PostgresqlPortForwardService.open`, `IngestRunError.constructor` | `projects/common/persistence/src/modules/postgresql/modules/ingest-analytical-data/modules/ingest-run/ingest-run.service.ts:71` |
| `IngestAnalyticalDataCommand.localOf` | 2 | `postgresConnection`, `IngestAnalyticalDataError.constructor` | `projects/common/persistence/src/modules/postgresql/modules/ingest-analytical-data/ingest-analytical-data.command.ts:50` |
| `IngestAnalyticalDataCommand.run` | 2 | `IngestRunService.run`, `IngestAnalyticalDataCommand.plan` | `projects/common/persistence/src/modules/postgresql/modules/ingest-analytical-data/ingest-analytical-data.command.ts:149` |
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
| `RenderEntitiesService.pickEdgeCandidate` | 2 | `RenderEntitiesService.namedEdges`, `RenderEntitiesService.drawnEdge` | `projects/common/persistence/src/modules/render/modules/render-entities/render-entities.service.ts:158` |
| `RenderEntitiesService.assertColumns` | 2 | `RenderOptionsColumnsService.assertGraphColumnNames`, `RenderEntitiesService.columnNames` | `projects/common/persistence/src/modules/render/modules/render-entities/render-entities.service.ts:199` |
| `RenderEntitiesService.createDataSource` | 2 | `postgresDataSourceOptions`, `RenderEntitiesGeneratedService.withGeneratedEdges` | `projects/common/persistence/src/modules/render/modules/render-entities/render-entities.service.ts:231` |
| `RenderEntitiesService.describeEdge` | 2 | `getGraphEdgeMetadata`, `RenderEntitiesGeneratedService.generatedEdge` | `projects/common/persistence/src/modules/render/modules/render-entities/render-entities.service.ts:247` |
| `RenderEntitiesService.edgeEntities` | 2 | `RenderEntitiesGeneratedService.generatedEdge`, `edgeDeclarationsOf` | `projects/common/persistence/src/modules/render/modules/render-entities/render-entities.service.ts:257` |
| `RenderEntitiesService.importEntityClasses` | 2 | `RenderEntitiesService.isRecord`, `RenderEntitiesService.isEntityClass` | `projects/common/persistence/src/modules/render/modules/render-entities/render-entities.service.ts:270` |
| `RenderEntitiesService.load` | 2 | `RenderEntitiesService.importEntityClasses`, `RenderEntitiesService.resolveFiles` | `projects/common/persistence/src/modules/render/modules/render-entities/render-entities.service.ts:287` |
| `RenderEntitiesService.pickEdge` | 2 | `RenderEntitiesService.pickEdgeCandidate`, `RenderEntitiesService.edgeCandidates` | `projects/common/persistence/src/modules/render/modules/render-entities/render-entities.service.ts:292` |
| `RenderEntitiesService.resolveFiles` | 2 | `RenderEntitiesError.constructor`, `renderEntitiesGlobMessage` | `projects/common/persistence/src/modules/render/modules/render-entities/render-entities.service.ts:389` |
| `RenderNodesService.labels` | 2 | `RenderNodesService.labelSql`, `RenderNodesService.readLabels` | `projects/common/persistence/src/modules/render/modules/render-nodes/render-nodes.service.ts:125` |
| `RenderDirectedAcyclicGraphDataCommand.read` | 2 | `RenderEdgesService.load`, `RenderNodesService.relabel` | `projects/common/persistence/src/modules/render/modules/render-command/modules/render-directed-acyclic-graph-data/render-directed-acyclic-graph-data.command.ts:195` |
| `RenderGraphDataCommand.read` | 2 | `RenderEdgesService.load`, `RenderNodesService.relabel` | `projects/common/persistence/src/modules/render/modules/render-command/modules/render-graph-data/render-graph-data.command.ts:195` |
| `RenderTreesBatchesService.rankIds` | 2 | `RenderOptionsSqlService.selectPages`, `RenderTreesBatchesService.map(…)` | `projects/common/persistence/src/modules/render/modules/render-command/modules/render-tree-data/modules/render-trees/modules/render-trees-batches/render-trees-batches.service.ts:74` |
| `RenderTreesService.column` | 2 | `RenderOptionsSqlService.escapeName`, `RenderTreesGraphService.requireTreeMetadata` | `projects/common/persistence/src/modules/render/modules/render-command/modules/render-tree-data/modules/render-trees/render-trees.service.ts:82` |
| `RenderTreesService.treeSql` | 2 | `RenderTreesService.parentKeySql`, `RenderTreesService.otherParentsSql` | `projects/common/persistence/src/modules/render/modules/render-command/modules/render-tree-data/modules/render-trees/render-trees.service.ts:278` |
| `RenderTreesService.fieldColumn` | 2 | `RenderTreesService.find(…)`, `RenderOptionsSqlService.escapeName` | `projects/common/persistence/src/modules/render/modules/render-command/modules/render-tree-data/modules/render-trees/render-trees.service.ts:336` |
| `TypeormMigrationSqlExtractorService.checkExtractedSql` | 2 | `TypeormMigrationSqlExtractorService.maybeFile`, `TypeormMigrationSqlExtractorService.normalizeSql` | `projects/common/persistence/src/modules/typeorm-migration-sql/typeorm-migration-sql-extractor.service.ts:37` |
| `TypeormMigrationSqlExtractorService.childDirectories` | 2 | `TypeormMigrationSqlExtractorService.map(…)`, `TypeormMigrationSqlExtractorService.filter(…)` | `projects/common/persistence/src/modules/typeorm-migration-sql/typeorm-migration-sql-extractor.service.ts:56` |
| `TypeormMigrationSqlExtractorService.projectJsonPaths` | 2 | `TypeormMigrationSqlExtractorService.childDirectories`, `TypeormMigrationSqlExtractorService.catch(…)` | `projects/common/persistence/src/modules/typeorm-migration-sql/typeorm-migration-sql-extractor.service.ts:162` |
| `TypeormMigrationSqlCommand.run` | 2 | `TypeormMigrationSqlCommand.resolveMode`, `TypeormMigrationSqlCommand.synchronize` | `projects/common/persistence/src/modules/typeorm-migration-sql/typeorm-migration-sql.command.ts:108` |
| `edgeDeclarationsOf` | 1 | `classChain` | `projects/common/persistence/src/modules/render/modules/render-entities/modules/render-entities-generated/render-entities-records.utilities.ts:30` |
| `edgePropertiesOf` | 1 | `classChain` | `projects/common/persistence/src/modules/render/modules/render-entities/modules/render-entities-generated/render-entities-records.utilities.ts:45` |
| `generatedEdgeOf` | 1 | `classChain` | `projects/common/persistence/src/modules/render/modules/render-entities/modules/render-entities-generated/render-entities-generated.utilities.ts:42` |
| `filter(…)` | 1 | `isGraphEntity` | `projects/common/persistence/src/modules/render/modules/render-entities/modules/render-entities-generated/render-entities-generated.utilities.ts:59` |
| `GraphIncomingEdges` | 1 | `reverseRelation` | `projects/common/persistence/src/modules/render/modules/render-entities/modules/render-entities-generated/render-entities-generated.utilities.ts:109` |
| `GraphOutgoingEdges` | 1 | `reverseRelation` | `projects/common/persistence/src/modules/render/modules/render-entities/modules/render-entities-generated/render-entities-generated.utilities.ts:117` |
| `withGeneratedEdges` | 1 | `generatedEdgeOf` | `projects/common/persistence/src/modules/render/modules/render-entities/modules/render-entities-generated/render-entities-generated.utilities.ts:127` |
| `recordEdge` | 1 | `edgeRecordOf` | `projects/common/persistence/src/modules/render/modules/render-entities/modules/render-entities-generated/render-entities-generated.utilities.ts:346` |
| `registerEdge` | 1 | `copiedKeyOptions` | `projects/common/persistence/src/modules/render/modules/render-entities/modules/render-entities-generated/render-entities-generated.utilities.ts:364` |
| `GraphLabel` | 1 | `edgePropertyDecorator` | `projects/common/persistence/src/modules/render/modules/render-entities/render-entities.utilities.ts:92` |
| `GraphSource` | 1 | `edgePropertyDecorator` | `projects/common/persistence/src/modules/render/modules/render-entities/render-entities.utilities.ts:97` |
| `GraphTarget` | 1 | `edgePropertyDecorator` | `projects/common/persistence/src/modules/render/modules/render-entities/render-entities.utilities.ts:102` |
| `GraphWeight` | 1 | `edgePropertyDecorator` | `projects/common/persistence/src/modules/render/modules/render-entities/render-entities.utilities.ts:107` |
| `anonymous` | 1 | `edgeRecordOf` | `projects/common/persistence/src/modules/render/modules/render-entities/render-entities.utilities.ts:131` |
| `GraphRepository.nameOf` | 1 | `GraphRepository.quote` | `projects/common/persistence/src/modules/graph-repository/graph-repository.entities.ts:103` |
| `GraphRepository.map(…)` | 1 | `GraphRepository.keyOf` | `projects/common/persistence/src/modules/graph-repository/graph-repository.entities.ts:195` |
| `GraphRepository.keyOf` | 1 | `graphRepositoryNoKeyMessage` | `projects/common/persistence/src/modules/graph-repository/graph-repository.entities.ts:238` |
| `GraphRepository.keysOf` | 1 | `GraphRepository.map(…)` | `projects/common/persistence/src/modules/graph-repository/graph-repository.entities.ts:248` |
| `GraphRepository.map(…)` | 1 | `GraphRepository.keyOf` | `projects/common/persistence/src/modules/graph-repository/graph-repository.entities.ts:251` |
| `GraphRepository.quote` | 1 | `GraphRepository.map(…)` | `projects/common/persistence/src/modules/graph-repository/graph-repository.entities.ts:300` |
| `GraphRepository.rowsOf` | 1 | `GraphRepository.quote` | `projects/common/persistence/src/modules/graph-repository/graph-repository.entities.ts:320` |
| `GraphRepository.toEdges` | 1 | `GraphRepository.map(…)` | `projects/common/persistence/src/modules/graph-repository/graph-repository.entities.ts:364` |
| `GraphRepository.map(…)` | 1 | `GraphRepository.keyOf` | `projects/common/persistence/src/modules/graph-repository/graph-repository.entities.ts:393` |
| `GraphRepository.findAncestors` | 1 | `GraphRepository.findReachable` | `projects/common/persistence/src/modules/graph-repository/graph-repository.entities.ts:409` |
| `GraphRepository.findChildren` | 1 | `GraphRepository.findAdjacent` | `projects/common/persistence/src/modules/graph-repository/graph-repository.entities.ts:417` |
| `GraphRepository.map(…)` | 1 | `GraphRepository.keyOf` | `projects/common/persistence/src/modules/graph-repository/graph-repository.entities.ts:430` |
| `GraphRepository.groupBy(…)` | 1 | `GraphRepository.keyOf` | `projects/common/persistence/src/modules/graph-repository/graph-repository.entities.ts:433` |
| `GraphRepository.findDescendants` | 1 | `GraphRepository.findReachable` | `projects/common/persistence/src/modules/graph-repository/graph-repository.entities.ts:447` |
| `GraphRepository.findLeaves` | 1 | `GraphRepository.findWithout` | `projects/common/persistence/src/modules/graph-repository/graph-repository.entities.ts:455` |
| `GraphRepository.findParents` | 1 | `GraphRepository.findAdjacent` | `projects/common/persistence/src/modules/graph-repository/graph-repository.entities.ts:460` |
| `GraphRepository.findRoots` | 1 | `GraphRepository.findWithout` | `projects/common/persistence/src/modules/graph-repository/graph-repository.entities.ts:484` |
| `GraphRepository.findShortestPath` | 1 | `GraphRepository.findPaths` | `projects/common/persistence/src/modules/graph-repository/graph-repository.entities.ts:489` |
| `GraphRepository.withEdges` | 1 | `getGraphEdgeMetadata` | `projects/common/persistence/src/modules/graph-repository/graph-repository.entities.ts:502` |
| `GraphRepositoryModule.useFactory` | 1 | `GraphRepository.constructor` | `projects/common/persistence/src/modules/graph-repository/graph-repository.module.ts:32` |
| `PostgresqlErdModelService.map(…)` | 1 | `PostgresqlErdModelService.isEntityClass` | `projects/common/persistence/src/modules/postgresql-erd/modules/postgresql-erd-model/postgresql-erd-model.service.ts:112` |
| `PostgresqlErdModelService.map(…)` | 1 | `PostgresqlErdModelService.getRelationTarget` | `projects/common/persistence/src/modules/postgresql-erd/modules/postgresql-erd-model/postgresql-erd-model.service.ts:174` |
| `PostgresqlErdModelService.getEntityTargets` | 1 | `PostgresqlErdModelService.isEntityClass` | `projects/common/persistence/src/modules/postgresql-erd/modules/postgresql-erd-model/postgresql-erd-model.service.ts:185` |
| `PostgresqlErdModelService.isListedOrInherited` | 1 | `PostgresqlErdModelService.some(…)` | `projects/common/persistence/src/modules/postgresql-erd/modules/postgresql-erd-model/postgresql-erd-model.service.ts:262` |
| `PostgresqlErdModelService.map(…)` | 1 | `PostgresqlErdModelService.derivedTable` | `projects/common/persistence/src/modules/postgresql-erd/modules/postgresql-erd-model/postgresql-erd-model.service.ts:299` |
| `PostgresqlErdModelService.withRelationTargets` | 1 | `PostgresqlErdModelService.isListedOrInherited` | `projects/common/persistence/src/modules/postgresql-erd/modules/postgresql-erd-model/postgresql-erd-model.service.ts:304` |
| `PostgresqlErdModelService.map(…)` | 1 | `PostgresqlErdModelService.getEntityModel` | `projects/common/persistence/src/modules/postgresql-erd/modules/postgresql-erd-model/postgresql-erd-model.service.ts:345` |
| `RenderMermaidFlowchartService.loneNodes` | 1 | `RenderMermaidFlowchartService.mention` | `projects/common/persistence/src/modules/render/modules/render-mermaid/modules/render-mermaid-flowchart/render-mermaid-flowchart.service.ts:154` |
| `RenderMermaidSectionsService.packNeighborhoods` | 1 | `RenderMermaidSectionsService.map(…)` | `projects/common/persistence/src/modules/render/modules/render-mermaid/modules/render-mermaid-sections/render-mermaid-sections.service.ts:183` |
| `RenderMermaidSectionsService.renderPagesMarkdown` | 1 | `RenderMermaidSectionsService.renderGraphMarkdown` | `projects/common/persistence/src/modules/render/modules/render-mermaid/modules/render-mermaid-sections/render-mermaid-sections.service.ts:225` |
| `RenderMermaidService.drawNode` | 1 | `RenderMermaidService.fileTreeText` | `projects/common/persistence/src/modules/render/modules/render-mermaid/render-mermaid.service.ts:53` |
| `RenderMermaidService.truncationParts` | 1 | `RenderMermaidService.truncationId` | `projects/common/persistence/src/modules/render/modules/render-mermaid/render-mermaid.service.ts:335` |
| `PostgresqlErdSectionsService.groupTitle` | 1 | `PostgresqlErdSectionsService.tableOf` | `projects/common/persistence/src/modules/postgresql-erd/modules/postgresql-erd-sections/postgresql-erd-sections.service.ts:101` |
| `PostgresqlErdSectionsService.indexTables` | 1 | `PostgresqlErdSectionsService.tableOf` | `projects/common/persistence/src/modules/postgresql-erd/modules/postgresql-erd-sections/postgresql-erd-sections.service.ts:119` |
| `PostgresqlErdRenderService.appendAnchoredBlock` | 1 | `PostgresqlErdRenderService.findLineBreak` | `projects/common/persistence/src/modules/postgresql-erd/modules/postgresql-erd-render/postgresql-erd-render.service.ts:34` |
| `PostgresqlErdRenderService.findAnchorIndexes` | 1 | `PostgresqlErdRenderService.flatMap(…)` | `projects/common/persistence/src/modules/postgresql-erd/modules/postgresql-erd-render/postgresql-erd-render.service.ts:48` |
| `PostgresqlErdRenderService.findAnchorRange` | 1 | `PostgresqlErdRenderService.findAnchorIndexes` | `projects/common/persistence/src/modules/postgresql-erd/modules/postgresql-erd-render/postgresql-erd-render.service.ts:55` |
| `PostgresqlErdRenderService.findLineBreak` | 1 | `PostgresqlErdRenderService.find(…)` | `projects/common/persistence/src/modules/postgresql-erd/modules/postgresql-erd-render/postgresql-erd-render.service.ts:90` |
| `PostgresqlErdRenderService.map(…)` | 1 | `PostgresqlErdRenderService.renderColumn` | `projects/common/persistence/src/modules/postgresql-erd/modules/postgresql-erd-render/postgresql-erd-render.service.ts:136` |
| `PostgresqlErdRenderService.replaceAnchoredBlock` | 1 | `PostgresqlErdRenderService.findLineBreak` | `projects/common/persistence/src/modules/postgresql-erd/modules/postgresql-erd-render/postgresql-erd-render.service.ts:171` |
| `PostgresqlErdRenderService.filter(…)` | 1 | `PostgresqlErdRenderService.isEntityDetails` | `projects/common/persistence/src/modules/postgresql-erd/modules/postgresql-erd-render/postgresql-erd-render.service.ts:189` |
| `PostgresqlErdRenderService.renderPostgresqlErdSections(…)` | 1 | `PostgresqlErdRenderService.renderPostgresqlErdModel` | `projects/common/persistence/src/modules/postgresql-erd/modules/postgresql-erd-render/postgresql-erd-render.service.ts:238` |
| `PostgresqlErdCommand.outputPaths` | 1 | `PostgresqlErdCommand.filter(…)` | `projects/common/persistence/src/modules/postgresql-erd/postgresql-erd.command.ts:47` |
| `PostgresqlErdCommand.plan` | 1 | `PostgresqlErdOptionsError.constructor` | `projects/common/persistence/src/modules/postgresql-erd/postgresql-erd.command.ts:54` |
| `assertPostgresEnvironmentKeys` | 1 | `postgresEnvironmentKeys` | `projects/common/persistence/src/modules/postgresql/modules/postgresql-connection/postgresql-connection.utilities.ts:38` |
| `postgresDataSourceOptions` | 1 | `postgresSearchPathOption` | `projects/common/persistence/src/modules/postgresql/modules/postgresql-connection/postgresql-connection.utilities.ts:121` |
| `postgresEnvironment` | 1 | `postgresEnvironmentKey` | `projects/common/persistence/src/modules/postgresql/modules/postgresql-connection/postgresql-connection.utilities.ts:147` |
| `postgresEnvironmentKeys` | 1 | `postgresEnvironmentKey` | `projects/common/persistence/src/modules/postgresql/modules/postgresql-connection/postgresql-connection.utilities.ts:180` |
| `postgresSearchPathOption` | 1 | `assertUnquotedSchema` | `projects/common/persistence/src/modules/postgresql/modules/postgresql-connection/postgresql-connection.utilities.ts:213` |
| `postgresSetLocalSearchPath` | 1 | `assertUnquotedSchema` | `projects/common/persistence/src/modules/postgresql/modules/postgresql-connection/postgresql-connection.utilities.ts:223` |
| `withGeneratedEntities` | 1 | `generatedEntitiesOf` | `projects/common/persistence/src/modules/postgresql/modules/postgresql-connection/postgresql-connection.utilities.ts:291` |
| `grantReader` | 1 | `postgresReaderRole` | `projects/common/persistence/src/modules/postgresql/modules/postgresql-connection/postgresql-connection.utilities.ts:315` |
| `AnalyticalIngestService.queryCapped` | 1 | `setDuckLakeThreadsSql` | `projects/common/persistence/src/modules/postgresql/modules/analytical-ingest/analytical-ingest.service.ts:54` |
| `AnalyticalIngestService.recycleWithinDeadline` | 1 | `AnalyticalIngestService.anonymous` | `projects/common/persistence/src/modules/postgresql/modules/analytical-ingest/analytical-ingest.service.ts:138` |
| `AnalyticalIngestService.anonymous` | 1 | `AnalyticalIngestService.setTimeout(…)` | `projects/common/persistence/src/modules/postgresql/modules/analytical-ingest/analytical-ingest.service.ts:140` |
| `AnalyticalIngestService.attempt(…)` | 1 | `AnalyticalIngestService.recycleWithinDeadline` | `projects/common/persistence/src/modules/postgresql/modules/analytical-ingest/analytical-ingest.service.ts:170` |
| `AnalyticalIngestService.requireIdentifiers` | 1 | `AnalyticalIngestService.find(…)` | `projects/common/persistence/src/modules/postgresql/modules/analytical-ingest/analytical-ingest.service.ts:184` |
| `AnalyticalIngestService.takeQueryPlace` | 1 | `AnalyticalIngestService.anonymous` | `projects/common/persistence/src/modules/postgresql/modules/analytical-ingest/analytical-ingest.service.ts:247` |
| `PostgresqlModule.dataSourceFactory` | 1 | `openDataSource` | `projects/common/persistence/src/modules/postgresql/postgresql.module.ts:38` |
| `QuerySqlLinks.holds` | 1 | `QuerySqlLinks.placeOf` | `projects/common/persistence/src/modules/query-sql/query-sql.entities.ts:61` |
| `QuerySqlLinks.map(…)` | 1 | `QuerySqlBinder.bind` | `projects/common/persistence/src/modules/query-sql/query-sql.entities.ts:79` |
| `QuerySqlLinks.map(…)` | 1 | `QuerySqlLinks.map(…)` | `projects/common/persistence/src/modules/query-sql/query-sql.entities.ts:80` |
| `QuerySqlLinks.least` | 1 | `QuerySqlLinks.placeOf` | `projects/common/persistence/src/modules/query-sql/query-sql.entities.ts:92` |
| `QuerySqlBinder.linksOf` | 1 | `QuerySqlLinks.constructor` | `projects/common/persistence/src/modules/query-sql/query-sql.entities.ts:112` |
| `QuerySqlBinder.get expressions` | 1 | `QuerySqlBinder.map(…)` | `projects/common/persistence/src/modules/query-sql/query-sql.entities.ts:122` |
| `QuerySqlBinder.joins` | 1 | `QuerySqlBinder.map(…)` | `projects/common/persistence/src/modules/query-sql/query-sql.entities.ts:157` |
| `QuerySqlBinder.map(…)` | 1 | `QuerySqlLinks.join` | `projects/common/persistence/src/modules/query-sql/query-sql.entities.ts:159` |
| `QuerySqlBinder.numberOf` | 1 | `QuerySqlBinder.least` | `projects/common/persistence/src/modules/query-sql/query-sql.entities.ts:177` |
| `anonymous` | 1 | `every(…)` | `projects/common/persistence/src/modules/query-sql/modules/query-sql-filter/query-sql-filter.constants.ts:67` |
| `QuerySqlFilterService.conditionsOf` | 1 | `QuerySqlFilterService.flatMap(…)` | `projects/common/persistence/src/modules/query-sql/modules/query-sql-filter/query-sql-filter.service.ts:117` |
| `QuerySqlFilterService.flatMap(…)` | 1 | `QuerySqlFilterService.conditionsOf` | `projects/common/persistence/src/modules/query-sql/modules/query-sql-filter/query-sql-filter.service.ts:119` |
| `QuerySqlFilterService.every(…)` | 1 | `QuerySqlFilterService.isNumber` | `projects/common/persistence/src/modules/query-sql/modules/query-sql-filter/query-sql-filter.service.ts:158` |
| `QuerySqlFilterService.numberTest` | 1 | `QuerySqlFilterService.map(…)` | `projects/common/persistence/src/modules/query-sql/modules/query-sql-filter/query-sql-filter.service.ts:188` |
| `QuerySqlFilterService.map(…)` | 1 | `QuerySqlFilterService.isNumber` | `projects/common/persistence/src/modules/query-sql/modules/query-sql-filter/query-sql-filter.service.ts:194` |
| `QuerySqlFilterService.map(…)` | 1 | `QuerySqlFilterService.treeSql` | `projects/common/persistence/src/modules/query-sql/modules/query-sql-filter/query-sql-filter.service.ts:245` |
| `QuerySqlFilterService.map(…)` | 1 | `QuerySqlFilterService.compileCondition` | `projects/common/persistence/src/modules/query-sql/modules/query-sql-filter/query-sql-filter.service.ts:352` |
| `QuerySqlFilterService.compileHeading` | 1 | `QuerySqlFilterService.compileCondition` | `projects/common/persistence/src/modules/query-sql/modules/query-sql-filter/query-sql-filter.service.ts:369` |
| `QuerySqlLevelService.aggregated` | 1 | `QuerySqlLevelService.map(…)` | `projects/common/persistence/src/modules/query-sql/modules/query-sql-level/query-sql-level.service.ts:45` |
| `QuerySqlLevelService.keyOf` | 1 | `QuerySqlBinder.numberOf` | `projects/common/persistence/src/modules/query-sql/modules/query-sql-level/query-sql-level.service.ts:115` |
| `QuerySqlLevelService.anonymous` | 1 | `QuerySqlLevelService.numberKey` | `projects/common/persistence/src/modules/query-sql/modules/query-sql-level/query-sql-level.service.ts:129` |
| `QuerySqlLevelService.anonymous` | 1 | `QuerySqlLevelService.textKey` | `projects/common/persistence/src/modules/query-sql/modules/query-sql-level/query-sql-level.service.ts:130` |
| `QuerySqlLevelService.anonymous` | 1 | `QuerySqlLevelService.numberKey` | `projects/common/persistence/src/modules/query-sql/modules/query-sql-level/query-sql-level.service.ts:135` |
| `QuerySqlLevelService.anonymous` | 1 | `QuerySqlLevelService.textKey` | `projects/common/persistence/src/modules/query-sql/modules/query-sql-level/query-sql-level.service.ts:150` |
| `QuerySqlLevelService.measuresOf` | 1 | `QuerySqlLevelService.flatMap(…)` | `projects/common/persistence/src/modules/query-sql/modules/query-sql-level/query-sql-level.service.ts:173` |
| `QuerySqlLevelService.rankedRow` | 1 | `QuerySqlLevelService.textSql` | `projects/common/persistence/src/modules/query-sql/modules/query-sql-level/query-sql-level.service.ts:235` |
| `QuerySqlLevelService.overKeys` | 1 | `QuerySqlLevelService.replaceAll(…)` | `projects/common/persistence/src/modules/query-sql/modules/query-sql-level/query-sql-level.service.ts:263` |
| `QuerySqlLevelService.flatMap(…)` | 1 | `QuerySqlLevelService.map(…)` | `projects/common/persistence/src/modules/query-sql/modules/query-sql-level/query-sql-level.service.ts:331` |
| `QuerySqlLevelService.map(…)` | 1 | `QuerySqlBinder.bind` | `projects/common/persistence/src/modules/query-sql/modules/query-sql-level/query-sql-level.service.ts:332` |
| `QuerySqlLevelService.map(…)` | 1 | `QuerySqlFilterService.compileHeading` | `projects/common/persistence/src/modules/query-sql/modules/query-sql-level/query-sql-level.service.ts:354` |
| `QuerySqlPageService.flatMap(…)` | 1 | `QuerySqlPageService.map(…)` | `projects/common/persistence/src/modules/query-sql/modules/query-sql-page/query-sql-page.service.ts:61` |
| `QuerySqlPageService.map(…)` | 1 | `QuerySqlFilterService.compileValueHeading` | `projects/common/persistence/src/modules/query-sql/modules/query-sql-page/query-sql-page.service.ts:68` |
| `QuerySqlPageService.map(…)` | 1 | `QuerySqlPageService.find(…)` | `projects/common/persistence/src/modules/query-sql/modules/query-sql-page/query-sql-page.service.ts:98` |
| `QuerySqlPageService.map(…)` | 1 | `QuerySqlFilterService.compileHeading` | `projects/common/persistence/src/modules/query-sql/modules/query-sql-page/query-sql-page.service.ts:154` |
| `QuerySqlPageService.map(…)` | 1 | `QuerySqlPageService.sortTerm` | `projects/common/persistence/src/modules/query-sql/modules/query-sql-page/query-sql-page.service.ts:159` |
| `PostgresqlSeedService.flatMap(…)` | 1 | `PostgresqlSeedService.map(…)` | `projects/common/persistence/src/modules/postgresql-sync/modules/postgresql-seed/postgresql-seed.service.ts:75` |
| `PostgresqlSeedService.map(…)` | 1 | `PostgresqlSeedService.replaceAll(…)` | `projects/common/persistence/src/modules/postgresql-sync/modules/postgresql-seed/postgresql-seed.service.ts:96` |
| `PostgresqlSeedService.replaceAll(…)` | 1 | `PostgresqlSeedError.constructor` | `projects/common/persistence/src/modules/postgresql-sync/modules/postgresql-seed/postgresql-seed.service.ts:99` |
| `PostgresqlTablesService.quotePostgresTable` | 1 | `PostgresqlTablesService.map(…)` | `projects/common/persistence/src/modules/postgresql-utilities/modules/postgresql-tables/postgresql-tables.service.ts:43` |
| `PostgresqlCredentialsService.postgresProcessEnvironment` | 1 | `PostgresqlCredentialsService.filter(…)` | `projects/common/persistence/src/modules/postgresql-utilities/modules/postgresql-credentials/postgresql-credentials.service.ts:118` |
| `PostgresqlDumpService.dependencyIds` | 1 | `PostgresqlDumpService.filter(…)` | `projects/common/persistence/src/modules/postgresql-utilities/modules/postgresql-dump/postgresql-dump.service.ts:35` |
| `PostgresqlDumpService.describeEntry` | 1 | `PostgresqlDumpService.tableEntry` | `projects/common/persistence/src/modules/postgresql-utilities/modules/postgresql-dump/postgresql-dump.service.ts:43` |
| `PostgresqlDumpService.dumpedTables` | 1 | `PostgresqlDumpService.flatMap(…)` | `projects/common/persistence/src/modules/postgresql-utilities/modules/postgresql-dump/postgresql-dump.service.ts:81` |
| `PostgresqlDumpService.missingDumpTables` | 1 | `PostgresqlDumpService.map(…)` | `projects/common/persistence/src/modules/postgresql-utilities/modules/postgresql-dump/postgresql-dump.service.ts:96` |
| `PostgresqlUtilitiesService.map(…)` | 1 | `PostgresqlTablesService.quotePostgresTable` | `projects/common/persistence/src/modules/postgresql-utilities/postgresql-utilities.service.ts:378` |
| `PostgresqlMergeLinksService.withLinks` | 1 | `PostgresqlMergeLinksService.linksOf` | `projects/common/persistence/src/modules/postgresql-sync/modules/postgresql-merge/modules/postgresql-merge-links/postgresql-merge-links.service.ts:206` |
| `PostgresqlMergeLinksService.orderParentsFirst` | 1 | `PostgresqlMergeLinksService.nextIndex` | `projects/common/persistence/src/modules/postgresql-sync/modules/postgresql-merge/modules/postgresql-merge-links/postgresql-merge-links.service.ts:279` |
| `PostgresqlMergeLinksService.withoutDeferred` | 1 | `PostgresqlMergeLinksService.filter(…)` | `projects/common/persistence/src/modules/postgresql-sync/modules/postgresql-merge/modules/postgresql-merge-links/postgresql-merge-links.service.ts:323` |
| `PostgresqlMergeRowsService.advanceSequences` | 1 | `PostgresqlMergeSqlService.quoteIdentifier` | `projects/common/persistence/src/modules/postgresql-sync/modules/postgresql-merge/modules/postgresql-merge-rows/postgresql-merge-rows.service.ts:50` |
| `PostgresqlMergeRowsService.upsertPage` | 1 | `PostgresqlMergeRowsService.filter(…)` | `projects/common/persistence/src/modules/postgresql-sync/modules/postgresql-merge/modules/postgresql-merge-rows/postgresql-merge-rows.service.ts:158` |
| `PostgresqlMergeService.open` | 1 | `PostgresqlMergeService.connect` | `projects/common/persistence/src/modules/postgresql-sync/modules/postgresql-merge/postgresql-merge.service.ts:130` |
| `PostgresqlPortForwardService.anonymous` | 1 | `PostgresqlPortForwardService.close(…)` | `projects/common/persistence/src/modules/postgresql-sync/modules/postgresql-port-forward/postgresql-port-forward.service.ts:56` |
| `PostgresqlPortForwardService.guard` | 1 | `PostgresqlPortForwardService.map(…)` | `projects/common/persistence/src/modules/postgresql-sync/modules/postgresql-port-forward/postgresql-port-forward.service.ts:69` |
| `PostgresqlPortForwardService.anonymous` | 1 | `PostgresqlPortForwardService.execFile(…)` | `projects/common/persistence/src/modules/postgresql-sync/modules/postgresql-port-forward/postgresql-port-forward.service.ts:100` |
| `PostgresqlPortForwardService.stop` | 1 | `PostgresqlPortForwardService.anonymous` | `projects/common/persistence/src/modules/postgresql-sync/modules/postgresql-port-forward/postgresql-port-forward.service.ts:192` |
| `PostgresqlPortForwardService.anonymous` | 1 | `PostgresqlPortForwardService.once(…)` | `projects/common/persistence/src/modules/postgresql-sync/modules/postgresql-port-forward/postgresql-port-forward.service.ts:194` |
| `PostgresqlPortForwardService.close` | 1 | `PostgresqlPortForwardService.stop` | `projects/common/persistence/src/modules/postgresql-sync/modules/postgresql-port-forward/postgresql-port-forward.service.ts:244` |
| `PostgresqlRefreshService.map(…)` | 1 | `PostgresqlTablesService.quotePostgresTable` | `projects/common/persistence/src/modules/postgresql-sync/modules/postgresql-refresh/postgresql-refresh.service.ts:84` |
| `PostgresqlTransferService.announce` | 1 | `transferStartMessage` | `projects/common/persistence/src/modules/postgresql-sync/modules/postgresql-transfer/postgresql-transfer.service.ts:68` |
| `dryRunMessages` | 1 | `map(…)` | `projects/common/persistence/src/modules/postgresql-utilities/modules/postgresql-export/postgresql-export.constants.ts:55` |
| `PostgresqlExportCommand.dryRunMessages(…)` | 1 | `PostgresqlDumpService.describePostgresContent` | `projects/common/persistence/src/modules/postgresql-utilities/modules/postgresql-export/postgresql-export.command.ts:82` |
| `PostgresqlExportCommand.requireOption` | 1 | `PostgresqlExportOptionsError.constructor` | `projects/common/persistence/src/modules/postgresql-utilities/modules/postgresql-export/postgresql-export.command.ts:135` |
| `PostgresqlExportCommand.selectContent` | 1 | `PostgresqlExportOptionsError.constructor` | `projects/common/persistence/src/modules/postgresql-utilities/modules/postgresql-export/postgresql-export.command.ts:148` |
| `referencedTablesMessage` | 1 | `map(…)` | `projects/common/persistence/src/modules/postgresql-utilities/modules/postgresql-import/postgresql-import.constants.ts:84` |
| `dryRunMessages` | 1 | `map(…)` | `projects/common/persistence/src/modules/postgresql-utilities/modules/postgresql-import/postgresql-import.constants.ts:103` |
| `PostgresqlImportCommand.dryRunMessages(…)` | 1 | `PostgresqlDumpService.describePostgresContent` | `projects/common/persistence/src/modules/postgresql-utilities/modules/postgresql-import/postgresql-import.command.ts:132` |
| `PostgresqlImportCommand.requireOption` | 1 | `PostgresqlImportOptionsError.constructor` | `projects/common/persistence/src/modules/postgresql-utilities/modules/postgresql-import/postgresql-import.command.ts:187` |
| `PostgresqlImportCommand.selectContent` | 1 | `PostgresqlImportOptionsError.constructor` | `projects/common/persistence/src/modules/postgresql-utilities/modules/postgresql-import/postgresql-import.command.ts:227` |
| `IngestRunService.preview` | 1 | `ingestPreviewMessage` | `projects/common/persistence/src/modules/postgresql/modules/ingest-analytical-data/modules/ingest-run/ingest-run.service.ts:98` |
| `IngestRunService.tablesIn` | 1 | `IngestRunService.map(…)` | `projects/common/persistence/src/modules/postgresql/modules/ingest-analytical-data/modules/ingest-run/ingest-run.service.ts:113` |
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
| `RenderEntitiesGeneratedService.generatedEdge` | 1 | `classChain` | `projects/common/persistence/src/modules/render/modules/render-entities/modules/render-entities-generated/render-entities-generated.service.ts:28` |
| `RenderEntitiesGeneratedService.withGeneratedEdges` | 1 | `RenderEntitiesGeneratedService.generatedEdge` | `projects/common/persistence/src/modules/render/modules/render-entities/modules/render-entities-generated/render-entities-generated.service.ts:37` |
| `RenderEntitiesService.isEntityClass` | 1 | `RenderEntitiesService.some(…)` | `projects/common/persistence/src/modules/render/modules/render-entities/render-entities.service.ts:123` |
| `RenderEntitiesService.tableNames` | 1 | `RenderEntitiesService.map(…)` | `projects/common/persistence/src/modules/render/modules/render-entities/render-entities.service.ts:186` |
| `RenderEntitiesService.columnNames` | 1 | `classChain` | `projects/common/persistence/src/modules/render/modules/render-entities/render-entities.service.ts:216` |
| `RenderEntitiesService.flatMap(…)` | 1 | `RenderEntitiesService.find(…)` | `projects/common/persistence/src/modules/render/modules/render-entities/render-entities.service.ts:411` |
| `RenderEntitiesService.map(…)` | 1 | `RenderEntitiesService.tableName` | `projects/common/persistence/src/modules/render/modules/render-entities/render-entities.service.ts:423` |
| `RenderNodesService.joinedMetadata` | 1 | `RenderNodesService.find(…)` | `projects/common/persistence/src/modules/render/modules/render-nodes/render-nodes.service.ts:46` |
| `RenderNodesService.find(…)` | 1 | `RenderNodesService.some(…)` | `projects/common/persistence/src/modules/render/modules/render-nodes/render-nodes.service.ts:50` |
| `RenderTreesGraphService.walkTree` | 1 | `RenderTreesGraphService.childrenToShow` | `projects/common/persistence/src/modules/render/modules/render-command/modules/render-tree-data/modules/render-trees/modules/render-trees-graph/render-trees-graph.service.ts:148` |
| `RenderTreesGraphService.matchedAncestors` | 1 | `RenderTreesGraphService.parentIdsOf` | `projects/common/persistence/src/modules/render/modules/render-command/modules/render-tree-data/modules/render-trees/modules/render-trees-graph/render-trees-graph.service.ts:261` |
| `RenderTreesGraphService.matchedSubtrees` | 1 | `RenderTreesGraphService.parentIdsOf` | `projects/common/persistence/src/modules/render/modules/render-command/modules/render-tree-data/modules/render-trees/modules/render-trees-graph/render-trees-graph.service.ts:283` |
| `RenderTreesService.otherParentsSql` | 1 | `RenderTreesService.firstParentSql` | `projects/common/persistence/src/modules/render/modules/render-command/modules/render-tree-data/modules/render-trees/render-trees.service.ts:212` |
| `RenderTreeDataCommand.read` | 1 | `RenderTreesService.load` | `projects/common/persistence/src/modules/render/modules/render-command/modules/render-tree-data/render-tree-data.command.ts:218` |
| `TypeormMigrationSqlExtractorService.maybeFile` | 1 | `TypeormMigrationSqlExtractorService.catch(…)` | `projects/common/persistence/src/modules/typeorm-migration-sql/typeorm-migration-sql-extractor.service.ts:89` |
| `TypeormMigrationSqlExtractorService.sortedMigrationEntries` | 1 | `TypeormMigrationSqlExtractorService.filter(…)` | `projects/common/persistence/src/modules/typeorm-migration-sql/typeorm-migration-sql-extractor.service.ts:198` |
| `TypeormMigrationSqlExtractorService.sqlFromQueryCall` | 1 | `TypeormMigrationSqlExtractorService.sqlLiteral` | `projects/common/persistence/src/modules/typeorm-migration-sql/typeorm-migration-sql-extractor.service.ts:210` |
| `TypeormMigrationSqlExtractorService.statementsFromClass` | 1 | `TypeormMigrationSqlExtractorService.statementsFromMethod` | `projects/common/persistence/src/modules/typeorm-migration-sql/typeorm-migration-sql-extractor.service.ts:252` |
| `TypeormMigrationSqlExtractorService.visit` | 1 | `TypeormMigrationSqlExtractorService.sqlFromQueryCall` | `projects/common/persistence/src/modules/typeorm-migration-sql/typeorm-migration-sql-extractor.service.ts:283` |
| `TypeormMigrationSqlExtractorService.visit` | 1 | `TypeormMigrationSqlExtractorService.statementsFromClass` | `projects/common/persistence/src/modules/typeorm-migration-sql/typeorm-migration-sql-extractor.service.ts:305` |
| `TypeormMigrationSqlExtractorService.map(…)` | 1 | `TypeormMigrationSqlExtractorService.parsedProjectTarget` | `projects/common/persistence/src/modules/typeorm-migration-sql/typeorm-migration-sql-extractor.service.ts:473` |
| `TypeormMigrationSqlCommand.synchronize` | 1 | `TypeormMigrationSqlExtractorService.synchronize` | `projects/common/persistence/src/modules/typeorm-migration-sql/typeorm-migration-sql.command.ts:120` |
| `main` | 1 | `createCommandFactoryOptions` | `projects/common/persistence/src/persistence.main.ts:11` |

</details>
<!-- callidescope:end -->
