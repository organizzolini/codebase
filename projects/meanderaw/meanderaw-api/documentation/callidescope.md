<!-- callidescope:start -->

## 🔬 Callidescope

Call stacks traced through `projects/meanderaw/meanderaw-api`, deepest first. Each frame shows what it takes, what it returns, and what its documentation says.

| Measure | Value |
| --- | --- |
| Callables | 170 |
| Files | 44 |
| Calls traced | 174 |
| Call stacks | 10 |
| Deepest stack | 16 |
| Stacks through recursion | 1 |
| Unfollowable calls | 3 |

### Limits

What this project is judged against, as declared in its own `callidescope.config.ts`.

| Limit | Value |
| --- | --- |
| `maximumCallableDepth` | 17 |
| `maximumCallableBreadth` | 8 |

### Call stacks (depth)

**1. `MeandersQueryResolver.meanders`** — depth ≥ 16 · decorated-method

```text
🚀 MeandersQueryResolver.meanders(query: GraphQLData<QueryInput>): Promise<GraphQLData<MeandersPageEntity>> [projects/meanderaw/meanderaw-api/src/modules/meanders-query/meanders-query.resolver.ts:24]
   ↳ One page of the query's headings or meanders.
  └─> MeandersQueryService.meanders(input: GraphQLData<QueryInput>): Promise<GraphQLData<MeandersPageEntity>> [projects/meanderaw/meanderaw-api/src/modules/meanders-query/meanders-query.service.ts:416]
     ↳ A page of headings, or of the path's meanders, with totals.
    └─> MeandersQueryService.pagesOf(…): Promise<{ groups?: { headings: { count: number; filter: string; metrics: { slug: string; value?: null | number; }[]; name: string; note?: null | string; properties?: { slug: string; values: string[]; }[] | null | undefined; }[]; pageInfo: { ...; }; } | null; meanders?: { ...; }[] | null; pageInfo: { ...; }; }[]> [projects/meanderaw/meanderaw-api/src/modules/meanders-query/meanders-query.service.ts:132]
       ↳ A page for each query, alike but for their paths, from one statement.
      └─> MeandersQueryService.compile(…): Promise<{ catalog: AttributeCatalog; facet: NamedAttribute | undefined; pagination: QueryInputValue["pagination"]; selected: NamedAttribute[]; statement: SqlStatement; }> [projects/meanderaw/meanderaw-api/src/modules/meanders-query/meanders-query.service.ts:375]
         ↳ The statement for the pages of queries alike but for their paths, and what it selects.
        └─> MeandersQueryService.statementOf(…): Promise<SqlStatement> [projects/meanderaw/meanderaw-api/src/modules/meanders-query/meanders-query.service.ts:291]
           ↳ Each path's headings, or its meanders where there is no facet.
          └─> QuerySqlGroupingService.compileFacet(…): Promise<AnalyticalStatement> [projects/common/persistence/src/modules/query-sql/modules/query-sql-grouping/query-sql-grouping.service.ts:311]
             ↳ A page of a facet's headings for each `path`: `total`, `items`, `slug`, `count`, metrics, properties.
            └─> QuerySqlFilteringService.compileKept(…): Promise<QuerySqlKept> [projects/common/persistence/src/modules/query-sql/modules/query-sql-filtering/query-sql-filtering.service.ts:417]
               ↳ The records a filter keeps, once for each opened path they are under.
              └─> QuerySqlFilteringService.compileFilter(…): Promise<string> [projects/common/persistence/src/modules/query-sql/modules/query-sql-filtering/query-sql-filtering.service.ts:368]
                 ↳ A filter tree's condition, never null. The binder's `joins` answers its links.
                └─> QuerySqlFilteringService.map(…)(condition: QuerySqlCondition): Promise<readonly [QuerySqlCondition, string]> [projects/common/persistence/src/modules/query-sql/modules/query-sql-filtering/query-sql-filtering.service.ts:379]
                  └─> QuerySqlFilteringService.compileCondition(…): Promise<string> [projects/common/persistence/src/modules/query-sql/modules/query-sql-filtering/query-sql-filtering.service.ts:73]
                     ↳ One condition, true or false and never null.
                    └─> QuerySqlFilteringService.storedCondition(…): Promise<string> [projects/common/persistence/src/modules/query-sql/modules/query-sql-filtering/query-sql-filtering.service.ts:211]
                       ↳ One condition on what a record stores itself.
                      └─> QuerySqlFilteringService.valuesParts(…): ValuesPart[] | undefined [projects/common/persistence/src/modules/query-sql/modules/query-sql-filtering/query-sql-filtering.service.ts:282]
                         ↳ What flags or links must hold, or undefined when not comparable so.
                        └─> QuerySqlFilteringService.namedValues(…): QuerySqlCondition [projects/common/persistence/src/modules/query-sql/modules/query-sql-filtering/query-sql-filtering.service.ts:122]
                           ↳ A condition on the numbers a link's values stand for, as `is` the values meeting it; else the condition as it is.
                          └─> QuerySqlFilteringService.numberTest(…): ((number: number) => boolean) | undefined [projects/common/persistence/src/modules/query-sql/modules/query-sql-filtering/query-sql-filtering.service.ts:160]
                             ↳ The numbers meeting a condition, or undefined when they are not compared so.
                            └─> QuerySqlFilteringService.map(…)(value: string): number | undefined [projects/common/persistence/src/modules/query-sql/modules/query-sql-filtering/query-sql-filtering.service.ts:166]
                              └─> QuerySqlFilteringService.isNumber(value: string): boolean [projects/common/persistence/src/modules/query-sql/modules/query-sql-filtering/query-sql-filtering.service.ts:109]
                                 ↳ Whether a reader's value is a number.
```

