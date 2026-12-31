<!-- callidescope:start -->

## 🔬 Callidescope

Call stacks traced through `projects/enumerrans/enumerrans-api`, deepest first. Each frame shows what it takes, what it returns, and what its documentation says.

| Measure | Value |
| --- | --- |
| Callables | 272 |
| Files | 44 |
| Calls traced | 272 |
| Call stacks | 20 |
| Deepest stack | 17 |
| Stacks through recursion | 1 |
| Unfollowable calls | 3 |

### Limits

What this project is judged against, as declared in its own `callidescope.config.ts`.

| Limit | Value |
| --- | --- |
| `maximumCallableDepth` | 17 |
| `maximumCallableBreadth` | 8 |

### Call stacks (depth)

**1. `NumbersResolver.numbers`** — depth ≥ 17 · decorated-method

```text
🚀 NumbersResolver.numbers(…): Promise<{ groups?: { headings: { count: number; filter: string; metrics: { slug: string; value?: null | number; }[]; name: string; note?: null | string; }[]; pageInfo: { page: number; size: number; total: number; }; } | null; numbers?: { ...; }[] | null; pageInfo: { ...; }; }> [projects/enumerrans/enumerrans-api/src/modules/numbers/numbers.resolver.ts:25]
   ↳ One page of the numbers the opened heading holds.
  └─> NumbersService.pages(…): Promise<{ groups?: { headings: { count: number; filter: string; metrics: { slug: string; value?: null | number; }[]; name: string; note?: null | string; }[]; pageInfo: { page: number; size: number; total: number; }; } | null; numbers?: { ...; }[] | null; pageInfo: { ...; }; }[]> [projects/enumerrans/enumerrans-api/src/modules/numbers/numbers.service.ts:147]
     ↳ One statement's page for each of queries alike but for their paths: headings, then numbers.
    └─> NumbersService.guarded(…)(…): Promise<{ groups?: { headings: { count: number; filter: string; metrics: { slug: string; value?: null | number; }[]; name: string; note?: null | string; }[]; pageInfo: { page: number; size: number; total: number; }; } | null; numbers?: { ...; }[] | null; pageInfo: { ...; }; }[]> [projects/enumerrans/enumerrans-api/src/modules/numbers/numbers.service.ts:151]
      └─> NumbersService.numberPagesOf(…): Promise<{ groups?: { headings: { count: number; filter: string; metrics: { slug: string; value?: null | number; }[]; name: string; note?: null | string; }[]; pageInfo: { page: number; size: number; total: number; }; } | null; numbers?: { ...; }[] | null; pageInfo: { ...; }; }[]> [projects/enumerrans/enumerrans-api/src/modules/numbers/numbers.service.ts:53]
         ↳ A page of numbers for each path of a request.
        └─> NumbersQueryService.compileNumbers(…): Promise<NumbersStatement> [projects/enumerrans/enumerrans-api/src/modules/numbers-query/numbers-query.service.ts:103]
           ↳ A page of numbers a path: `path`, `total` and `id`.
          └─> QuerySqlPaginationService.compilePage(…): Promise<AnalyticalStatement> [projects/common/persistence/src/modules/query-sql/modules/query-sql-pagination/query-sql-pagination.service.ts:64]
             ↳ A page of the records kept under each `path`: `total`, `id` and `columns`.
            └─> QuerySqlSortingService.compileSorting(…): QuerySqlSortTerm[] [projects/common/persistence/src/modules/query-sql/modules/query-sql-sorting/query-sql-sorting.service.ts:87]
               ↳ Each sorting facet's term, then the map's ties.
              └─> QuerySqlSortingService.map(…)(…): { direction: "asc" | "desc"; field: string; term: string; } [projects/common/persistence/src/modules/query-sql/modules/query-sql-sorting/query-sql-sorting.service.ts:93]
                └─> QuerySqlSortingService.sortTerm(field: string, map: QuerySqlMap, binder: QuerySqlBinder): string [projects/common/persistence/src/modules/query-sql/modules/query-sql-sorting/query-sql-sorting.service.ts:57]
                   ↳ The term records are sorted by, null for a record with no value.
                  └─> QuerySqlSortingService.placeTerm(…): string [projects/common/persistence/src/modules/query-sql/modules/query-sql-sorting/query-sql-sorting.service.ts:31]
                     ↳ The place of the first value a record holds, in menu order.
                    └─> QuerySqlSortingService.map(…)(slug: string, place: number): string [projects/common/persistence/src/modules/query-sql/modules/query-sql-sorting/query-sql-sorting.service.ts:44]
                      └─> QuerySqlFilteringService.compileValueHeading(slug: string, context: ValuesContext): string [projects/common/persistence/src/modules/query-sql/modules/query-sql-filtering/query-sql-filtering.service.ts:439]
                         ↳ The condition `IS slug` puts on flags or links, built in place for a facet.
                        └─> QuerySqlFilteringService.valuesSql(…): string [projects/common/persistence/src/modules/query-sql/modules/query-sql-filtering/query-sql-filtering.service.ts:295]
                           ↳ Flags or links compared, one function deep to spare the call stack.
                          └─> QuerySqlFilteringService.map(…)({ isNegated, slugs }: ValuesPart): string [projects/common/persistence/src/modules/query-sql/modules/query-sql-filtering/query-sql-filtering.service.ts:300]
                            └─> QuerySqlBinder.holds(table: QuerySqlLinkTable, ids: readonly string[]): string [projects/common/persistence/src/modules/query-sql/query-sql.entities.ts:149]
                               ↳ Whether a record holds any of the ids in a link table, null for one holding nothing read; read by `joins`.
                              └─> QuerySqlLinks.holds(ids: readonly string[]): string [projects/common/persistence/src/modules/query-sql/query-sql.entities.ts:61]
                                 ↳ Whether a record holds any of the ids, null for one with no links read.
                                └─> QuerySqlLinks.placeOf<Asked>(questions: Map<string, Asked>, asked: Asked, key: string): number [projects/common/persistence/src/modules/query-sql/query-sql.entities.ts:26]
                                   ↳ The place of a question among those asked, once each.
```

**2. `NumbersResolver.numbersByPath`** — depth ≥ 17 · decorated-method

