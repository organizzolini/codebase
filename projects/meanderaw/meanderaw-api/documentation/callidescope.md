<!-- callidescope:start -->

## 🔬 Callidescope

Call stacks traced through `projects/meanderaw/meanderaw-api`, deepest first. Each frame shows what it takes, what it returns, and what its documentation says.

| Measure | Value |
| --- | --- |
| Callables | 140 |
| Files | 35 |
| Calls traced | 144 |
| Call stacks | 8 |
| Deepest stack | 15 |
| Stacks through recursion | 0 |
| Unfollowable calls | 1 |

### Limits

What this project is judged against, as declared in its own `callidescope.config.ts`.

| Limit | Value |
| --- | --- |
| `maximumCallableDepth` | 17 |
| `maximumCallableBreadth` | 8 |

### Call stacks (depth)

**1. `MeandersQueryResolver.meanders`** — depth ≥ 15 · decorated-method

```text
🚀 MeandersQueryResolver.meanders(query: GraphQLData<QueryInput>): Promise<GraphQLData<MeandersPageEntity>> [projects/meanderaw/meanderaw-api/src/modules/meanders-query/meanders-query.resolver.ts:24]
   ↳ One page of the query's headings or meanders.
  └─> MeandersQueryService.meanders(input: GraphQLData<QueryInput>): Promise<GraphQLData<MeandersPageEntity>> [projects/meanderaw/meanderaw-api/src/modules/meanders-query/meanders-query.service.ts:351]
     ↳ A page of headings, or of the path's meanders, with totals.
    └─> MeandersQueryService.compile(…): Promise<{ catalog: AttributeCatalog; level: NamedAttribute | undefined; pagination: QueryInputValue["pagination"]; selected: NamedAttribute[]; statement: SqlStatement; }> [projects/meanderaw/meanderaw-api/src/modules/meanders-query/meanders-query.service.ts:314]
       ↳ The statement for a page of headings or meanders, and what it selects.
      └─> MeandersQueryService.statementOf(…): Promise<SqlStatement> [projects/meanderaw/meanderaw-api/src/modules/meanders-query/meanders-query.service.ts:232]
         ↳ The level's headings, or the page's meanders where there is no level.
        └─> QuerySqlPageService.compilePage(…): Promise<AnalyticalStatement> [projects/common/persistence/src/modules/query-sql/modules/query-sql-page/query-sql-page.service.ts:147]
           ↳ A page of the records `filter` and `path` keep: `total`, `id` and `columns`.
          └─> QuerySqlPageService.map(…)(…): { direction: "asc" | "desc"; field: string; term: string; } [projects/common/persistence/src/modules/query-sql/modules/query-sql-page/query-sql-page.service.ts:159]
            └─> QuerySqlPageService.sortTerm(field: string, map: QuerySqlMap, binder: QuerySqlBinder): string [projects/common/persistence/src/modules/query-sql/modules/query-sql-page/query-sql-page.service.ts:117]
               ↳ The term records are sorted by, null for a record with no value.
              └─> QuerySqlPageService.placeTerm(…): string [projects/common/persistence/src/modules/query-sql/modules/query-sql-page/query-sql-page.service.ts:55]
                 ↳ The place of the first value a record holds, in menu order.
                └─> QuerySqlPageService.map(…)(slug: string, place: number): string [projects/common/persistence/src/modules/query-sql/modules/query-sql-page/query-sql-page.service.ts:68]
                  └─> QuerySqlFilterService.compileValueHeading(slug: string, context: ValuesContext): string [projects/common/persistence/src/modules/query-sql/modules/query-sql-filter/query-sql-filter.service.ts:390]
                     ↳ The condition `IS slug` puts on flags or links, built in place for a level.
                    └─> QuerySqlFilterService.valuesSql(…): string [projects/common/persistence/src/modules/query-sql/modules/query-sql-filter/query-sql-filter.service.ts:293]
                       ↳ Flags or links compared, one function deep to spare the call stack.
                      └─> QuerySqlFilterService.map(…)({ isNegated, slugs }: ValuesPart): string [projects/common/persistence/src/modules/query-sql/modules/query-sql-filter/query-sql-filter.service.ts:298]
                        └─> QuerySqlBinder.holds(table: QuerySqlLinkTable, ids: readonly string[]): string [projects/common/persistence/src/modules/query-sql/query-sql.entities.ts:149]
                           ↳ Whether a record holds any of the ids in a link table, null for one holding nothing read; read by `joins`.
                          └─> QuerySqlLinks.holds(ids: readonly string[]): string [projects/common/persistence/src/modules/query-sql/query-sql.entities.ts:61]
                             ↳ Whether a record holds any of the ids, null for one with no links read.
                            └─> QuerySqlLinks.placeOf<Asked>(questions: Map<string, Asked>, asked: Asked, key: string): number [projects/common/persistence/src/modules/query-sql/query-sql.entities.ts:26]
                               ↳ The place of a question among those asked, once each.
```