**2. `MeandersQueryResolver.meandersByPath`** — depth ≥ 16 · decorated-method

```text
🚀 MeandersQueryResolver.meandersByPath(…): Promise<{ groups?: { headings: { count: number; filter: string; metrics: { slug: string; value?: null | number; }[]; name: string; note?: null | string; properties?: { slug: string; values: string[]; }[] | null | undefined; }[]; pageInfo: { ...; }; } | null; meanders?: { ...; }[] | null; pageInfo: { ...; }; }[]> [projects/meanderaw/meanderaw-api/src/modules/meanders-query/meanders-query.resolver.ts:37]
   ↳ The same page for each of several opened paths.
  └─> MeandersQueryService.meandersByPath(…): Promise<{ groups?: { headings: { count: number; filter: string; metrics: { slug: string; value?: null | number; }[]; name: string; note?: null | string; properties?: { slug: string; values: string[]; }[] | null | undefined; }[]; pageInfo: { ...; }; } | null; meanders?: { ...; }[] | null; pageInfo: { ...; }; }[]> [projects/meanderaw/meanderaw-api/src/modules/meanders-query/meanders-query.service.ts:426]
     ↳ What `meanders` answers for each path, all from one statement.
    └─> MeandersQueryService.pagesOf(…): Promise<{ groups?: { headings: { count: number; filter: string; metrics: { slug: string; value?: null | number; }[]; name: string; note?: null | string; properties?: { slug: string; values: string[]; }[] | null | undefined; }[]; pageInfo: { ...; }; } | null; meanders?: { ...; }[] | null; pageInfo: { ...; }; }[]> [projects/meanderaw/meanderaw-api/src/modules/meanders-query/meanders-query.service.ts:132]
       ↳ A page for each query, alike but for their paths, from one statement.
      └─> MeandersQueryService.compile(…): Promise<{ catalog: AttributeCatalog; facet: NamedAttribute | undefined; pagination: QueryInputValue["pagination"]; selected: NamedAttribute[]; statement: SqlStatement; }> [projects/meanderaw/meanderaw-api/src/modules/meanders-query/meanders-query.service.ts:375]
         ↳ The statement for the pages of queries alike but for their paths, and what it selects.
        └─> MeandersQueryService.statementOf(…): Promise<SqlStatement> [projects/meanderaw/meanderaw-api/src/modules/meanders-query/meanders-query.service.ts:291]
           ↳ Each path's headings, or its meanders where there is no facet.
          └─> QuerySqlGroupingService.compileFacet(…): Promise<AnalyticalStatement> [projects/common/persistence/src/modules/query-sql/modules/query-sql-grouping/query-sql-grouping.service.ts:311]
             ↳ A page of a facet's headings for each `path`: `total`, `items`, `slug`, `count`, metrics, properties.
            └─> QuerySqlFilteringService.compileKept(…): Promise<QuerySqlKept> [projects/common/persistence/src/modules/query-sql/modules/query-sql-filtering/query-sql-filtering.service.ts:417]
               ↳ The records a filter keeps, once for each opened path they are under.
              └─> QuerySqlFilteringService.compileFilter(…): Promise<string> [projects/common/persistence/src/modules/query-sql/modules/query-sql-filtering/query-sql-filtering.service.ts:368]
                 ↳ A filter tree's condition, never null. The binder's `joins` answers its links.
                └─> QuerySqlFilteringService.map(…)(condition: QuerySqlCondition): Promise<readonly [QuerySqlCondition, string]> [projects/common/persistence/src/modules/query-sql/modules/query-sql-filtering/query-sql-filtering.service.ts:379]
                  └─> QuerySqlFilteringService.compileCondition(…): Promise<string> [projects/common/persistence/src/modules/query-sql/modules/query-sql-filtering/query-sql-filtering.service.ts:73]
                     ↳ One condition, true or false and never null.
                    └─> QuerySqlFilteringService.storedCondition(…): Promise<string> [projects/common/persistence/src/modules/query-sql/modules/query-sql-filtering/query-sql-filtering.service.ts:211]
                       ↳ One condition on what a record stores itself.
                      └─> QuerySqlFilteringService.valuesParts(…): ValuesPart[] | undefined [projects/common/persistence/src/modules/query-sql/modules/query-sql-filtering/query-sql-filtering.service.ts:282]
                         ↳ What flags or links must hold, or undefined when not comparable so.
                        └─> QuerySqlFilteringService.namedValues(…): QuerySqlCondition [projects/common/persistence/src/modules/query-sql/modules/query-sql-filtering/query-sql-filtering.service.ts:122]
                           ↳ A condition on the numbers a link's values stand for, as `is` the values meeting it; else the condition as it is.
                          └─> QuerySqlFilteringService.numberTest(…): ((number: number) => boolean) | undefined [projects/common/persistence/src/modules/query-sql/modules/query-sql-filtering/query-sql-filtering.service.ts:160]
                             ↳ The numbers meeting a condition, or undefined when they are not compared so.
                            └─> QuerySqlFilteringService.map(…)(value: string): number | undefined [projects/common/persistence/src/modules/query-sql/modules/query-sql-filtering/query-sql-filtering.service.ts:166]
                              └─> QuerySqlFilteringService.isNumber(value: string): boolean [projects/common/persistence/src/modules/query-sql/modules/query-sql-filtering/query-sql-filtering.service.ts:109]
                                 ↳ Whether a reader's value is a number.
```