```text
🚀 NumbersResolver.numbersByPath(…): Promise<{ groups?: { headings: { count: number; filter: string; metrics: { slug: string; value?: null | number; }[]; name: string; note?: null | string; }[]; pageInfo: { page: number; size: number; total: number; }; } | null; numbers?: { ...; }[] | null; pageInfo: { ...; }; }[]> [projects/enumerrans/enumerrans-api/src/modules/numbers/numbers.resolver.ts:42]
   ↳ The same page for each of several opened paths.
  └─> NumbersService.pages(…): Promise<{ groups?: { headings: { count: number; filter: string; metrics: { slug: string; value?: null | number; }[]; name: string; note?: null | string; }[]; pageInfo: { page: number; size: number; total: number; }; } | null; numbers?: { ...; }[] | null; pageInfo: { ...; }; }[]> [projects/enumerrans/enumerrans-api/src/modules/numbers/numbers.service.ts:147]
     ↳ One statement's page for each of queries alike but for their paths: headings, then numbers.
    └─> NumbersService.guarded(…)(…): Promise<{ groups?: { headings: { count: number; filter: string; metrics: { slug: string; value?: null | number; }[]; name: string; note?: null | string; }[]; pageInfo: { page: number; size: number; total: number; }; } | null; numbers?: { ...; }[] | null; pageInfo: { ...; }; }[]> [projects/enumerrans/enumerrans-api/src/modules/numbers/numbers.service.ts:151]
      └─> NumbersService.numberPagesOf(…): Promise<{ groups?: { headings: { count: number; filter: string; metrics: { slug: string; value?: null | number; }[]; name: string; note?: null | string; }[]; pageInfo: { page: number; size: number; total: number; }; } | null; numbers?: { ...; }[] | null; pageInfo: { ...; }; }[]> [projects/enumerrans/enumerrans-api/src/modules/numbers/numbers.service.ts:53]
         ↳ A page of numbers for each path of a request.
        └─> NumbersQueryService.compileNumbers(…): Promise<NumbersStatement> [projects/enumerrans/enumerrans-api/src/modules/numbers-query/numbers-query.service.ts:103]
           ↳ A page of numbers a path: `path`, `total` and `id`.
          └─> QuerySqlPaginationService.compilePage(…): Promise<AnalyticalStatement> [projects/common/persistence/src/modules/query-sql/modules/query-sql-pagination/query-sql-pagination.service.ts:64]
             ↳ A page of the records kept under each `path`: `total`, `id` and `columns`.
            └─> QuerySqlSortingService.compileSorting(…): QuerySqlSortTerm[] [projects/common/persistence/src/modules/query-sql/modules/query-sql-sorting/query-sql-sorting.service.ts:87]
               ↳ Each sorting facet's term, then the map's ties.
              └─> QuerySqlSortingService.map(…)(…): { direction: "asc" | "desc"; field: string; term: string; } [projects/common/persistence/src/modules/query-sql/modules/query-sql-sorting/query-sql-sorting.service.ts:93]
                └─> QuerySqlSortingService.sortTerm(field: string, map: QuerySqlMap, binder: QuerySqlBinder): string [projects/common/persistence/src/modules/query-sql/modules/query-sql-sorting/query-sql-sorting.service.ts:57]
                   ↳ The term records are sorted by, null for a record with no value.
                  └─> QuerySqlSortingService.placeTerm(…): string [projects/common/persistence/src/modules/query-sql/modules/query-sql-sorting/query-sql-sorting.service.ts:31]
                     ↳ The place of the first value a record holds, in menu order.
                    └─> QuerySqlSortingService.map(…)(slug: string, place: number): string [projects/common/persistence/src/modules/query-sql/modules/query-sql-sorting/query-sql-sorting.service.ts:44]
                      └─> QuerySqlFilteringService.compileValueHeading(slug: string, context: ValuesContext): string [projects/common/persistence/src/modules/query-sql/modules/query-sql-filtering/query-sql-filtering.service.ts:439]
                         ↳ The condition `IS slug` puts on flags or links, built in place for a facet.
                        └─> QuerySqlFilteringService.valuesSql(…): string [projects/common/persistence/src/modules/query-sql/modules/query-sql-filtering/query-sql-filtering.service.ts:295]
                           ↳ Flags or links compared, one function deep to spare the call stack.
                          └─> QuerySqlFilteringService.map(…)({ isNegated, slugs }: ValuesPart): string [projects/common/persistence/src/modules/query-sql/modules/query-sql-filtering/query-sql-filtering.service.ts:300]
                            └─> QuerySqlBinder.holds(table: QuerySqlLinkTable, ids: readonly string[]): string [projects/common/persistence/src/modules/query-sql/query-sql.entities.ts:149]
                               ↳ Whether a record holds any of the ids in a link table, null for one holding nothing read; read by `joins`.
                              └─> QuerySqlLinks.holds(ids: readonly string[]): string [projects/common/persistence/src/modules/query-sql/query-sql.entities.ts:61]
                                 ↳ Whether a record holds any of the ids, null for one with no links read.
                                └─> QuerySqlLinks.placeOf<Asked>(questions: Map<string, Asked>, asked: Asked, key: string): number [projects/common/persistence/src/modules/query-sql/query-sql.entities.ts:26]
                                   ↳ The place of a question among those asked, once each.
```

**3. `NumbersMapService.filter`** — depth 10 · orphan-root

```text
🚀 NumbersMapService.filter(…): Promise<string> [projects/enumerrans/enumerrans-api/src/modules/numbers-query/modules/numbers-map/numbers-map.service.ts:253]
  └─> NumbersMapService.numberSql(…): string [projects/enumerrans/enumerrans-api/src/modules/numbers-query/modules/numbers-map/numbers-map.service.ts:112]
     ↳ A number attribute's comparison, each through one exact range.
    └─> NumbersMapService.equal(): string [projects/enumerrans/enumerrans-api/src/modules/numbers-query/modules/numbers-map/numbers-map.service.ts:128]
      └─> NumbersMapService.map(…)(value: string): string [projects/enumerrans/enumerrans-api/src/modules/numbers-query/modules/numbers-map/numbers-map.service.ts:129]
        └─> NumbersMapService.within(…): string [projects/enumerrans/enumerrans-api/src/modules/numbers-query/modules/numbers-map/numbers-map.service.ts:117]
          └─> FractionService.rangeSql(…): string [projects/enumerrans/enumerrans-api/src/modules/numbers-query/modules/numbers-map/modules/fraction/fraction.service.ts:122]
             ↳ A column within exact bounds, null for no value: coalesce it.
            └─> FractionService.compareSql(…): string [projects/enumerrans/enumerrans-api/src/modules/numbers-query/modules/numbers-map/modules/fraction/fraction.service.ts:79]
               ↳ Whether a column is at least, or at most, a decimal bound.
              └─> FractionService.largestFractionAtMost(text: string, bounds: { limit: number; maximumDenominator: number; }): Fraction [projects/enumerrans/enumerrans-api/src/modules/numbers-query/modules/numbers-map/modules/fraction/fraction.service.ts:107]
                 ↳ The largest fraction at most the decimal `text`: the mirror of `smallestFractionAtLeast`, over its negation.
                └─> FractionService.smallestFractionAtLeast(…): Fraction [projects/enumerrans/enumerrans-api/src/modules/numbers-query/modules/numbers-map/modules/fraction/fraction.service.ts:160]
                   ↳ The smallest fraction at least the decimal `text`, so a stored fraction is at least `text` exactly when it is at least…
                  └─> FractionService.ceilingFraction(top: bigint, bottom: bigint, maximum: bigint): Fraction [projects/enumerrans/enumerrans-api/src/modules/numbers-query/modules/numbers-map/modules/fraction/fraction.service.ts:31]
                     ↳ The smallest fraction at least `top / bottom` whose denominator is at most `maximum`, by continued fractions: the last…
```

<details>
<summary>17 more call stacks</summary>

**4. `AttributesService.constructor`** — depth ≥ 10 · orphan-root

```text
🚀 AttributesService.constructor(…): AttributesService [projects/enumerrans/enumerrans-api/src/modules/attributes/attributes.service.ts:54]
  └─> AttributesService.keep(…)(): Promise<ReadonlyMap<string, EnumerransBucketEntity[]>> [projects/enumerrans/enumerrans-api/src/modules/attributes/attributes.service.ts:61]
    └─> AttributesService.bucketValues(): Promise<ReadonlyMap<string, EnumerransBucketEntity[]>> [projects/enumerrans/enumerrans-api/src/modules/attributes/attributes.service.ts:95]
       ↳ Each bucket set's values, from one statement over every set.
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

**5. `NumberResolver.number`** — depth ≥ 8 · decorated-method

```text
🚀 NumberResolver.number(value: number): Promise<GraphQLData<NumberPageEntity>> [projects/enumerrans/enumerrans-api/src/modules/number/number.resolver.ts:20]
   ↳ Everything one number's page shows.
  └─> NumberService.number(value: number): Promise<GraphQLData<NumberPageEntity>> [projects/enumerrans/enumerrans-api/src/modules/number/number.service.ts:73]
     ↳ The page of one number.
    └─> NumberService.guarded(…)(…): Promise<{ fields: { slug: string; value?: null | number; }[]; tags: string[]; value: number; divisors: number[]; partners: number[]; sequences: { ending: string; kind: string; terms: number[]; }[]; }> [projects/enumerrans/enumerrans-api/src/modules/number/number.service.ts:74]
      └─> NumbersService.rowsOf(…): Promise<{ fields: { slug: string; value?: null | number; }[]; tags: string[]; value: number; }[]> [projects/enumerrans/enumerrans-api/src/modules/numbers/numbers.service.ts:178]
         ↳ The stored numbers among `values`, in order, with the named fields and tags, or all.
        └─> NumbersService.tagsOf(slugs: readonly string[] | undefined): TagSelection [projects/enumerrans/enumerrans-api/src/modules/numbers/numbers.service.ts:244]
           ↳ The named tags a number may carry, or all, and each named branch's children.
          └─> NumbersService.flatMap(…)(this: undefined, { slug }: TagDefinition): string[] [projects/enumerrans/enumerrans-api/src/modules/numbers/numbers.service.ts:256]
            └─> childrenOf(branch: string): string[] [projects/enumerrans/enumerrans-core/src/modules/catalog/modules/tags/tags.constants.ts:45]
               ↳ The slugs of a tag's direct children, in rank order.
              └─> map(…)({ slug }: TagDefinition): CatalogTagSlug [projects/enumerrans/enumerrans-core/src/modules/catalog/modules/tags/tags.constants.ts:48]