**2. `AttributesResolver.attributes`** — depth ≥ 10 · decorated-method

```text
🚀 AttributesResolver.attributes(): Promise<GraphQLData<Attributes>> [projects/meanderaw/meanderaw-api/src/modules/attributes/attributes.resolver.ts:24]
   ↳ The attributes and limits.
  └─> AttributesService.findAll(): Promise<GraphQLData<Attributes>> [projects/meanderaw/meanderaw-api/src/modules/attributes/attributes.service.ts:172]
     ↳ Every attribute and limit, rebuilt once the copies change.
    └─> AttributesService.build(): Promise<GraphQLData<Attributes>> [projects/meanderaw/meanderaw-api/src/modules/attributes/attributes.service.ts:96]
       ↳ Every attribute as the copies hold it now.
      └─> AnalyticalIngestService.query(…): Promise<Row[]> [projects/common/persistence/src/modules/postgresql/modules/analytical-ingest/analytical-ingest.service.ts:322]
         ↳ Runs one statement on `<schema>_analytical`, capped, spilled and sorted, in one transaction, singly per process.
        └─> AnalyticalIngestService.queryInTransaction(…): Promise<Row[]> [projects/common/persistence/src/modules/postgresql/modules/analytical-ingest/analytical-ingest.service.ts:103]
           ↳ Runs the statement in a transaction, repairing the session on failure.
          └─> AnalyticalIngestService.repairSession(runner: QueryRunner): Promise<void> [projects/common/persistence/src/modules/postgresql/modules/analytical-ingest/analytical-ingest.service.ts:157]
             ↳ Rolls back, then recycles DuckDB; a session either fails on is destroyed.
            └─> AnalyticalIngestService.attempt(…)(): Promise<void> [projects/common/persistence/src/modules/postgresql/modules/analytical-ingest/analytical-ingest.service.ts:170]
              └─> AnalyticalIngestService.recycleWithinDeadline(runner: QueryRunner): Promise<void> [projects/common/persistence/src/modules/postgresql/modules/analytical-ingest/analytical-ingest.service.ts:138]
                 ↳ Recycles the session's DuckDB, failing when that hangs: ending the connection is then what frees the query's place.
                └─> AnalyticalIngestService.anonymous(_: (value: PromiseLike<never>) => void, reject: (reason?: any) => void): void [projects/common/persistence/src/modules/postgresql/modules/analytical-ingest/analytical-ingest.service.ts:140]
                  └─> AnalyticalIngestService.setTimeout(…)(): void [projects/common/persistence/src/modules/postgresql/modules/analytical-ingest/analytical-ingest.service.ts:141]
```

**3. `MeandersResolver.svg`** — depth ≥ 7 · decorated-method