**3. `EquationsService.constructor`** — depth ≥ 12 · orphan-root

```text
🚀 EquationsService.constructor(…): EquationsService [projects/meanderaw/meanderaw-api/src/modules/equations/equations.service.ts:27]
  └─> EquationsService.keep(…)(…): Promise<Map<string, { parts: { attribute: null | string; text: string; }[]; }[]>> [projects/meanderaw/meanderaw-api/src/modules/equations/equations.service.ts:33]
    └─> EquationsService.build(): Promise<Map<string, GraphQLData<EquationConditionEntity>[]>> [projects/meanderaw/meanderaw-api/src/modules/equations/equations.service.ts:50]
       ↳ Every equation as the copies hold it now.
      └─> EquationTextService.write(…): Map<string, { parts: { attribute: null | string; text: string; }[]; }[]> [projects/meanderaw/meanderaw-api/src/modules/equations/modules/equation-text/equation-text.service.ts:144]
         ↳ Every equation by the slug it defines, from all their nodes, operands in order.
        └─> EquationTextService.flatMap(…)(…): [] | [readonly [string, { parts: { attribute: null | string; text: string; }[]; }[]]] [projects/meanderaw/meanderaw-api/src/modules/equations/modules/equation-text/equation-text.service.ts:155]
          └─> EquationTextService.conditions(…): { parts: { attribute: null | string; text: string; }[]; }[] (cycle) [projects/meanderaw/meanderaw-api/src/modules/equations/modules/equation-text/equation-text.service.ts:38]
             ↳ What must all hold, each once: an equation may share a base with another.
            └─> EquationTextService.flatMap(…)(…): { parts: { attribute: null | string; text: string; }[]; }[] (cycle) [projects/meanderaw/meanderaw-api/src/modules/equations/modules/equation-text/equation-text.service.ts:44]
              └─> EquationTextService.join(…): WrittenNode (cycle) [projects/meanderaw/meanderaw-api/src/modules/equations/modules/equation-text/equation-text.service.ts:64]
                 ↳ The operands with the symbol between them, in parentheses where needed.
                └─> EquationTextService.flatMap(…)(…): { attribute: null | string; text: string; }[] (cycle) [projects/meanderaw/meanderaw-api/src/modules/equations/modules/equation-text/equation-text.service.ts:70]
                  └─> EquationTextService.writeNode(row: EquationRow, operands: EquationOperands): WrittenNode (cycle) [projects/meanderaw/meanderaw-api/src/modules/equations/modules/equation-text/equation-text.service.ts:99]
                     ↳ A node as text; flags that add up to one or more read as "or".
                    └─> EquationTextService.every(…)(flag: EquationRow): boolean [projects/meanderaw/meanderaw-api/src/modules/equations/modules/equation-text/equation-text.service.ts:134]
                      └─> EquationTextService.isFlag(row: EquationRow): boolean [projects/meanderaw/meanderaw-api/src/modules/equations/modules/equation-text/equation-text.service.ts:57]
                         ↳ Whether a node answers yes or no.
```