```

**6. `NumbersMapService.filter`** — depth 8 · orphan-root

```text
🚀 NumbersMapService.filter({ values }: QuerySqlCondition, binder: QuerySqlBinder): Promise<string> [projects/enumerrans/enumerrans-api/src/modules/numbers-query/modules/numbers-map/numbers-map.service.ts:219]
  └─> NumbersMapService.bucketSql(…): string [projects/enumerrans/enumerrans-api/src/modules/numbers-query/modules/numbers-map/numbers-map.service.ts:59]
     ↳ Numbers in any of a bucket set's picked buckets, `other` being none.
    └─> NumbersMapService.map(…)(value: string): string [projects/enumerrans/enumerrans-api/src/modules/numbers-query/modules/numbers-map/numbers-map.service.ts:65]
      └─> FractionService.rangeSql(…): string [projects/enumerrans/enumerrans-api/src/modules/numbers-query/modules/numbers-map/modules/fraction/fraction.service.ts:122]
         ↳ A column within exact bounds, null for no value: coalesce it.
        └─> FractionService.compareSql(…): string [projects/enumerrans/enumerrans-api/src/modules/numbers-query/modules/numbers-map/modules/fraction/fraction.service.ts:79]
           ↳ Whether a column is at least, or at most, a decimal bound.
          └─> FractionService.largestFractionAtMost(text: string, bounds: { limit: number; maximumDenominator: number; }): Fraction [projects/enumerrans/enumerrans-api/src/modules/numbers-query/modules/numbers-map/modules/fraction/fraction.service.ts:107]
             ↳ The largest fraction at most the decimal `text`: the mirror of `smallestFractionAtLeast`, over its negation.
            └─> FractionService.smallestFractionAtLeast(…): Fraction [projects/enumerrans/enumerrans-api/src/modules/numbers-query/modules/numbers-map/modules/fraction/fraction.service.ts:160]
               ↳ The smallest fraction at least the decimal `text`, so a stored fraction is at least `text` exactly when it is at least…
              └─> FractionService.ceilingFraction(top: bigint, bottom: bigint, maximum: bigint): Fraction [projects/enumerrans/enumerrans-api/src/modules/numbers-query/modules/numbers-map/modules/fraction/fraction.service.ts:31]
                 ↳ The smallest fraction at least `top / bottom` whose denominator is at most `maximum`, by continued fractions: the last…
```

**7. `NumbersMapService.columnOf`** — depth 7 · orphan-root

```text
🚀 NumbersMapService.columnOf(value: string): string [projects/enumerrans/enumerrans-api/src/modules/numbers-query/modules/numbers-map/numbers-map.service.ts:333]
  └─> NumbersMapService.carriedTagsOf(slug: string): string[] (cycle) [projects/enumerrans/enumerrans-api/src/modules/numbers-query/modules/numbers-map/numbers-map.service.ts:236]
     ↳ The tags to read for numbers under `slug`: a branch no number carries holds only its children's, and a disabled one no…
    └─> NumbersMapService.flatMap(…)(this: undefined, child: string): string[] (cycle) [projects/enumerrans/enumerrans-api/src/modules/numbers-query/modules/numbers-map/numbers-map.service.ts:240]
      └─> NumbersMapService.enabledChildrenOf(branch: string): string[] [projects/enumerrans/enumerrans-api/src/modules/numbers-query/modules/numbers-map/numbers-map.service.ts:95]
         ↳ A branch's children that may hold numbers, in rank order.
        └─> NumbersMapService.filter(…)(child: string): boolean [projects/enumerrans/enumerrans-api/src/modules/numbers-query/modules/numbers-map/numbers-map.service.ts:96]
          └─> NumbersMapService.isEnabled(slug: string): boolean [projects/enumerrans/enumerrans-api/src/modules/numbers-query/modules/numbers-map/numbers-map.service.ts:266]
             ↳ Whether a tag may hold numbers.
            └─> NumbersMapService.some(…)(tag: TagDefinition): boolean [projects/enumerrans/enumerrans-api/src/modules/numbers-query/modules/numbers-map/numbers-map.service.ts:267]
```

**8. `NumbersMapService.read`** — depth 6 · orphan-root

```text
🚀 NumbersMapService.read(slug: string): QuerySqlStorage | undefined [projects/enumerrans/enumerrans-api/src/modules/numbers-query/modules/numbers-map/numbers-map.service.ts:275]
  └─> NumbersMapService.storageOf(slug: string, facet: string | undefined): QuerySqlStorage | undefined [projects/enumerrans/enumerrans-api/src/modules/numbers-query/modules/numbers-map/numbers-map.service.ts:149]
     ↳ An attribute's or a grouping step's storage. The `facet` grouped by reads the carried columns, which its headings share.
    └─> NumbersMapService.valuesStorage(slug: string, values: readonly string[], isGrouped: boolean): QuerySqlStorage [projects/enumerrans/enumerrans-api/src/modules/numbers-query/modules/numbers-map/numbers-map.service.ts:327]
       ↳ An attribute's values as flags.
      └─> NumbersMapService.filter(…)(value: string): boolean [projects/enumerrans/enumerrans-api/src/modules/numbers-query/modules/numbers-map/numbers-map.service.ts:344]
        └─> NumbersMapService.isEnabled(slug: string): boolean [projects/enumerrans/enumerrans-api/src/modules/numbers-query/modules/numbers-map/numbers-map.service.ts:266]
           ↳ Whether a tag may hold numbers.
          └─> NumbersMapService.some(…)(tag: TagDefinition): boolean [projects/enumerrans/enumerrans-api/src/modules/numbers-query/modules/numbers-map/numbers-map.service.ts:267]
```

**9. `NumbersMapService.headings`** — depth 5 · orphan-root

```text
🚀 NumbersMapService.headings(): string [projects/enumerrans/enumerrans-api/src/modules/numbers-query/modules/numbers-map/numbers-map.service.ts:226]
  └─> NumbersMapService.bucketRankSql(bucket: BucketDefinition): string [projects/enumerrans/enumerrans-api/src/modules/numbers-query/modules/numbers-map/numbers-map.service.ts:178]
     ↳ The start of a number `n`'s bucket, in tenths for a fraction.
    └─> NumbersMapService.columnOf(bucket: BucketDefinition): string [projects/enumerrans/enumerrans-api/src/modules/numbers-query/modules/numbers-map/numbers-map.service.ts:246]
       ↳ The number column a bucket set reads.
      └─> RequestsService.fieldOf(slug: string): FieldDefinition [projects/enumerrans/enumerrans-api/src/modules/requests/requests.service.ts:124]
         ↳ The field whose slug is `slug`.
        └─> RequestsService.find(…)(candidate: FieldDefinition): boolean [projects/enumerrans/enumerrans-api/src/modules/requests/requests.service.ts:125]