```text
🚀 MeandersResolver.svg(meander: GraphQLData<MeanderEntity>, repeats: number): string [projects/meanderaw/meanderaw-api/src/modules/meanders/meanders.resolver.ts:33]
   ↳ The drawing, rendered only for a meander whose query selects it.
  └─> MeandersService.draw(meander: GraphQLData<MeanderEntity>, repeats?: number): string [projects/meanderaw/meanderaw-api/src/modules/meanders/meanders.service.ts:36]
     ↳ The meander's drawing, the SVG document the CLI draws for its Code, with its tile repeated `repeats` times across, from…
    └─> DrawingService.render(code: CodeObject): string [projects/meanderaw/meanderaw-core/src/modules/drawing/drawing.service.ts:120]
       ↳ Renders a Code to a complete SVG document: `rows` units tall, `columns` units wide, with no repeat since a Code names…
      └─> DrawingService.codeInk(geometry: Geometry, code: CodeObject): { dots: string[]; edges: string; } [projects/meanderaw/meanderaw-core/src/modules/drawing/drawing.service.ts:38]
         ↳ The stroked edges and the filled dot squares every point of the Code draws, in reading order.
        └─> DrawingService.dotSquare(geometry: Geometry, origin: CanvasPoint): string [projects/meanderaw/meanderaw-core/src/modules/drawing/drawing.service.ts:75]
           ↳ The path data of a filled square of the stroke width, centered on a point.
          └─> DrawingService.format(value: number): string [projects/meanderaw/meanderaw-core/src/modules/drawing/drawing.service.ts:86]
             ↳ Rounds and trims one pixel coordinate for interpolation into path data.
            └─> GeometryService.formatCoordinate(value: number): string [projects/meanderaw/meanderaw-core/src/modules/geometry/geometry.service.ts:52]
               ↳ Rounds a coordinate to five decimal places and trims any trailing zeros.
```

<details>
<summary>5 more call stacks</summary>

**4. `MeandersMapService.read`** — depth 4 · orphan-root

```text
🚀 MeandersMapService.read(slug: string): QuerySqlStorage | undefined [projects/meanderaw/meanderaw-api/src/modules/meanders-query/modules/meanders-map/meanders-map.service.ts:84]
  └─> MeandersMapService.storageOf(slug: string, catalog: AttributeCatalog): QuerySqlStorage | undefined [projects/meanderaw/meanderaw-api/src/modules/meanders-query/modules/meanders-map/meanders-map.service.ts:63]
     ↳ How an attribute is stored, undefined for one there is not.
    └─> MeandersMapService.categoryOf(id: string, { bySlug }: AttributeCatalog): QuerySqlStorage [projects/meanderaw/meanderaw-api/src/modules/meanders-query/modules/meanders-map/meanders-map.service.ts:27]
       ↳ A category, by the links to its values.
      └─> MeandersMapService.filter(…)({ parentId }: NamedAttribute): boolean [projects/meanderaw/meanderaw-api/src/modules/meanders-query/modules/meanders-map/meanders-map.service.ts:32]
```

**5. `MeandersQueryService.anonymous`** — depth 3 · orphan-root

```text
🚀 MeandersQueryService.anonymous(…): (MeanderAttributeEntity & { slug: string; values: string[]; })[] [projects/meanderaw/meanderaw-api/src/modules/meanders-query/meanders-query.service.ts:173]
  └─> MeandersQueryService.map(…)(…): MeanderAttributeEntity & { slug: string; values: string[]; } [projects/meanderaw/meanderaw-api/src/modules/meanders-query/meanders-query.service.ts:174]
    └─> MeandersQueryService.filter(…)(row: SelectionRow): boolean [projects/meanderaw/meanderaw-api/src/modules/meanders-query/meanders-query.service.ts:176]
```

**6. `transform(…)`** — depth 2 · orphan-root

```text
🚀 transform(…)(origins: string): string[] [projects/meanderaw/meanderaw-api/src/meanderaw-api.constants.ts:81]
  └─> filter(…)(origin: string): boolean [projects/meanderaw/meanderaw-api/src/meanderaw-api.constants.ts:85]
```

**7. `OperationDefinition`** — depth 2 · orphan-root

```text
🚀 OperationDefinition(operation: OperationDefinitionNode): void [projects/meanderaw/meanderaw-api/src/meanderaw-api.constants.ts:93]
  └─> collectRootFields(…): void [projects/meanderaw/meanderaw-api/src/meanderaw-api.constants.ts:19]
     ↳ Adds the response name of each root field; one name runs once.
```

**8. `bootstrap`** — depth 2 · orphan-root