<details>
<summary>7 more call stacks</summary>

**4. `AttributesService.constructor`** — depth ≥ 10 · orphan-root

```text
🚀 AttributesService.constructor(…): AttributesService [projects/meanderaw/meanderaw-api/src/modules/attributes/attributes.service.ts:43]
  └─> AttributesService.keep(…)(…): Promise<{ attributes: { name: string; note: string; operators: ConditionOperator[]; slug: string; count?: null | number | undefined | undefined; defaultFilter?: { operator: ConditionOperator; values: string[]; } | null | undefined; ... 19 more ...; valueType?: AttributeValueType | ... 1 more ... | undefined; }[]; li... [projects/meanderaw/meanderaw-api/src/modules/attributes/attributes.service.ts:48]
    └─> AttributesService.build(): Promise<GraphQLData<Attributes>> [projects/meanderaw/meanderaw-api/src/modules/attributes/attributes.service.ts:102]
       ↳ Every attribute as the copies hold it now.
      └─> AnalyticalIngestService.query(…): Promise<Row[]> [projects/common/persistence/src/modules/postgresql/modules/analytical-ingest/analytical-ingest.service.ts:326]
         ↳ Runs one statement on `<schema>_analytical`, capped and sorted, once a place all APIs share is free.
        └─> AnalyticalIngestService.transaction(…)(place: EntityManager): Promise<Row[]> [projects/common/persistence/src/modules/postgresql/modules/analytical-ingest/analytical-ingest.service.ts:333]
          └─> AnalyticalIngestService.queryInTransaction(…): Promise<Row[]> [projects/common/persistence/src/modules/postgresql/modules/analytical-ingest/analytical-ingest.service.ts:114]
             ↳ Runs the statement in a transaction, repairing the session on failure.
            └─> AnalyticalIngestService.repairSession(runner: QueryRunner): Promise<void> [projects/common/persistence/src/modules/postgresql/modules/analytical-ingest/analytical-ingest.service.ts:165]
               ↳ Rolls back, then recycles DuckDB; a session either fails on is destroyed.
              └─> AnalyticalIngestService.attempt(…)(): Promise<void> [projects/common/persistence/src/modules/postgresql/modules/analytical-ingest/analytical-ingest.service.ts:178]
                └─> AnalyticalIngestService.recycleWithinDeadline(runner: QueryRunner): Promise<void> [projects/common/persistence/src/modules/postgresql/modules/analytical-ingest/analytical-ingest.service.ts:149]
                   ↳ Recycles the session's DuckDB, failing when that hangs: ending the connection is then what frees the query's place.
                  └─> AnalyticalIngestService.anonymous(_: (value: PromiseLike<never>) => void, reject: (reason?: any) => void): void [projects/common/persistence/src/modules/postgresql/modules/analytical-ingest/analytical-ingest.service.ts:154]
```

**5. `MeandersResolver.svg`** — depth ≥ 7 · decorated-method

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

**6. `MeandersMapService.read`** — depth 4 · orphan-root

```text
🚀 MeandersMapService.read(slug: string): QuerySqlStorage | undefined [projects/meanderaw/meanderaw-api/src/modules/meanders-query/modules/meanders-map/meanders-map.service.ts:84]
  └─> MeandersMapService.storageOf(slug: string, catalog: AttributeCatalog): QuerySqlStorage | undefined [projects/meanderaw/meanderaw-api/src/modules/meanders-query/modules/meanders-map/meanders-map.service.ts:63]
     ↳ How an attribute is stored, undefined for one there is not.
    └─> MeandersMapService.categoryOf(id: string, { bySlug }: AttributeCatalog): QuerySqlStorage [projects/meanderaw/meanderaw-api/src/modules/meanders-query/modules/meanders-map/meanders-map.service.ts:27]
       ↳ A category, by the links to its values.
      └─> MeandersMapService.filter(…)({ parentId }: NamedAttribute): boolean [projects/meanderaw/meanderaw-api/src/modules/meanders-query/modules/meanders-map/meanders-map.service.ts:32]
```

**7. `MeandersQueryService.anonymous`** — depth 3 · orphan-root

```text
🚀 MeandersQueryService.anonymous(…): (MeanderAttributeEntity & { slug: string; values: string[]; })[] [projects/meanderaw/meanderaw-api/src/modules/meanders-query/meanders-query.service.ts:231]
  └─> MeandersQueryService.map(…)(…): MeanderAttributeEntity & { slug: string; values: string[]; } [projects/meanderaw/meanderaw-api/src/modules/meanders-query/meanders-query.service.ts:232]
    └─> MeandersQueryService.filter(…)(row: SelectionRow): boolean [projects/meanderaw/meanderaw-api/src/modules/meanders-query/meanders-query.service.ts:234]
```