```

**10. `NumbersMapService.slug`** — depth 5 · orphan-root

```text
🚀 NumbersMapService.slug(rank: string): string [projects/enumerrans/enumerrans-api/src/modules/numbers-query/modules/numbers-map/numbers-map.service.ts:228]
  └─> NumbersMapService.bucketSlugSql(bucket: BucketDefinition, rank?: string): string [projects/enumerrans/enumerrans-api/src/modules/numbers-query/modules/numbers-map/numbers-map.service.ts:203]
     ↳ A rank's heading slug: its start as `bucketBoundsOf` accepts it, or `other`.
    └─> NumbersMapService.isFractional(bucket: BucketDefinition): boolean [projects/enumerrans/enumerrans-api/src/modules/numbers-query/modules/numbers-map/numbers-map.service.ts:100]
       ↳ Whether a bucket set's starts are tenths.
      └─> RequestsService.fieldOf(slug: string): FieldDefinition [projects/enumerrans/enumerrans-api/src/modules/requests/requests.service.ts:124]
         ↳ The field whose slug is `slug`.
        └─> RequestsService.find(…)(candidate: FieldDefinition): boolean [projects/enumerrans/enumerrans-api/src/modules/requests/requests.service.ts:125]
```

**11. `NumbersMapService.paging`** — depth 5 · orphan-root

```text
🚀 NumbersMapService.paging(request: QuerySqlPagingRequest): QuerySqlPaging [projects/enumerrans/enumerrans-api/src/modules/numbers-query/modules/numbers-map/numbers-map.service.ts:274]
  └─> NumbersPagingService.page(…): QuerySqlPaging [projects/enumerrans/enumerrans-api/src/modules/numbers-query/modules/numbers-paging/numbers-paging.service.ts:72]
     ↳ The CTEs that page `source` by its first key, ties by the number.
    └─> NumbersPagingService.bucketingOf(field: string): { bucket: string; tied: string; } [projects/enumerrans/enumerrans-api/src/modules/numbers-query/modules/numbers-paging/numbers-paging.service.ts:40]
       ↳ A field's bucket over the key `k`, and when a bucket is one key of many numbers, so split by number.
      └─> RequestsService.fieldOf(slug: string): FieldDefinition [projects/enumerrans/enumerrans-api/src/modules/requests/requests.service.ts:124]
         ↳ The field whose slug is `slug`.
        └─> RequestsService.find(…)(candidate: FieldDefinition): boolean [projects/enumerrans/enumerrans-api/src/modules/requests/requests.service.ts:125]
```

**12. `AttributesResolver.isDisabled`** — depth ≥ 4 · decorated-method

```text
🚀 AttributesResolver.isDisabled({ slug }: AttributeDefinition): Promise<boolean> [projects/enumerrans/enumerrans-api/src/modules/attributes/attributes.resolver.ts:58]
   ↳ Whether menus grey it out.
  └─> AttributesService.isDisabled(slug: string): Promise<boolean> [projects/enumerrans/enumerrans-api/src/modules/attributes/attributes.service.ts:208]
     ↳ Whether menus grey a value out: the constants say so, or it holds nothing.
    └─> NumbersMapService.isEnabled(slug: string): boolean [projects/enumerrans/enumerrans-api/src/modules/numbers-query/modules/numbers-map/numbers-map.service.ts:266]
       ↳ Whether a tag may hold numbers.
      └─> NumbersMapService.some(…)(tag: TagDefinition): boolean [projects/enumerrans/enumerrans-api/src/modules/numbers-query/modules/numbers-map/numbers-map.service.ts:267]
```

**13. `map(…)`** — depth 4 · orphan-root

```text
🚀 map(…)(attribute: AttributeDefinition): AttributeDefinition [projects/enumerrans/enumerrans-api/src/modules/attributes/attributes.constants.ts:57]
  └─> rowOf(…): AttributeDefinition [projects/enumerrans/enumerrans-api/src/modules/attributes/attributes.constants.ts:30]
     ↳ A row's facts beside its name, and what follows from them.
    └─> oeisOf(slug: string): string[] [projects/enumerrans/enumerrans-api/src/modules/attributes/attributes.constants.ts:25]
       ↳ What a slug cites: its tag's sequences, else its field's.
      └─> find(…)(entry: FieldDefinition | TagDefinition): boolean [projects/enumerrans/enumerrans-api/src/modules/attributes/attributes.constants.ts:26]
```

**14. `map(…)`** — depth 4 · orphan-root

```text
🚀 map(…)(root: RootDefinition): AttributeDefinition [projects/enumerrans/enumerrans-api/src/modules/attributes/attributes.constants.ts:108]
  └─> rowOf(…): AttributeDefinition [projects/enumerrans/enumerrans-api/src/modules/attributes/attributes.constants.ts:30]
     ↳ A row's facts beside its name, and what follows from them.
    └─> oeisOf(slug: string): string[] [projects/enumerrans/enumerrans-api/src/modules/attributes/attributes.constants.ts:25]
       ↳ What a slug cites: its tag's sequences, else its field's.
      └─> find(…)(entry: FieldDefinition | TagDefinition): boolean [projects/enumerrans/enumerrans-api/src/modules/attributes/attributes.constants.ts:26]
```

**15. `map(…)`** — depth 4 · orphan-root

```text
🚀 map(…)(tag: TagDefinition): AttributeDefinition [projects/enumerrans/enumerrans-api/src/modules/attributes/attributes.constants.ts:110]
  └─> rowOf(…): AttributeDefinition [projects/enumerrans/enumerrans-api/src/modules/attributes/attributes.constants.ts:30]
     ↳ A row's facts beside its name, and what follows from them.
    └─> oeisOf(slug: string): string[] [projects/enumerrans/enumerrans-api/src/modules/attributes/attributes.constants.ts:25]
       ↳ What a slug cites: its tag's sequences, else its field's.
      └─> find(…)(entry: FieldDefinition | TagDefinition): boolean [projects/enumerrans/enumerrans-api/src/modules/attributes/attributes.constants.ts:26]
```

**16. `AttributesResolver.attributes`** — depth 3 · decorated-method

```text
🚀 AttributesResolver.attributes(): AttributeDefinitions [projects/enumerrans/enumerrans-api/src/modules/attributes/attributes.resolver.ts:28]
   ↳ Everything a query can name.
  └─> AttributesService.findAll(): AttributeDefinitions [projects/enumerrans/enumerrans-api/src/modules/attributes/attributes.service.ts:173]
     ↳ Every attribute and limit, from the constants alone.
    └─> AttributesService.map(…)(…): { icon: string; name: string; note: string; rank: number; slug: MeasureSlug; unit: "count" | "none"; } [projects/enumerrans/enumerrans-api/src/modules/attributes/attributes.service.ts:182]
```

**17. `AttributesResolver.groupingSteps`** — depth ≥ 3 · decorated-method

```text
🚀 AttributesResolver.groupingSteps(…): Promise<{ name: string; slug: string; buckets: { name: string; slug: string; }[]; note: string; }[]> [projects/enumerrans/enumerrans-api/src/modules/attributes/attributes.resolver.ts:50]
   ↳ A number attribute's steps, their buckets read.
  └─> AttributesService.bucketed(…): Promise<{ name: string; slug: string; buckets: { name: string; slug: string; }[]; note: string; }[]> [projects/enumerrans/enumerrans-api/src/modules/attributes/attributes.service.ts:150]
     ↳ Each step with its bucket set's values that hold numbers.
    └─> AttributesService.map(…)(…): { name: string; slug: string; note: string; buckets: EnumerransBucketEntity[]; } [projects/enumerrans/enumerrans-api/src/modules/attributes/attributes.service.ts:157]