```text
🚀 bootstrap(): Promise<void> [projects/meanderaw/meanderaw-api/src/meanderaw-api.ts:16]
   ↳ Bootstraps the NestJS GraphQL API application.
  └─> CorsService.getOptions(origins: string[], options?: Pick<CorsOptions, "maxAge">): CorsOptions [projects/common/interface/src/modules/cors/cors.service.ts:26]
     ↳ CORS options for the allowed origins: `*` allows all, an empty list none. `maxAge` is a preflight's lifetime in seconds.
```

</details>

### Breadth

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `MeandersQueryService.compile` | 8 | `MeandersQueryService.validated`, `MeandersQueryService.catalogOf`, `MeandersQueryService.writtenOut`, `MeandersHeadingsService.plan`, `MeandersCheckService.check`, `MeandersQueryService.selectedOf`, `MeandersQueryService.sortingOf`, `MeandersQueryService.statementOf` | `projects/meanderaw/meanderaw-api/src/modules/meanders-query/meanders-query.service.ts:314` |
| `MeandersQueryService.meanders` | 7 | `MeandersQueryService.compile`, `MeandersQueryService.read`, `MeandersHeadingsService.pageOf`, `MeandersQueryService.flatMap(…)`, `MeandersQueryService.meandersOf`, `MeandersQueryService.selectionsOf`, `MeandersQueryService.map(…)` | `projects/meanderaw/meanderaw-api/src/modules/meanders-query/meanders-query.service.ts:351` |
| `QueryLookupService.readAttributes` | 6 | `QueryLookupService.filter(…)`, `QueryLookupService.map(…)`, `AnalyticalIngestService.query`, `QueryLookupService.flatMap(…)`, `QueryLookupService.map(…)`, `QueryLookupService.filter(…)` | `projects/meanderaw/meanderaw-api/src/modules/meanders-query/modules/query-lookup/query-lookup.service.ts:206` |