**8. `bootstrap`** — depth 3 · orphan-root

```text
🚀 bootstrap(): Promise<void> [projects/meanderaw/meanderaw-api/src/meanderaw-api.ts:11]
   ↳ Bootstraps the NestJS GraphQL API application.
  └─> bootstrapApi(options: ApiBootstrapOptions): Promise<void> [projects/common/interface/src/modules/api-bootstrap/api-bootstrap.utilities.ts:18]
     ↳ Serves a GraphQL API with its CORS options and health probes, which report ready once it listens and close it on…
    └─> ApiBootstrapService.getCorsOptions(origins: string[], options?: Pick<CorsOptions, "maxAge">): CorsOptions [projects/common/interface/src/modules/api-bootstrap/api-bootstrap.service.ts:26]
       ↳ CORS options for the allowed origins: `*` allows all, an empty list none. `maxAge` is a preflight's lifetime in seconds.
```

**9. `EquationsResolver.equation`** — depth ≥ 2 · decorated-method

```text
🚀 EquationsResolver.equation(attribute: string): Promise<GraphQLData<EquationConditionEntity>[] | null> [projects/meanderaw/meanderaw-api/src/modules/equations/equations.resolver.ts:23]
   ↳ What defines the attribute of a slug.
  └─> EquationsService.findBySlug(slug: string): Promise<GraphQLData<EquationConditionEntity>[] | null> [projects/meanderaw/meanderaw-api/src/modules/equations/equations.service.ts:67]
     ↳ What defines an attribute, or null for one that is measured or unknown.
```

**10. `OperationDefinition`** — depth 2 · orphan-root

```text
🚀 OperationDefinition(operation: OperationDefinitionNode): void [projects/meanderaw/meanderaw-api/src/meanderaw-api.constants.ts:85]
  └─> collectRootFields(…): void [projects/meanderaw/meanderaw-api/src/meanderaw-api.constants.ts:19]
     ↳ Adds the response name of each root field; one name runs once.
```

</details>

### Breadth

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `MeandersQueryService.pagesOf` | 8 | `MeandersQueryService.compile`, `MeandersQueryService.read`, `MeandersQueryService.map(…)`, `QueryPathsService.rowsOf`, `MeandersQueryService.flatMap(…)`, `MeandersQueryService.meandersOf`, `MeandersQueryService.selectionsOf`, `MeandersQueryService.map(…)` | `projects/meanderaw/meanderaw-api/src/modules/meanders-query/meanders-query.service.ts:132` |
| `MeandersQueryService.compile` | 8 | `MeandersQueryService.catalogOf`, `MeandersQueryService.map(…)`, `QueryPathsService.firstOf`, `MeandersCheckService.check`, `MeandersQueryService.selectedOf`, `MeandersQueryService.sortingOf`, `MeandersQueryService.statementOf`, `MeandersQueryService.map(…)` | `projects/meanderaw/meanderaw-api/src/modules/meanders-query/meanders-query.service.ts:375` |
| `QueryLookupService.readAttributes` | 6 | `QueryLookupService.filter(…)`, `QueryLookupService.map(…)`, `AnalyticalIngestService.query`, `QueryLookupService.flatMap(…)`, `QueryLookupService.map(…)`, `QueryLookupService.filter(…)` | `projects/meanderaw/meanderaw-api/src/modules/meanders-query/modules/query-lookup/query-lookup.service.ts:206` |