```

**18. `bootstrap`** — depth 3 · orphan-root

```text
🚀 bootstrap(): Promise<void> [projects/enumerrans/enumerrans-api/src/enumerrans-api.ts:11]
   ↳ Bootstraps the NestJS GraphQL API application.
  └─> bootstrapApi(options: ApiBootstrapOptions): Promise<void> [projects/common/interface/src/modules/api-bootstrap/api-bootstrap.utilities.ts:18]
     ↳ Serves a GraphQL API with its CORS options and health probes, which report ready once it listens and close it on…
    └─> ApiBootstrapService.getCorsOptions(origins: string[], options?: Pick<CorsOptions, "maxAge">): CorsOptions [projects/common/interface/src/modules/api-bootstrap/api-bootstrap.service.ts:26]
       ↳ CORS options for the allowed origins: `*` allows all, an empty list none. `maxAge` is a preflight's lifetime in seconds.
```

**19. `AttributesResolver.count`** — depth ≥ 2 · decorated-method

```text
🚀 AttributesResolver.count({ slug }: AttributeDefinition): Promise<null | number> [projects/enumerrans/enumerrans-api/src/modules/attributes/attributes.resolver.ts:42]
   ↳ How many numbers hold a value.
  └─> AttributesService.countOf(slug: string): Promise<null | number> [projects/enumerrans/enumerrans-api/src/modules/attributes/attributes.service.ts:164]
     ↳ How many numbers hold a value; null for a root or an attribute.
```

**20. `flatMap(…)`** — depth 2 · orphan-root

```text
🚀 flatMap(…)(…): ({ isFilterable: boolean; parents: { order: number; slug: RootSlug; }[]; slug: AttributeSlug; } | { parents: { order: number; slug: AttributeSlug; }[]; slug: CatalogTagSlug; })[] [projects/enumerrans/enumerrans-api/src/modules/requests/requests.constants.ts:40]
  └─> map(…)(…): { parents: { order: number; slug: AttributeSlug; }[]; slug: CatalogTagSlug; } [projects/enumerrans/enumerrans-api/src/modules/requests/requests.constants.ts:48]