<details>
<summary>60 more callables</summary>

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `QueryLookupService.expandedLevels` | 4 | `QueryLookupService.every(…)`, `QueryLookupService.map(…)`, `QueryLookupService.flatMap(…)`, `QueryRootsService.expandRoots` | `projects/meanderaw/meanderaw-api/src/modules/meanders-query/modules/query-lookup/query-lookup.service.ts:50` |
| `MeandersCheckService.checkCondition` | 4 | `QueryLookupService.attributeOf`, `QueryLookupService.badInput`, `MeandersCheckService.checkNumbers`, `MeandersCheckService.checkValues` | `projects/meanderaw/meanderaw-api/src/modules/meanders-query/modules/meanders-check/meanders-check.service.ts:36` |
| `MeandersQueryService.meandersOf` | 4 | `MeandersQueryService.map(…)`, `MeandersQueryService.read`, `MeandersQueryService.map(…)`, `MeandersQueryService.flatMap(…)` | `projects/meanderaw/meanderaw-api/src/modules/meanders-query/meanders-query.service.ts:95` |
| `AttributesService.findAll` | 3 | `AnalyticalIngestService.readSnapshot`, `AttributesService.build`, `AttributesService.forget` | `projects/meanderaw/meanderaw-api/src/modules/attributes/attributes.service.ts:172` |
| `QueryLookupService.expandedFilter` | 3 | `QueryLookupService.map(…)`, `QueryLookupService.map(…)`, `QueryRootsService.expandRootFilters` | `projects/meanderaw/meanderaw-api/src/modules/meanders-query/modules/query-lookup/query-lookup.service.ts:101` |
| `QueryLookupService.expandedQuery` | 3 | `QueryLookupService.expandedLevels`, `QueryLookupService.filter(…)`, `QueryLookupService.flatMap(…)` | `projects/meanderaw/meanderaw-api/src/modules/meanders-query/modules/query-lookup/query-lookup.service.ts:136` |
| `MeandersCheckService.check` | 3 | `MeandersCheckService.checkNode`, `MeandersCheckService.isKept`, `QueryLookupService.badInput` | `projects/meanderaw/meanderaw-api/src/modules/meanders-query/modules/meanders-check/meanders-check.service.ts:167` |
| `MeandersHeadingsService.openedOf` | 3 | `QueryLookupService.badInput`, `QueryLookupService.headingNumber`, `QueryLookupService.attributeOf` | `projects/meanderaw/meanderaw-api/src/modules/meanders-query/modules/meanders-headings/meanders-headings.service.ts:79` |
| `MeandersHeadingsService.map(…)` | 3 | `QueryLookupService.notFound`, `QueryLookupService.badInput`, `MeandersHeadingsService.openedOf` | `projects/meanderaw/meanderaw-api/src/modules/meanders-query/modules/meanders-headings/meanders-headings.service.ts:145` |
| `MeandersQueryService.catalogOf` | 3 | `QueryLookupService.readAttributes`, `MeandersQueryService.namedBy`, `MeandersHeadingsService.slugsOf` | `projects/meanderaw/meanderaw-api/src/modules/meanders-query/meanders-query.service.ts:81` |
| `MeandersQueryService.map(…)` | 3 | `MeandersQueryService.filter(…)`, `MeandersQueryService.map(…)`, `MeandersQueryService.map(…)` | `projects/meanderaw/meanderaw-api/src/modules/meanders-query/meanders-query.service.ts:174` |
| `MeandersQueryService.selectionStatement` | 3 | `QueryLookupService.namesSql`, `MeandersQueryService.bind`, `MeandersQueryService.map(…)` | `projects/meanderaw/meanderaw-api/src/modules/meanders-query/meanders-query.service.ts:190` |
| `MeandersQueryService.statementOf` | 3 | `MeandersMapService.mapOf`, `QuerySqlLevelService.compileLevel`, `QuerySqlPageService.compilePage` | `projects/meanderaw/meanderaw-api/src/modules/meanders-query/meanders-query.service.ts:232` |
| `MeandersQueryService.writtenOut` | 3 | `MeandersQueryService.validated`, `QueryLookupService.expandedQuery`, `QueryLookupService.expandedFilter` | `projects/meanderaw/meanderaw-api/src/modules/meanders-query/meanders-query.service.ts:296` |
| `bootstrap` | 3 | `CorsService.getOptions`, `CorsService.constructor`, `registerShutdownHandler(…)` | `projects/meanderaw/meanderaw-api/src/meanderaw-api.ts:16` |
| `transform(…)` | 2 | `filter(…)`, `map(…)` | `projects/meanderaw/meanderaw-api/src/meanderaw-api.constants.ts:81` |
| `AttributesService.attribute` | 2 | `AttributesService.defaultFilter`, `AttributesService.operators` | `projects/meanderaw/meanderaw-api/src/modules/attributes/attributes.service.ts:57` |
| `AttributesService.build` | 2 | `AnalyticalIngestService.query`, `AttributesService.map(…)` | `projects/meanderaw/meanderaw-api/src/modules/attributes/attributes.service.ts:96` |
| `MeandersService.draw` | 2 | `CodeService.parse`, `DrawingService.render` | `projects/meanderaw/meanderaw-api/src/modules/meanders/meanders.service.ts:36` |
| `QueryLookupService.flatMap(…)` | 2 | `QueryLookupService.map(…)`, `QueryLookupService.expandedLevels` | `projects/meanderaw/meanderaw-api/src/modules/meanders-query/modules/query-lookup/query-lookup.service.ts:153` |
| `MeandersCheckService.checkNode` | 2 | `MeandersCheckService.checkCondition`, `QueryLookupService.badInput` | `projects/meanderaw/meanderaw-api/src/modules/meanders-query/modules/meanders-check/meanders-check.service.ts:62` |
| `MeandersCheckService.checkValues` | 2 | `QueryLookupService.badInput`, `QueryLookupService.attributeOf` | `projects/meanderaw/meanderaw-api/src/modules/meanders-query/modules/meanders-check/meanders-check.service.ts:88` |
| `MeandersCheckService.isKept` | 2 | `MeandersCheckService.every(…)`, `MeandersCheckService.some(…)` | `projects/meanderaw/meanderaw-api/src/modules/meanders-query/modules/meanders-check/meanders-check.service.ts:144` |
| `MeandersCheckService.slugsOf` | 2 | `MeandersCheckService.flatMap(…)`, `MeandersCheckService.conditionsOf` | `projects/meanderaw/meanderaw-api/src/modules/meanders-query/modules/meanders-check/meanders-check.service.ts:183` |
| `MeandersHeadingsService.map(…)` | 2 | `QueryLookupService.attributeOf`, `QueryLookupService.badInput` | `projects/meanderaw/meanderaw-api/src/modules/meanders-query/modules/meanders-headings/meanders-headings.service.ts:43` |
| `MeandersHeadingsService.plan` | 2 | `MeandersHeadingsService.fieldsOf`, `MeandersHeadingsService.map(…)` | `projects/meanderaw/meanderaw-api/src/modules/meanders-query/modules/meanders-headings/meanders-headings.service.ts:139` |
| `MeandersHeadingsService.slugsOf` | 2 | `MeandersHeadingsService.filter(…)`, `MeandersHeadingsService.flatMap(…)` | `projects/meanderaw/meanderaw-api/src/modules/meanders-query/modules/meanders-headings/meanders-headings.service.ts:165` |
| `MeandersMapService.categoryOf` | 2 | `MeandersMapService.filter(…)`, `MeandersMapService.map(…)` | `projects/meanderaw/meanderaw-api/src/modules/meanders-query/modules/meanders-map/meanders-map.service.ts:27` |
| `MeandersMapService.storageOf` | 2 | `MeandersMapService.numberOf`, `MeandersMapService.categoryOf` | `projects/meanderaw/meanderaw-api/src/modules/meanders-query/modules/meanders-map/meanders-map.service.ts:63` |
| `MeandersQueryService.namedBy` | 2 | `MeandersCheckService.slugsOf`, `MeandersQueryService.map(…)` | `projects/meanderaw/meanderaw-api/src/modules/meanders-query/meanders-query.service.ts:111` |
| `MeandersQueryService.map(…)` | 2 | `QueryLookupService.attributeOf`, `QueryLookupService.badInput` | `projects/meanderaw/meanderaw-api/src/modules/meanders-query/meanders-query.service.ts:143` |
| `MeandersQueryService.selectionsOf` | 2 | `MeandersQueryService.read`, `MeandersQueryService.selectionStatement` | `projects/meanderaw/meanderaw-api/src/modules/meanders-query/meanders-query.service.ts:157` |
| `MeandersQueryService.sortingOf` | 2 | `QueryLookupService.badInput`, `MeandersQueryService.map(…)` | `projects/meanderaw/meanderaw-api/src/modules/meanders-query/meanders-query.service.ts:211` |
| `MeandersQueryService.map(…)` | 2 | `QueryLookupService.attributeOf`, `QueryLookupService.badInput` | `projects/meanderaw/meanderaw-api/src/modules/meanders-query/meanders-query.service.ts:221` |
| `MeandersQueryService.validated` | 2 | `QueryLookupService.badInput`, `MeandersQueryService.map(…)` | `projects/meanderaw/meanderaw-api/src/modules/meanders-query/meanders-query.service.ts:274` |
| `OperationDefinition` | 1 | `collectRootFields` | `projects/meanderaw/meanderaw-api/src/meanderaw-api.constants.ts:93` |
| `AttributesService.map(…)` | 1 | `AttributesService.attribute` | `projects/meanderaw/meanderaw-api/src/modules/attributes/attributes.service.ts:118` |
| `AttributesService.defaultFilter` | 1 | `AttributesService.find(…)` | `projects/meanderaw/meanderaw-api/src/modules/attributes/attributes.service.ts:136` |
| `AttributesResolver.attributes` | 1 | `AttributesService.findAll` | `projects/meanderaw/meanderaw-api/src/modules/attributes/attributes.resolver.ts:24` |
| `MeandersResolver.svg` | 1 | `MeandersService.draw` | `projects/meanderaw/meanderaw-api/src/modules/meanders/meanders.resolver.ts:33` |
| `QueryLookupService.attributeOf` | 1 | `QueryLookupService.notFound` | `projects/meanderaw/meanderaw-api/src/modules/meanders-query/modules/query-lookup/query-lookup.service.ts:78` |
| `QueryLookupService.filter(…)` | 1 | `QueryLookupService.findIndex(…)` | `projects/meanderaw/meanderaw-api/src/modules/meanders-query/modules/query-lookup/query-lookup.service.ts:162` |
| `QueryLookupService.namesSql` | 1 | `QueryLookupService.map(…)` | `projects/meanderaw/meanderaw-api/src/modules/meanders-query/modules/query-lookup/query-lookup.service.ts:182` |
| `MeandersCheckService.checkNumbers` | 1 | `QueryLookupService.badInput` | `projects/meanderaw/meanderaw-api/src/modules/meanders-query/modules/meanders-check/meanders-check.service.ts:77` |
| `MeandersCheckService.conditionsOf` | 1 | `MeandersCheckService.flatMap(…)` | `projects/meanderaw/meanderaw-api/src/modules/meanders-query/modules/meanders-check/meanders-check.service.ts:128` |
| `MeandersCheckService.flatMap(…)` | 1 | `MeandersCheckService.conditionsOf` | `projects/meanderaw/meanderaw-api/src/modules/meanders-query/modules/meanders-check/meanders-check.service.ts:136` |
| `MeandersCheckService.keeps` | 1 | `MeandersCheckService.isKept` | `projects/meanderaw/meanderaw-api/src/modules/meanders-query/modules/meanders-check/meanders-check.service.ts:153` |
| `MeandersCheckService.every(…)` | 1 | `MeandersCheckService.keeps` | `projects/meanderaw/meanderaw-api/src/modules/meanders-query/modules/meanders-check/meanders-check.service.ts:157` |
| `MeandersCheckService.some(…)` | 1 | `MeandersCheckService.keeps` | `projects/meanderaw/meanderaw-api/src/modules/meanders-query/modules/meanders-check/meanders-check.service.ts:158` |
| `MeandersHeadingsService.fieldsOf` | 1 | `MeandersHeadingsService.map(…)` | `projects/meanderaw/meanderaw-api/src/modules/meanders-query/modules/meanders-headings/meanders-headings.service.ts:39` |
| `MeandersHeadingsService.headingOf` | 1 | `QueryLookupService.attributeOf` | `projects/meanderaw/meanderaw-api/src/modules/meanders-query/modules/meanders-headings/meanders-headings.service.ts:54` |
| `MeandersHeadingsService.pageOf` | 1 | `MeandersHeadingsService.flatMap(…)` | `projects/meanderaw/meanderaw-api/src/modules/meanders-query/modules/meanders-headings/meanders-headings.service.ts:109` |
| `MeandersHeadingsService.flatMap(…)` | 1 | `MeandersHeadingsService.headingOf` | `projects/meanderaw/meanderaw-api/src/modules/meanders-query/modules/meanders-headings/meanders-headings.service.ts:123` |
| `MeandersMapService.mapOf` | 1 | `MeandersMapService.map(…)` | `projects/meanderaw/meanderaw-api/src/modules/meanders-query/modules/meanders-map/meanders-map.service.ts:81` |
| `MeandersMapService.read` | 1 | `MeandersMapService.storageOf` | `projects/meanderaw/meanderaw-api/src/modules/meanders-query/modules/meanders-map/meanders-map.service.ts:84` |
| `MeandersQueryService.read` | 1 | `AnalyticalIngestService.query` | `projects/meanderaw/meanderaw-api/src/modules/meanders-query/meanders-query.service.ts:126` |
| `MeandersQueryService.selectedOf` | 1 | `MeandersQueryService.map(…)` | `projects/meanderaw/meanderaw-api/src/modules/meanders-query/meanders-query.service.ts:139` |
| `MeandersQueryService.anonymous` | 1 | `MeandersQueryService.map(…)` | `projects/meanderaw/meanderaw-api/src/modules/meanders-query/meanders-query.service.ts:173` |
| `MeandersQueryService.map(…)` | 1 | `MeandersQueryService.bind` | `projects/meanderaw/meanderaw-api/src/modules/meanders-query/meanders-query.service.ts:201` |
| `MeandersQueryResolver.meanders` | 1 | `MeandersQueryService.meanders` | `projects/meanderaw/meanderaw-api/src/modules/meanders-query/meanders-query.resolver.ts:24` |

</details>
<!-- callidescope:end -->