<details>
<summary>77 more callables</summary>

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `MeandersQueryService.catalogOf` | 6 | `QueryPathsService.firstOf`, `MeandersQueryService.validated`, `MeandersQueryService.flatMap(…)`, `QueryLookupService.readAttributes`, `MeandersQueryService.namedBy`, `MeandersHeadingsService.slugsOf` | `projects/meanderaw/meanderaw-api/src/modules/meanders-query/meanders-query.service.ts:83` |
| `QueryLookupService.expandedFacets` | 4 | `QueryLookupService.every(…)`, `QueryLookupService.map(…)`, `QueryLookupService.flatMap(…)`, `QueryRootsService.expandRoots` | `projects/meanderaw/meanderaw-api/src/modules/meanders-query/modules/query-lookup/query-lookup.service.ts:50` |
| `MeandersCheckService.checkCondition` | 4 | `QueryLookupService.attributeOf`, `QueryLookupService.badInput`, `MeandersCheckService.checkNumbers`, `MeandersCheckService.checkValues` | `projects/meanderaw/meanderaw-api/src/modules/meanders-query/modules/meanders-check/meanders-check.service.ts:36` |
| `EquationTextService.conditions` | 3 | `EquationTextService.flatMap(…)`, `EquationTextService.writeNode`, `EquationTextService.map(…)` | `projects/meanderaw/meanderaw-api/src/modules/equations/modules/equation-text/equation-text.service.ts:38` |
| `EquationTextService.writeNode` | 3 | `EquationTextService.parenthesize`, `EquationTextService.every(…)`, `EquationTextService.join` | `projects/meanderaw/meanderaw-api/src/modules/equations/modules/equation-text/equation-text.service.ts:99` |
| `QueryLookupService.expandedFilter` | 3 | `QueryLookupService.map(…)`, `QueryLookupService.map(…)`, `QueryRootsService.expandRootFilters` | `projects/meanderaw/meanderaw-api/src/modules/meanders-query/modules/query-lookup/query-lookup.service.ts:101` |
| `QueryLookupService.expandedQuery` | 3 | `QueryLookupService.expandedFacets`, `QueryLookupService.filter(…)`, `QueryLookupService.flatMap(…)` | `projects/meanderaw/meanderaw-api/src/modules/meanders-query/modules/query-lookup/query-lookup.service.ts:136` |
| `MeandersCheckService.check` | 3 | `MeandersCheckService.checkNode`, `MeandersCheckService.isKept`, `QueryLookupService.badInput` | `projects/meanderaw/meanderaw-api/src/modules/meanders-query/modules/meanders-check/meanders-check.service.ts:167` |
| `MeandersHeadingsService.openedOf` | 3 | `QueryLookupService.badInput`, `QueryLookupService.headingNumber`, `QueryLookupService.attributeOf` | `projects/meanderaw/meanderaw-api/src/modules/meanders-query/modules/meanders-headings/meanders-headings.service.ts:79` |
| `MeandersHeadingsService.map(…)` | 3 | `QueryLookupService.notFound`, `QueryLookupService.badInput`, `MeandersHeadingsService.openedOf` | `projects/meanderaw/meanderaw-api/src/modules/meanders-query/modules/meanders-headings/meanders-headings.service.ts:145` |
| `MeandersQueryService.meandersOf` | 3 | `MeandersQueryService.map(…)`, `MeandersQueryService.read`, `MeandersQueryService.map(…)` | `projects/meanderaw/meanderaw-api/src/modules/meanders-query/meanders-query.service.ts:100` |
| `MeandersQueryService.map(…)` | 3 | `MeandersQueryService.filter(…)`, `MeandersQueryService.map(…)`, `MeandersQueryService.map(…)` | `projects/meanderaw/meanderaw-api/src/modules/meanders-query/meanders-query.service.ts:232` |
| `MeandersQueryService.selectionStatement` | 3 | `QueryLookupService.namesSql`, `MeandersQueryService.bind`, `MeandersQueryService.map(…)` | `projects/meanderaw/meanderaw-api/src/modules/meanders-query/meanders-query.service.ts:248` |
| `MeandersQueryService.statementOf` | 3 | `MeandersMapService.mapOf`, `QuerySqlGroupingService.compileFacet`, `QuerySqlPaginationService.compilePage` | `projects/meanderaw/meanderaw-api/src/modules/meanders-query/meanders-query.service.ts:291` |
| `MeandersQueryService.writtenOut` | 3 | `MeandersQueryService.validated`, `QueryLookupService.expandedQuery`, `QueryLookupService.expandedFilter` | `projects/meanderaw/meanderaw-api/src/modules/meanders-query/meanders-query.service.ts:356` |
| `AttributesService.constructor` | 2 | `AttributesService.keep(…)`, `AnalyticalAnswersService.keep` | `projects/meanderaw/meanderaw-api/src/modules/attributes/attributes.service.ts:43` |
| `AttributesService.attribute` | 2 | `AttributesService.defaultFilter`, `AttributesService.operators` | `projects/meanderaw/meanderaw-api/src/modules/attributes/attributes.service.ts:63` |
| `AttributesService.build` | 2 | `AnalyticalIngestService.query`, `AttributesService.map(…)` | `projects/meanderaw/meanderaw-api/src/modules/attributes/attributes.service.ts:102` |
| `EquationTextService.flatMap(…)` | 2 | `EquationTextService.writeNode`, `EquationTextService.parenthesize` | `projects/meanderaw/meanderaw-api/src/modules/equations/modules/equation-text/equation-text.service.ts:70` |
| `EquationsService.constructor` | 2 | `EquationsService.keep(…)`, `AnalyticalAnswersService.keep` | `projects/meanderaw/meanderaw-api/src/modules/equations/equations.service.ts:27` |
| `EquationsService.build` | 2 | `AnalyticalIngestService.query`, `EquationTextService.write` | `projects/meanderaw/meanderaw-api/src/modules/equations/equations.service.ts:50` |
| `MeandersService.draw` | 2 | `CodeService.parse`, `DrawingService.render` | `projects/meanderaw/meanderaw-api/src/modules/meanders/meanders.service.ts:36` |
| `QueryLookupService.flatMap(…)` | 2 | `QueryLookupService.map(…)`, `QueryLookupService.expandedFacets` | `projects/meanderaw/meanderaw-api/src/modules/meanders-query/modules/query-lookup/query-lookup.service.ts:153` |
| `MeandersCheckService.checkNode` | 2 | `MeandersCheckService.checkCondition`, `QueryLookupService.badInput` | `projects/meanderaw/meanderaw-api/src/modules/meanders-query/modules/meanders-check/meanders-check.service.ts:62` |
| `MeandersCheckService.checkValues` | 2 | `QueryLookupService.badInput`, `QueryLookupService.attributeOf` | `projects/meanderaw/meanderaw-api/src/modules/meanders-query/modules/meanders-check/meanders-check.service.ts:88` |
| `MeandersCheckService.isKept` | 2 | `MeandersCheckService.every(…)`, `MeandersCheckService.some(…)` | `projects/meanderaw/meanderaw-api/src/modules/meanders-query/modules/meanders-check/meanders-check.service.ts:144` |
| `MeandersCheckService.slugsOf` | 2 | `MeandersCheckService.flatMap(…)`, `MeandersCheckService.conditionsOf` | `projects/meanderaw/meanderaw-api/src/modules/meanders-query/modules/meanders-check/meanders-check.service.ts:183` |
| `MeandersHeadingsService.map(…)` | 2 | `QueryLookupService.attributeOf`, `QueryLookupService.badInput` | `projects/meanderaw/meanderaw-api/src/modules/meanders-query/modules/meanders-headings/meanders-headings.service.ts:43` |
| `MeandersHeadingsService.plan` | 2 | `MeandersHeadingsService.fieldsOf`, `MeandersHeadingsService.map(…)` | `projects/meanderaw/meanderaw-api/src/modules/meanders-query/modules/meanders-headings/meanders-headings.service.ts:139` |
| `MeandersHeadingsService.slugsOf` | 2 | `MeandersHeadingsService.filter(…)`, `MeandersHeadingsService.flatMap(…)` | `projects/meanderaw/meanderaw-api/src/modules/meanders-query/modules/meanders-headings/meanders-headings.service.ts:165` |
| `MeandersMapService.categoryOf` | 2 | `MeandersMapService.filter(…)`, `MeandersMapService.map(…)` | `projects/meanderaw/meanderaw-api/src/modules/meanders-query/modules/meanders-map/meanders-map.service.ts:27` |
| `MeandersMapService.storageOf` | 2 | `MeandersMapService.numberOf`, `MeandersMapService.categoryOf` | `projects/meanderaw/meanderaw-api/src/modules/meanders-query/modules/meanders-map/meanders-map.service.ts:63` |
| `MeandersQueryService.namedBy` | 2 | `MeandersCheckService.slugsOf`, `MeandersQueryService.map(…)` | `projects/meanderaw/meanderaw-api/src/modules/meanders-query/meanders-query.service.ts:117` |
| `MeandersQueryService.map(…)` | 2 | `MeandersQueryService.map(…)`, `MeandersQueryService.flatMap(…)` | `projects/meanderaw/meanderaw-api/src/modules/meanders-query/meanders-query.service.ts:161` |
| `MeandersQueryService.map(…)` | 2 | `QueryLookupService.attributeOf`, `QueryLookupService.badInput` | `projects/meanderaw/meanderaw-api/src/modules/meanders-query/meanders-query.service.ts:201` |
| `MeandersQueryService.selectionsOf` | 2 | `MeandersQueryService.read`, `MeandersQueryService.selectionStatement` | `projects/meanderaw/meanderaw-api/src/modules/meanders-query/meanders-query.service.ts:215` |
| `MeandersQueryService.sortingOf` | 2 | `QueryLookupService.badInput`, `MeandersQueryService.map(…)` | `projects/meanderaw/meanderaw-api/src/modules/meanders-query/meanders-query.service.ts:270` |
| `MeandersQueryService.map(…)` | 2 | `QueryLookupService.attributeOf`, `QueryLookupService.badInput` | `projects/meanderaw/meanderaw-api/src/modules/meanders-query/meanders-query.service.ts:280` |
| `MeandersQueryService.validated` | 2 | `QueryLookupService.badInput`, `MeandersQueryService.map(…)` | `projects/meanderaw/meanderaw-api/src/modules/meanders-query/meanders-query.service.ts:334` |
| `MeandersQueryService.map(…)` | 2 | `MeandersQueryService.writtenOut`, `MeandersHeadingsService.plan` | `projects/meanderaw/meanderaw-api/src/modules/meanders-query/meanders-query.service.ts:383` |
| `MeandersQueryService.meanders` | 2 | `QueryPathsService.firstOf`, `MeandersQueryService.pagesOf` | `projects/meanderaw/meanderaw-api/src/modules/meanders-query/meanders-query.service.ts:416` |
| `MeandersQueryService.meandersByPath` | 2 | `MeandersQueryService.pagesOf`, `QueryPathsService.queriesOf` | `projects/meanderaw/meanderaw-api/src/modules/meanders-query/meanders-query.service.ts:426` |
| `OperationDefinition` | 1 | `collectRootFields` | `projects/meanderaw/meanderaw-api/src/meanderaw-api.constants.ts:85` |
| `AttributesService.keep(…)` | 1 | `AttributesService.build` | `projects/meanderaw/meanderaw-api/src/modules/attributes/attributes.service.ts:48` |
| `AttributesService.map(…)` | 1 | `AttributesService.attribute` | `projects/meanderaw/meanderaw-api/src/modules/attributes/attributes.service.ts:124` |
| `AttributesService.defaultFilter` | 1 | `AttributesService.find(…)` | `projects/meanderaw/meanderaw-api/src/modules/attributes/attributes.service.ts:142` |
| `EquationTextService.flatMap(…)` | 1 | `EquationTextService.conditions` | `projects/meanderaw/meanderaw-api/src/modules/equations/modules/equation-text/equation-text.service.ts:44` |
| `EquationTextService.join` | 1 | `EquationTextService.flatMap(…)` | `projects/meanderaw/meanderaw-api/src/modules/equations/modules/equation-text/equation-text.service.ts:64` |
| `EquationTextService.every(…)` | 1 | `EquationTextService.isFlag` | `projects/meanderaw/meanderaw-api/src/modules/equations/modules/equation-text/equation-text.service.ts:134` |
| `EquationTextService.write` | 1 | `EquationTextService.flatMap(…)` | `projects/meanderaw/meanderaw-api/src/modules/equations/modules/equation-text/equation-text.service.ts:144` |
| `EquationTextService.flatMap(…)` | 1 | `EquationTextService.conditions` | `projects/meanderaw/meanderaw-api/src/modules/equations/modules/equation-text/equation-text.service.ts:155` |
| `EquationsService.keep(…)` | 1 | `EquationsService.build` | `projects/meanderaw/meanderaw-api/src/modules/equations/equations.service.ts:33` |
| `EquationsResolver.equation` | 1 | `EquationsService.findBySlug` | `projects/meanderaw/meanderaw-api/src/modules/equations/equations.resolver.ts:23` |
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
| `MeandersQueryService.map(…)` | 1 | `MeandersHeadingsService.pageOf` | `projects/meanderaw/meanderaw-api/src/modules/meanders-query/meanders-query.service.ts:143` |
| `MeandersQueryService.read` | 1 | `AnalyticalIngestService.query` | `projects/meanderaw/meanderaw-api/src/modules/meanders-query/meanders-query.service.ts:184` |
| `MeandersQueryService.selectedOf` | 1 | `MeandersQueryService.map(…)` | `projects/meanderaw/meanderaw-api/src/modules/meanders-query/meanders-query.service.ts:197` |
| `MeandersQueryService.anonymous` | 1 | `MeandersQueryService.map(…)` | `projects/meanderaw/meanderaw-api/src/modules/meanders-query/meanders-query.service.ts:231` |
| `MeandersQueryService.map(…)` | 1 | `MeandersQueryService.bind` | `projects/meanderaw/meanderaw-api/src/modules/meanders-query/meanders-query.service.ts:260` |
| `MeandersQueryResolver.meanders` | 1 | `MeandersQueryService.meanders` | `projects/meanderaw/meanderaw-api/src/modules/meanders-query/meanders-query.resolver.ts:24` |
| `MeandersQueryResolver.meandersByPath` | 1 | `MeandersQueryService.meandersByPath` | `projects/meanderaw/meanderaw-api/src/modules/meanders-query/meanders-query.resolver.ts:37` |
| `bootstrap` | 1 | `bootstrapApi` | `projects/meanderaw/meanderaw-api/src/meanderaw-api.ts:11` |

</details>
<!-- callidescope:end -->