```

</details>

### Breadth

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `NumbersCheckService.checkCondition` | 7 | `NumbersCheckService.find(…)`, `NumbersCheckService.checkBuckets`, `NumbersCheckService.valuesOf`, `NumbersCheckService.checkListed`, `NumbersCheckService.some(…)`, `NumbersCheckService.checkNumbers`, `NumbersCheckService.refusalOf` | `projects/enumerrans/enumerrans-api/src/modules/numbers-query/modules/numbers-check/numbers-check.service.ts:62` |
| `NumbersQueryService.compileFacet` | 7 | `NumbersCheckService.check`, `NumbersQueryService.pathsOf`, `NumbersQueryService.emptyFacet`, `NumbersMapService.mapOf`, `QuerySqlGroupingService.compileFacet`, `NumbersQueryService.map(…)`, `RequestsService.metricsOf` | `projects/enumerrans/enumerrans-api/src/modules/numbers-query/numbers-query.service.ts:69` |
| `NumbersService.numberPagesOf` | 7 | `NumbersQueryService.compileNumbers`, `AnalyticalIngestService.query`, `NumbersService.flatMap(…)`, `NumbersService.rowsOf`, `NumbersService.map(…)`, `NumbersService.map(…)`, `QueryPathsService.rowsOf` | `projects/enumerrans/enumerrans-api/src/modules/numbers/numbers.service.ts:53` |

<details>
<summary>122 more callables</summary>

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `RequestsService.toQueryRequest` | 6 | `RequestsService.some(…)`, `RequestsService.map(…)`, `QueryPathsService.firstOf`, `RequestsService.statementRequestOf`, `RequestsService.map(…)`, `RequestsService.present` | `projects/enumerrans/enumerrans-api/src/modules/requests/requests.service.ts:188` |
| `NumbersMapService.storageOf` | 6 | `NumbersMapService.find(…)`, `NumbersMapService.bucketStorage`, `NumbersMapService.fieldStorage`, `NumbersMapService.find(…)`, `NumbersMapService.valuesStorage`, `RequestsService.fieldOf` | `projects/enumerrans/enumerrans-api/src/modules/numbers-query/modules/numbers-map/numbers-map.service.ts:149` |
| `NumbersService.guarded(…)` | 6 | `RequestsService.toQueryRequest`, `NumbersService.selectionOf`, `QueryPathsService.firstOf`, `FacetsService.pages`, `NumbersService.map(…)`, `NumbersService.numberPagesOf` | `projects/enumerrans/enumerrans-api/src/modules/numbers/numbers.service.ts:151` |
| `NumbersService.rowsOf` | 6 | `NumbersService.fieldsOf`, `NumbersService.tagsOf`, `NumbersService.map(…)`, `NumbersService.tagRowsOf`, `NumbersService.map(…)`, `NumbersService.flatMap(…)` | `projects/enumerrans/enumerrans-api/src/modules/numbers/numbers.service.ts:178` |
| `NumbersCheckService.check` | 5 | `NumbersCheckService.checkFilter`, `NumbersCheckService.checkHeading`, `NumbersCheckService.checkFacet`, `RequestsService.metricsOf`, `NumbersCheckService.sortsOf` | `projects/enumerrans/enumerrans-api/src/modules/numbers-query/modules/numbers-check/numbers-check.service.ts:191` |
| `NumbersCheckService.checkHeading` | 5 | `NumbersCheckService.find(…)`, `NumbersCheckService.checkBuckets`, `NumbersCheckService.valuesOf`, `NumbersCheckService.notGroupable`, `NumbersCheckService.checkListed` | `projects/enumerrans/enumerrans-api/src/modules/numbers-query/modules/numbers-check/numbers-check.service.ts:231` |
| `FacetsService.pages` | 5 | `NumbersQueryService.compileFacet`, `AnalyticalIngestService.query`, `RequestsService.metricsOf`, `FacetsService.map(…)`, `QueryPathsService.rowsOf` | `projects/enumerrans/enumerrans-api/src/modules/facets/facets.service.ts:102` |
| `NumberService.guarded(…)` | 5 | `NumbersService.rowsOf`, `RequestsService.notFound`, `NumberService.sequence`, `NumberService.divisors`, `NumberService.partnersOf` | `projects/enumerrans/enumerrans-api/src/modules/number/number.service.ts:74` |
| `RequestsService.asFacets` | 4 | `RequestsService.present`, `RequestsService.map(…)`, `QueryRootsService.expandRoots`, `RequestsService.map(…)` | `projects/enumerrans/enumerrans-api/src/modules/requests/requests.service.ts:52` |
| `NumbersMapService.bucketRankSql` | 4 | `NumbersMapService.columnOf`, `NumbersMapService.map(…)`, `NumbersMapService.isFractional`, `NumbersMapService.dividedSql` | `projects/enumerrans/enumerrans-api/src/modules/numbers-query/modules/numbers-map/numbers-map.service.ts:178` |
| `NumbersCheckService.refusalOf` | 4 | `RequestsService.isKnown`, `RequestsService.notFound`, `NumbersCheckService.map(…)`, `NumbersCheckService.filter(…)` | `projects/enumerrans/enumerrans-api/src/modules/numbers-query/modules/numbers-check/numbers-check.service.ts:140` |
| `NumbersQueryService.compileNumbers` | 4 | `NumbersCheckService.check`, `QuerySqlPaginationService.compilePage`, `NumbersQueryService.pathsOf`, `NumbersMapService.mapOf` | `projects/enumerrans/enumerrans-api/src/modules/numbers-query/numbers-query.service.ts:103` |
| `FacetsService.labelsOf` | 4 | `FacetsService.find(…)`, `FacetsService.map(…)`, `FacetsService.filter(…)`, `BucketsService.bucketNameOf` | `projects/enumerrans/enumerrans-api/src/modules/facets/facets.service.ts:47` |
| `RequestsService.map(…)` | 3 | `RequestsService.find(…)`, `RequestsService.isKnown`, `RequestsService.notFound` | `projects/enumerrans/enumerrans-api/src/modules/requests/requests.service.ts:164` |
| `NumbersPagingService.page` | 3 | `NumbersPagingService.bucketingOf`, `QuerySqlBinder.bind`, `NumbersPagingService.map(…)` | `projects/enumerrans/enumerrans-api/src/modules/numbers-query/modules/numbers-paging/numbers-paging.service.ts:72` |
| `FractionService.compareSql` | 3 | `FractionService.smallestFractionAtLeast`, `FractionService.largestFractionAtMost`, `QuerySqlBinder.bind` | `projects/enumerrans/enumerrans-api/src/modules/numbers-query/modules/numbers-map/modules/fraction/fraction.service.ts:79` |
| `NumbersMapService.carriedTagsOf` | 3 | `childrenOf`, `NumbersMapService.flatMap(…)`, `NumbersMapService.enabledChildrenOf` | `projects/enumerrans/enumerrans-api/src/modules/numbers-query/modules/numbers-map/numbers-map.service.ts:236` |
| `NumbersMapService.metricOf` | 3 | `NumbersMapService.flatMap(…)`, `NumbersMapService.measuresReadBy`, `NumbersMapService.metricSql` | `projects/enumerrans/enumerrans-api/src/modules/numbers-query/modules/numbers-map/numbers-map.service.ts:294` |
| `NumbersCheckService.checkSort` | 3 | `NumbersCheckService.some(…)`, `RequestsService.isKnown`, `RequestsService.notFound` | `projects/enumerrans/enumerrans-api/src/modules/numbers-query/modules/numbers-check/numbers-check.service.ts:123` |
| `NumbersCheckService.sortsOf` | 3 | `NumbersCheckService.filter(…)`, `NumbersCheckService.filter(…)`, `NumbersCheckService.checkSort` | `projects/enumerrans/enumerrans-api/src/modules/numbers-query/modules/numbers-check/numbers-check.service.ts:156` |
| `NumbersCheckService.checkFacet` | 3 | `NumbersCheckService.some(…)`, `NumbersCheckService.valuesOf`, `NumbersCheckService.notGroupable` | `projects/enumerrans/enumerrans-api/src/modules/numbers-query/modules/numbers-check/numbers-check.service.ts:207` |
| `map(…)` | 3 | `rowOf`, `flatMap(…)`, `map(…)` | `projects/enumerrans/enumerrans-api/src/modules/attributes/attributes.constants.ts:57` |
| `AttributesService.constructor` | 3 | `AttributesService.keep(…)`, `AnalyticalAnswersService.keep`, `AttributesService.keep(…)` | `projects/enumerrans/enumerrans-api/src/modules/attributes/attributes.service.ts:54` |
| `AttributesService.bucketValues` | 3 | `AnalyticalIngestService.query`, `AttributesService.bucketsSql`, `AttributesService.map(…)` | `projects/enumerrans/enumerrans-api/src/modules/attributes/attributes.service.ts:95` |
| `AttributesService.map(…)` | 3 | `AttributesService.filter(…)`, `AttributesService.map(…)`, `FacetsService.headingsOf` | `projects/enumerrans/enumerrans-api/src/modules/attributes/attributes.service.ts:108` |
| `AttributesService.findAll` | 3 | `AttributesService.map(…)`, `AttributesService.map(…)`, `AttributesService.map(…)` | `projects/enumerrans/enumerrans-api/src/modules/attributes/attributes.service.ts:173` |
| `NumbersService.fieldsOf` | 3 | `NumbersService.some(…)`, `RequestsService.notFound`, `NumbersService.filter(…)` | `projects/enumerrans/enumerrans-api/src/modules/numbers/numbers.service.ts:114` |
| `NumbersService.flatMap(…)` | 3 | `NumbersService.fieldValuesOf`, `NumbersService.map(…)`, `NumbersService.filter(…)` | `projects/enumerrans/enumerrans-api/src/modules/numbers/numbers.service.ts:193` |
| `NumbersService.selectionOf` | 3 | `NumbersService.find(…)`, `RequestsService.isKnown`, `RequestsService.notFound` | `projects/enumerrans/enumerrans-api/src/modules/numbers/numbers.service.ts:214` |
| `NumbersService.tagsOf` | 3 | `NumbersService.map(…)`, `NumbersService.flatMap(…)`, `NumbersService.filter(…)` | `projects/enumerrans/enumerrans-api/src/modules/numbers/numbers.service.ts:244` |
| `RequestsService.statementRequestOf` | 2 | `RequestsService.present`, `QueryRootsService.expandRootFilters` | `projects/enumerrans/enumerrans-api/src/modules/requests/requests.service.ts:95` |
| `RequestsService.fieldOf` | 2 | `RequestsService.find(…)`, `RequestsService.notFound` | `projects/enumerrans/enumerrans-api/src/modules/requests/requests.service.ts:124` |
| `NumbersPagingService.bucketingOf` | 2 | `RequestsService.fieldOf`, `NumbersPagingService.some(…)` | `projects/enumerrans/enumerrans-api/src/modules/numbers-query/modules/numbers-paging/numbers-paging.service.ts:40` |
| `NumbersMapService.bucketSql` | 2 | `NumbersMapService.columnOf`, `NumbersMapService.map(…)` | `projects/enumerrans/enumerrans-api/src/modules/numbers-query/modules/numbers-map/numbers-map.service.ts:59` |
| `NumbersMapService.map(…)` | 2 | `NumbersMapService.boundsAt`, `FractionService.rangeSql` | `projects/enumerrans/enumerrans-api/src/modules/numbers-query/modules/numbers-map/numbers-map.service.ts:65` |
| `NumbersMapService.enabledChildrenOf` | 2 | `NumbersMapService.filter(…)`, `childrenOf` | `projects/enumerrans/enumerrans-api/src/modules/numbers-query/modules/numbers-map/numbers-map.service.ts:95` |
| `NumbersMapService.numberSql` | 2 | `NumbersMapService.equal`, `NumbersMapService.within` | `projects/enumerrans/enumerrans-api/src/modules/numbers-query/modules/numbers-map/numbers-map.service.ts:112` |
| `NumbersMapService.bucketSlugSql` | 2 | `NumbersMapService.isFractional`, `NumbersMapService.dividedSql` | `projects/enumerrans/enumerrans-api/src/modules/numbers-query/modules/numbers-map/numbers-map.service.ts:203` |
| `NumbersMapService.measuresReadBy` | 2 | `NumbersMapService.flatMap(…)`, `NumbersMapService.filter(…)` | `projects/enumerrans/enumerrans-api/src/modules/numbers-query/modules/numbers-map/numbers-map.service.ts:281` |
| `NumbersMapService.metricSql` | 2 | `NumbersMapService.reduce(…)`, `NumbersMapService.map(…)` | `projects/enumerrans/enumerrans-api/src/modules/numbers-query/modules/numbers-map/numbers-map.service.ts:308` |
| `NumbersMapService.columnOf` | 2 | `NumbersMapService.map(…)`, `NumbersMapService.carriedTagsOf` | `projects/enumerrans/enumerrans-api/src/modules/numbers-query/modules/numbers-map/numbers-map.service.ts:333` |
| `NumbersCheckService.checkBuckets` | 2 | `RequestsService.notFound`, `NumbersMapService.boundsAt` | `projects/enumerrans/enumerrans-api/src/modules/numbers-query/modules/numbers-check/numbers-check.service.ts:44` |
| `NumbersCheckService.checkListed` | 2 | `RequestsService.isKnown`, `RequestsService.notFound` | `projects/enumerrans/enumerrans-api/src/modules/numbers-query/modules/numbers-check/numbers-check.service.ts:98` |
| `NumbersCheckService.notGroupable` | 2 | `RequestsService.isKnown`, `RequestsService.notFound` | `projects/enumerrans/enumerrans-api/src/modules/numbers-query/modules/numbers-check/numbers-check.service.ts:133` |
| `NumbersQueryService.emptyFacet` | 2 | `NumbersQueryService.map(…)`, `NumbersQueryService.map(…)` | `projects/enumerrans/enumerrans-api/src/modules/numbers-query/numbers-query.service.ts:40` |
| `FacetsService.flatMap(…)` | 2 | `FacetsService.map(…)`, `FacetsService.labelsOf` | `projects/enumerrans/enumerrans-api/src/modules/facets/facets.service.ts:76` |
| `FacetsService.map(…)` | 2 | `FacetsService.headingsOf`, `NumbersQueryService.totalOf` | `projects/enumerrans/enumerrans-api/src/modules/facets/facets.service.ts:119` |
| `map(…)` | 2 | `flatMap(…)`, `rowOf` | `projects/enumerrans/enumerrans-api/src/modules/attributes/attributes.constants.ts:110` |
| `AttributesService.map(…)` | 2 | `NumbersMapService.bucketSlugSql`, `NumbersMapService.bucketRankSql` | `projects/enumerrans/enumerrans-api/src/modules/attributes/attributes.service.ts:86` |
| `AttributesService.tagCounts` | 2 | `AnalyticalIngestService.query`, `AttributesService.tagCountsSql` | `projects/enumerrans/enumerrans-api/src/modules/attributes/attributes.service.ts:125` |
| `AttributesService.isDisabled` | 2 | `NumbersMapService.isEnabled`, `AttributesService.countOf` | `projects/enumerrans/enumerrans-api/src/modules/attributes/attributes.service.ts:208` |
| `NumbersService.map(…)` | 2 | `NumbersService.flatMap(…)`, `NumbersQueryService.totalOf` | `projects/enumerrans/enumerrans-api/src/modules/numbers/numbers.service.ts:73` |
| `NumbersService.pages` | 2 | `NumbersService.guarded(…)`, `RequestsService.guarded` | `projects/enumerrans/enumerrans-api/src/modules/numbers/numbers.service.ts:147` |
| `NumbersService.map(…)` | 2 | `NumbersService.find(…)`, `RequestsService.notFound` | `projects/enumerrans/enumerrans-api/src/modules/numbers/numbers.service.ts:245` |
| `NumbersResolver.numbers` | 2 | `NumbersService.pages`, `QueryPathsService.firstOf` | `projects/enumerrans/enumerrans-api/src/modules/numbers/numbers.resolver.ts:25` |
| `NumbersResolver.numbersByPath` | 2 | `NumbersService.pages`, `QueryPathsService.queriesOf` | `projects/enumerrans/enumerrans-api/src/modules/numbers/numbers.resolver.ts:42` |
| `NumberService.divisors` | 2 | `NumberService.toSorted(…)`, `NumberService.map(…)` | `projects/enumerrans/enumerrans-api/src/modules/number/number.service.ts:32` |
| `NumberService.number` | 2 | `NumberService.guarded(…)`, `RequestsService.guarded` | `projects/enumerrans/enumerrans-api/src/modules/number/number.service.ts:73` |
| `flatMap(…)` | 1 | `map(…)` | `projects/enumerrans/enumerrans-api/src/modules/requests/requests.constants.ts:40` |
| `RequestsService.map(…)` | 1 | `RequestsService.facetOf` | `projects/enumerrans/enumerrans-api/src/modules/requests/requests.service.ts:63` |
| `RequestsService.map(…)` | 1 | `RequestsService.headingAt` | `projects/enumerrans/enumerrans-api/src/modules/requests/requests.service.ts:68` |
| `RequestsService.facetOf` | 1 | `RequestsService.find(…)` | `projects/enumerrans/enumerrans-api/src/modules/requests/requests.service.ts:74` |
| `RequestsService.headingAt` | 1 | `RequestsService.facetOf` | `projects/enumerrans/enumerrans-api/src/modules/requests/requests.service.ts:83` |
| `RequestsService.guarded` | 1 | `RequestsService.map(…)` | `projects/enumerrans/enumerrans-api/src/modules/requests/requests.service.ts:135` |
| `RequestsService.isKnown` | 1 | `RequestsService.some(…)` | `projects/enumerrans/enumerrans-api/src/modules/requests/requests.service.ts:156` |
| `RequestsService.some(…)` | 1 | `RequestsService.some(…)` | `projects/enumerrans/enumerrans-api/src/modules/requests/requests.service.ts:157` |
| `RequestsService.metricsOf` | 1 | `RequestsService.map(…)` | `projects/enumerrans/enumerrans-api/src/modules/requests/requests.service.ts:163` |
| `RequestsService.map(…)` | 1 | `RequestsService.asFacets` | `projects/enumerrans/enumerrans-api/src/modules/requests/requests.service.ts:198` |
| `FractionService.largestFractionAtMost` | 1 | `FractionService.smallestFractionAtLeast` | `projects/enumerrans/enumerrans-api/src/modules/numbers-query/modules/numbers-map/modules/fraction/fraction.service.ts:107` |
| `FractionService.rangeSql` | 1 | `FractionService.compareSql` | `projects/enumerrans/enumerrans-api/src/modules/numbers-query/modules/numbers-map/modules/fraction/fraction.service.ts:122` |
| `FractionService.smallestFractionAtLeast` | 1 | `FractionService.ceilingFraction` | `projects/enumerrans/enumerrans-api/src/modules/numbers-query/modules/numbers-map/modules/fraction/fraction.service.ts:160` |
| `NumbersMapService.filter(…)` | 1 | `NumbersMapService.isEnabled` | `projects/enumerrans/enumerrans-api/src/modules/numbers-query/modules/numbers-map/numbers-map.service.ts:96` |
| `NumbersMapService.isFractional` | 1 | `RequestsService.fieldOf` | `projects/enumerrans/enumerrans-api/src/modules/numbers-query/modules/numbers-map/numbers-map.service.ts:100` |
| `NumbersMapService.measureSlugsOf` | 1 | `NumbersMapService.flatMap(…)` | `projects/enumerrans/enumerrans-api/src/modules/numbers-query/modules/numbers-map/numbers-map.service.ts:105` |
| `NumbersMapService.flatMap(…)` | 1 | `NumbersMapService.measureSlugsOf` | `projects/enumerrans/enumerrans-api/src/modules/numbers-query/modules/numbers-map/numbers-map.service.ts:108` |
| `NumbersMapService.within` | 1 | `FractionService.rangeSql` | `projects/enumerrans/enumerrans-api/src/modules/numbers-query/modules/numbers-map/numbers-map.service.ts:117` |
| `NumbersMapService.equal` | 1 | `NumbersMapService.map(…)` | `projects/enumerrans/enumerrans-api/src/modules/numbers-query/modules/numbers-map/numbers-map.service.ts:128` |
| `NumbersMapService.map(…)` | 1 | `NumbersMapService.within` | `projects/enumerrans/enumerrans-api/src/modules/numbers-query/modules/numbers-map/numbers-map.service.ts:129` |
| `NumbersMapService.boundsAt` | 1 | `BucketsService.bucketBoundsOf` | `projects/enumerrans/enumerrans-api/src/modules/numbers-query/modules/numbers-map/numbers-map.service.ts:168` |
| `NumbersMapService.filter` | 1 | `NumbersMapService.bucketSql` | `projects/enumerrans/enumerrans-api/src/modules/numbers-query/modules/numbers-map/numbers-map.service.ts:219` |
| `NumbersMapService.headings` | 1 | `NumbersMapService.bucketRankSql` | `projects/enumerrans/enumerrans-api/src/modules/numbers-query/modules/numbers-map/numbers-map.service.ts:226` |
| `NumbersMapService.slug` | 1 | `NumbersMapService.bucketSlugSql` | `projects/enumerrans/enumerrans-api/src/modules/numbers-query/modules/numbers-map/numbers-map.service.ts:228` |
| `NumbersMapService.flatMap(…)` | 1 | `NumbersMapService.carriedTagsOf` | `projects/enumerrans/enumerrans-api/src/modules/numbers-query/modules/numbers-map/numbers-map.service.ts:240` |
| `NumbersMapService.columnOf` | 1 | `RequestsService.fieldOf` | `projects/enumerrans/enumerrans-api/src/modules/numbers-query/modules/numbers-map/numbers-map.service.ts:246` |
| `NumbersMapService.filter` | 1 | `NumbersMapService.numberSql` | `projects/enumerrans/enumerrans-api/src/modules/numbers-query/modules/numbers-map/numbers-map.service.ts:253` |
| `NumbersMapService.isEnabled` | 1 | `NumbersMapService.some(…)` | `projects/enumerrans/enumerrans-api/src/modules/numbers-query/modules/numbers-map/numbers-map.service.ts:266` |
| `NumbersMapService.paging` | 1 | `NumbersPagingService.page` | `projects/enumerrans/enumerrans-api/src/modules/numbers-query/modules/numbers-map/numbers-map.service.ts:274` |
| `NumbersMapService.read` | 1 | `NumbersMapService.storageOf` | `projects/enumerrans/enumerrans-api/src/modules/numbers-query/modules/numbers-map/numbers-map.service.ts:275` |
| `NumbersMapService.flatMap(…)` | 1 | `NumbersMapService.measureSlugsOf` | `projects/enumerrans/enumerrans-api/src/modules/numbers-query/modules/numbers-map/numbers-map.service.ts:285` |
| `NumbersMapService.map(…)` | 1 | `NumbersMapService.metricSql` | `projects/enumerrans/enumerrans-api/src/modules/numbers-query/modules/numbers-map/numbers-map.service.ts:314` |
| `NumbersMapService.valuesStorage` | 1 | `NumbersMapService.filter(…)` | `projects/enumerrans/enumerrans-api/src/modules/numbers-query/modules/numbers-map/numbers-map.service.ts:327` |
| `NumbersMapService.map(…)` | 1 | `NumbersMapService.tagColumnOf` | `projects/enumerrans/enumerrans-api/src/modules/numbers-query/modules/numbers-map/numbers-map.service.ts:338` |
| `NumbersMapService.filter(…)` | 1 | `NumbersMapService.isEnabled` | `projects/enumerrans/enumerrans-api/src/modules/numbers-query/modules/numbers-map/numbers-map.service.ts:344` |
| `NumbersCheckService.valuesOf` | 1 | `NumbersCheckService.find(…)` | `projects/enumerrans/enumerrans-api/src/modules/numbers-query/modules/numbers-check/numbers-check.service.ts:177` |
| `NumbersCheckService.checkFilter` | 1 | `NumbersCheckService.checkCondition` | `projects/enumerrans/enumerrans-api/src/modules/numbers-query/modules/numbers-check/numbers-check.service.ts:217` |
| `NumbersQueryService.pathsOf` | 1 | `NumbersQueryService.map(…)` | `projects/enumerrans/enumerrans-api/src/modules/numbers-query/numbers-query.service.ts:57` |
| `NumbersQueryService.map(…)` | 1 | `NumbersQueryService.map(…)` | `projects/enumerrans/enumerrans-api/src/modules/numbers-query/numbers-query.service.ts:60` |
| `NumbersQueryService.map(…)` | 1 | `NumbersQueryService.headingOf` | `projects/enumerrans/enumerrans-api/src/modules/numbers-query/numbers-query.service.ts:60` |
| `NumbersQueryService.map(…)` | 1 | `NumbersMapService.metricOf` | `projects/enumerrans/enumerrans-api/src/modules/numbers-query/numbers-query.service.ts:87` |
| `NumbersQueryService.totalOf` | 1 | `NumbersQueryService.map(…)` | `projects/enumerrans/enumerrans-api/src/modules/numbers-query/numbers-query.service.ts:132` |
| `FacetsService.headingsOf` | 1 | `FacetsService.flatMap(…)` | `projects/enumerrans/enumerrans-api/src/modules/facets/facets.service.ts:71` |
| `FacetsService.map(…)` | 1 | `FacetsService.map(…)` | `projects/enumerrans/enumerrans-api/src/modules/facets/facets.service.ts:81` |
| `oeisOf` | 1 | `find(…)` | `projects/enumerrans/enumerrans-api/src/modules/attributes/attributes.constants.ts:25` |
| `rowOf` | 1 | `oeisOf` | `projects/enumerrans/enumerrans-api/src/modules/attributes/attributes.constants.ts:30` |
| `flatMap(…)` | 1 | `filter(…)` | `projects/enumerrans/enumerrans-api/src/modules/attributes/attributes.constants.ts:72` |
| `map(…)` | 1 | `rowOf` | `projects/enumerrans/enumerrans-api/src/modules/attributes/attributes.constants.ts:108` |
| `AttributesService.keep(…)` | 1 | `AttributesService.bucketValues` | `projects/enumerrans/enumerrans-api/src/modules/attributes/attributes.service.ts:61` |
| `AttributesService.keep(…)` | 1 | `AttributesService.tagCounts` | `projects/enumerrans/enumerrans-api/src/modules/attributes/attributes.service.ts:64` |
| `AttributesService.bucketsSql` | 1 | `AttributesService.map(…)` | `projects/enumerrans/enumerrans-api/src/modules/attributes/attributes.service.ts:84` |
| `AttributesService.tagCountsSql` | 1 | `AttributesService.map(…)` | `projects/enumerrans/enumerrans-api/src/modules/attributes/attributes.service.ts:137` |
| `AttributesService.map(…)` | 1 | `NumbersMapService.tagColumnOf` | `projects/enumerrans/enumerrans-api/src/modules/attributes/attributes.service.ts:139` |
| `AttributesService.bucketed` | 1 | `AttributesService.map(…)` | `projects/enumerrans/enumerrans-api/src/modules/attributes/attributes.service.ts:150` |
| `AttributesResolver.attributes` | 1 | `AttributesService.findAll` | `projects/enumerrans/enumerrans-api/src/modules/attributes/attributes.resolver.ts:28` |
| `AttributesResolver.count` | 1 | `AttributesService.countOf` | `projects/enumerrans/enumerrans-api/src/modules/attributes/attributes.resolver.ts:42` |
| `AttributesResolver.groupingSteps` | 1 | `AttributesService.bucketed` | `projects/enumerrans/enumerrans-api/src/modules/attributes/attributes.resolver.ts:50` |
| `AttributesResolver.isDisabled` | 1 | `AttributesService.isDisabled` | `projects/enumerrans/enumerrans-api/src/modules/attributes/attributes.resolver.ts:58` |
| `NumbersService.fieldValuesOf` | 1 | `NumbersService.map(…)` | `projects/enumerrans/enumerrans-api/src/modules/numbers/numbers.service.ts:131` |
| `NumbersService.flatMap(…)` | 1 | `childrenOf` | `projects/enumerrans/enumerrans-api/src/modules/numbers/numbers.service.ts:256` |
| `NumberService.sequence` | 1 | `NumberService.sequenceOf` | `projects/enumerrans/enumerrans-api/src/modules/number/number.service.ts:48` |
| `NumberService.partnersOf` | 1 | `NumberService.filter(…)` | `projects/enumerrans/enumerrans-api/src/modules/number/number.service.ts:98` |
| `NumberResolver.number` | 1 | `NumberService.number` | `projects/enumerrans/enumerrans-api/src/modules/number/number.resolver.ts:20` |
| `bootstrap` | 1 | `bootstrapApi` | `projects/enumerrans/enumerrans-api/src/enumerrans-api.ts:11` |

</details>
<!-- callidescope:end -->
