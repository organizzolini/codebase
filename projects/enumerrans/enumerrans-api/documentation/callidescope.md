<!-- callidescope:start -->

## 🔬 Callidescope

Call stacks traced through `projects/enumerrans/enumerrans-api`, deepest first. Each frame shows what it takes, what it returns, and what its documentation says.

| Measure | Value |
| --- | --- |
| Callables | 265 |
| Files | 44 |
| Calls traced | 257 |
| Call stacks | 22 |
| Deepest stack | 15 |
| Stacks through recursion | 1 |
| Unfollowable calls | 2 |

### Limits

What this project is judged against, as declared in its own `callidescope.config.ts`.

| Limit | Value |
| --- | --- |
| `maximumCallableDepth` | 17 |
| `maximumCallableBreadth` | 8 |

### Call stacks (depth)

**1. `NumbersResolver.numbers`** — depth ≥ 15 · decorated-method

```text
🚀 NumbersResolver.numbers(…): Promise<{ groups?: { headings: { count: number; filter: string; metrics: { slug: string; value?: null | number; }[]; name: string; note?: null | string; }[]; pageInfo: { page: number; size: number; total: number; }; } | null; numbers?: { ...; }[] | null; pageInfo: { ...; }; }> [projects/enumerrans/enumerrans-api/src/modules/numbers/numbers.resolver.ts:22]
   ↳ One page of the numbers the opened heading holds.
  └─> NumbersService.numbers(…): Promise<{ groups?: { headings: { count: number; filter: string; metrics: { slug: string; value?: null | number; }[]; name: string; note?: null | string; }[]; pageInfo: { page: number; size: number; total: number; }; } | null; numbers?: { ...; }[] | null; pageInfo: { ...; }; }> [projects/enumerrans/enumerrans-api/src/modules/numbers/numbers.service.ts:114]
     ↳ Headings until the path is as deep as the grouping, then numbers.
    └─> NumbersService.guarded(…)(…): Promise<{ groups: { headings: { count: number; filter: string; metrics: { slug: string; value?: null | number; }[]; name: string; note?: null | string; }[]; pageInfo: { page: number; size: number; total: number; }; }; numbers: null; pageInfo: { ...; }; } | { ...; }> [projects/enumerrans/enumerrans-api/src/modules/numbers/numbers.service.ts:118]
      └─> LevelsService.page(…): Promise<{ groups: GraphQLData<LevelPage>; items: number; }> [projects/enumerrans/enumerrans-api/src/modules/levels/levels.service.ts:99]
         ↳ The headings a validated query opens, and how many numbers its path holds.
        └─> NumbersQueryService.compileLevel(…): Promise<NumbersStatement> [projects/enumerrans/enumerrans-api/src/modules/numbers-query/numbers-query.service.ts:59]
           ↳ A page of the reached level's headings: `total`, `items`, `slug`, `count`, metrics.
          └─> QuerySqlLevelService.compileLevel(…): Promise<AnalyticalStatement> [projects/common/persistence/src/modules/query-sql/modules/query-sql-level/query-sql-level.service.ts:347]
             ↳ A page of one level's headings: `total`, `items`, `slug`, `count`, metrics.
            └─> QuerySqlFilterService.compileFilter(…): Promise<string> [projects/common/persistence/src/modules/query-sql/modules/query-sql-filter/query-sql-filter.service.ts:341]
               ↳ A filter tree's condition, never null. The binder's `joins` answers its links.
              └─> QuerySqlFilterService.map(…)(condition: QuerySqlCondition): Promise<readonly [QuerySqlCondition, string]> [projects/common/persistence/src/modules/query-sql/modules/query-sql-filter/query-sql-filter.service.ts:352]
                └─> QuerySqlFilterService.compileCondition(…): Promise<string> [projects/common/persistence/src/modules/query-sql/modules/query-sql-filter/query-sql-filter.service.ts:70]
                   ↳ One condition, true or false and never null.
                  └─> QuerySqlFilterService.heldSql(…): string | undefined [projects/common/persistence/src/modules/query-sql/modules/query-sql-filter/query-sql-filter.service.ts:125]
                     ↳ A condition on flags or links, or undefined when they do not take it.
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

**2. `NumbersMapService.filter`** — depth 10 · orphan-root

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

**3. `AttributesService.perSnapshot(…)`** — depth ≥ 9 · orphan-root

```text
🚀 AttributesService.perSnapshot(…)(): Promise<ReadonlyMap<string, EnumerransBucketEntity[]>> [projects/enumerrans/enumerrans-api/src/modules/attributes/attributes.service.ts:61]
  └─> AttributesService.bucketValues(): Promise<ReadonlyMap<string, EnumerransBucketEntity[]>> [projects/enumerrans/enumerrans-api/src/modules/attributes/attributes.service.ts:85]
     ↳ Each bucket set's values, from one statement over every set.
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

<details>
<summary>19 more call stacks</summary>

**4. `AttributesService.perSnapshot(…)`** — depth ≥ 9 · orphan-root

```text
🚀 AttributesService.perSnapshot(…)(): Promise<Readonly<Record<string, number>>> [projects/enumerrans/enumerrans-api/src/modules/attributes/attributes.service.ts:64]
  └─> AttributesService.tagCounts(): Promise<TagCountsRow> [projects/enumerrans/enumerrans-api/src/modules/attributes/attributes.service.ts:154]
     ↳ Every value's numbers, from one statement.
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

**5. `NumberResolver.number`** — depth ≥ 8 · decorated-method

```text
🚀 NumberResolver.number(value: number): Promise<GraphQLData<NumberPageEntity>> [projects/enumerrans/enumerrans-api/src/modules/number/number.resolver.ts:20]
   ↳ Everything one number's page shows.
  └─> NumberService.number(value: number): Promise<GraphQLData<NumberPageEntity>> [projects/enumerrans/enumerrans-api/src/modules/number/number.service.ts:73]
     ↳ The page of one number.
    └─> NumberService.guarded(…)(…): Promise<{ divisors: number[]; partners: number[]; sequences: { ending: string; kind: string; terms: number[]; }[]; fields: { slug: string; value?: null | number; }[]; tags: string[]; value: number; }> [projects/enumerrans/enumerrans-api/src/modules/number/number.service.ts:74]
      └─> NumbersService.rowsOf(…): Promise<{ fields: { slug: string; value?: null | number; }[]; tags: string[]; value: number; }[]> [projects/enumerrans/enumerrans-api/src/modules/numbers/numbers.service.ts:163]
         ↳ The stored numbers among `values`, in order, with the named fields and tags, or all.
        └─> NumbersService.tagsOf(slugs: readonly string[] | undefined): TagSelection [projects/enumerrans/enumerrans-api/src/modules/numbers/numbers.service.ts:229]
           ↳ The named tags a number may carry, or all, and each named branch's children.
          └─> NumbersService.flatMap(…)(this: undefined, { slug }: TagDefinition): string[] [projects/enumerrans/enumerrans-api/src/modules/numbers/numbers.service.ts:241]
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
  └─> NumbersMapService.storageOf(slug: string, level: string | undefined): QuerySqlStorage | undefined [projects/enumerrans/enumerrans-api/src/modules/numbers-query/modules/numbers-map/numbers-map.service.ts:149]
     ↳ An attribute's or a grouping step's storage. The `level` grouped by reads the carried columns, which its headings share.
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
      └─> RequestsService.fieldOf(slug: string): FieldDefinition [projects/enumerrans/enumerrans-api/src/modules/requests/requests.service.ts:120]
         ↳ The field whose slug is `slug`.
        └─> RequestsService.find(…)(candidate: FieldDefinition): boolean [projects/enumerrans/enumerrans-api/src/modules/requests/requests.service.ts:121]
```

**10. `NumbersMapService.slug`** — depth 5 · orphan-root

```text
🚀 NumbersMapService.slug(rank: string): string [projects/enumerrans/enumerrans-api/src/modules/numbers-query/modules/numbers-map/numbers-map.service.ts:228]
  └─> NumbersMapService.bucketSlugSql(bucket: BucketDefinition, rank?: string): string [projects/enumerrans/enumerrans-api/src/modules/numbers-query/modules/numbers-map/numbers-map.service.ts:203]
     ↳ A rank's heading slug: its start as `bucketBoundsOf` accepts it, or `other`.
    └─> NumbersMapService.isFractional(bucket: BucketDefinition): boolean [projects/enumerrans/enumerrans-api/src/modules/numbers-query/modules/numbers-map/numbers-map.service.ts:100]
       ↳ Whether a bucket set's starts are tenths.
      └─> RequestsService.fieldOf(slug: string): FieldDefinition [projects/enumerrans/enumerrans-api/src/modules/requests/requests.service.ts:120]
         ↳ The field whose slug is `slug`.
        └─> RequestsService.find(…)(candidate: FieldDefinition): boolean [projects/enumerrans/enumerrans-api/src/modules/requests/requests.service.ts:121]
```

**11. `NumbersMapService.paging`** — depth 5 · orphan-root

```text
🚀 NumbersMapService.paging(request: QuerySqlPagingRequest): QuerySqlPaging [projects/enumerrans/enumerrans-api/src/modules/numbers-query/modules/numbers-map/numbers-map.service.ts:274]
  └─> NumbersPagingService.page(…): QuerySqlPaging [projects/enumerrans/enumerrans-api/src/modules/numbers-query/modules/numbers-paging/numbers-paging.service.ts:72]
     ↳ The CTEs that page `source` by its first key, ties by the number.
    └─> NumbersPagingService.bucketingOf(field: string): { bucket: string; tied: string; } [projects/enumerrans/enumerrans-api/src/modules/numbers-query/modules/numbers-paging/numbers-paging.service.ts:40]
       ↳ A field's bucket over the key `k`, and when a bucket is one key of many numbers, so split by number.
      └─> RequestsService.fieldOf(slug: string): FieldDefinition [projects/enumerrans/enumerrans-api/src/modules/requests/requests.service.ts:120]
         ↳ The field whose slug is `slug`.
        └─> RequestsService.find(…)(candidate: FieldDefinition): boolean [projects/enumerrans/enumerrans-api/src/modules/requests/requests.service.ts:121]
```

**12. `AttributesResolver.isDisabled`** — depth 4 · decorated-method

```text
🚀 AttributesResolver.isDisabled({ slug }: AttributeDefinition): Promise<boolean> [projects/enumerrans/enumerrans-api/src/modules/attributes/attributes.resolver.ts:58]
   ↳ Whether menus grey it out.
  └─> AttributesService.isDisabled(slug: string): Promise<boolean> [projects/enumerrans/enumerrans-api/src/modules/attributes/attributes.service.ts:237]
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
      └─> find(…)(entry: TagDefinition | FieldDefinition): boolean [projects/enumerrans/enumerrans-api/src/modules/attributes/attributes.constants.ts:26]
```

**14. `map(…)`** — depth 4 · orphan-root

```text
🚀 map(…)(root: RootDefinition): AttributeDefinition [projects/enumerrans/enumerrans-api/src/modules/attributes/attributes.constants.ts:108]
  └─> rowOf(…): AttributeDefinition [projects/enumerrans/enumerrans-api/src/modules/attributes/attributes.constants.ts:30]
     ↳ A row's facts beside its name, and what follows from them.
    └─> oeisOf(slug: string): string[] [projects/enumerrans/enumerrans-api/src/modules/attributes/attributes.constants.ts:25]
       ↳ What a slug cites: its tag's sequences, else its field's.
      └─> find(…)(entry: TagDefinition | FieldDefinition): boolean [projects/enumerrans/enumerrans-api/src/modules/attributes/attributes.constants.ts:26]
```

**15. `map(…)`** — depth 4 · orphan-root

```text
🚀 map(…)(tag: TagDefinition): AttributeDefinition [projects/enumerrans/enumerrans-api/src/modules/attributes/attributes.constants.ts:110]
  └─> rowOf(…): AttributeDefinition [projects/enumerrans/enumerrans-api/src/modules/attributes/attributes.constants.ts:30]
     ↳ A row's facts beside its name, and what follows from them.
    └─> oeisOf(slug: string): string[] [projects/enumerrans/enumerrans-api/src/modules/attributes/attributes.constants.ts:25]
       ↳ What a slug cites: its tag's sequences, else its field's.
      └─> find(…)(entry: TagDefinition | FieldDefinition): boolean [projects/enumerrans/enumerrans-api/src/modules/attributes/attributes.constants.ts:26]
```

**16. `AttributesResolver.attributes`** — depth 3 · decorated-method

```text
🚀 AttributesResolver.attributes(): AttributeDefinitions [projects/enumerrans/enumerrans-api/src/modules/attributes/attributes.resolver.ts:28]
   ↳ Everything a query can name.
  └─> AttributesService.findAll(): AttributeDefinitions [projects/enumerrans/enumerrans-api/src/modules/attributes/attributes.service.ts:202]
     ↳ Every attribute and limit, from the constants alone.
    └─> AttributesService.map(…)(…): { icon: string; name: string; note: string; rank: number; slug: MeasureSlug; unit: "count" | "none"; } [projects/enumerrans/enumerrans-api/src/modules/attributes/attributes.service.ts:211]
```

**17. `AttributesResolver.groupingSteps`** — depth 3 · decorated-method

```text
🚀 AttributesResolver.groupingSteps(…): Promise<{ buckets: { name: string; slug: string; }[]; note: string; name: string; slug: string; }[]> [projects/enumerrans/enumerrans-api/src/modules/attributes/attributes.resolver.ts:50]
   ↳ A number attribute's steps, their buckets read.
  └─> AttributesService.bucketed(…): Promise<{ buckets: { name: string; slug: string; }[]; note: string; name: string; slug: string; }[]> [projects/enumerrans/enumerrans-api/src/modules/attributes/attributes.service.ts:179]
     ↳ Each step with its bucket set's values that hold numbers.
    └─> AttributesService.map(…)(…): { buckets: EnumerransBucketEntity[]; name: string; note: string; slug: string; } [projects/enumerrans/enumerrans-api/src/modules/attributes/attributes.service.ts:186]
```

**18. `AttributesService.anonymous`** — depth ≥ 3 · orphan-root

```text
🚀 AttributesService.anonymous(): Promise<Value> [projects/enumerrans/enumerrans-api/src/modules/attributes/attributes.service.ts:123]
  └─> AttributesService.snapshot(): Promise<string> [projects/enumerrans/enumerrans-api/src/modules/attributes/attributes.service.ts:143]
     ↳ The snapshot the copies are at, read once however many ask together.
    └─> AttributesService.finally(…)(): void [projects/enumerrans/enumerrans-api/src/modules/attributes/attributes.service.ts:146]
```

**19. `AttributesResolver.count`** — depth 2 · decorated-method

```text
🚀 AttributesResolver.count({ slug }: AttributeDefinition): Promise<null | number> [projects/enumerrans/enumerrans-api/src/modules/attributes/attributes.resolver.ts:42]
   ↳ How many numbers hold a value.
  └─> AttributesService.countOf(slug: string): Promise<null | number> [projects/enumerrans/enumerrans-api/src/modules/attributes/attributes.service.ts:193]
     ↳ How many numbers hold a value; null for a root or an attribute.
```

**20. `transform(…)`** — depth 2 · orphan-root

```text
🚀 transform(…)(origins: string): string[] [projects/enumerrans/enumerrans-api/src/enumerrans-api.constants.ts:11]
  └─> filter(…)(origin: string): boolean [projects/enumerrans/enumerrans-api/src/enumerrans-api.constants.ts:15]
```

**21. `flatMap(…)`** — depth 2 · orphan-root

```text
🚀 flatMap(…)(…): ({ parents: { order: number; slug: AttributeSlug; }[]; slug: CatalogTagSlug; } | { isFilterable: boolean; parents: { order: number; slug: RootSlug; }[]; slug: AttributeSlug; })[] [projects/enumerrans/enumerrans-api/src/modules/requests/requests.constants.ts:40]
  └─> map(…)(…): { parents: { order: number; slug: AttributeSlug; }[]; slug: CatalogTagSlug; } [projects/enumerrans/enumerrans-api/src/modules/requests/requests.constants.ts:48]
```

**22. `bootstrap`** — depth 2 · orphan-root

```text
🚀 bootstrap(): Promise<void> [projects/enumerrans/enumerrans-api/src/enumerrans-api.ts:16]
   ↳ Bootstraps the NestJS GraphQL API application.
  └─> CorsService.getOptions(origins: string[], options?: Pick<CorsOptions, "maxAge">): CorsOptions [projects/common/interface/src/modules/cors/cors.service.ts:26]
     ↳ CORS options for the allowed origins: `*` allows all, an empty list none. `maxAge` is a preflight's lifetime in seconds.
```

</details>

### Breadth

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `NumbersService.guarded(…)` | 8 | `RequestsService.toQueryRequest`, `NumbersService.selectionOf`, `LevelsService.page`, `NumbersQueryService.compileNumbers`, `AnalyticalIngestService.query`, `NumbersService.flatMap(…)`, `NumbersService.rowsOf`, `NumbersQueryService.totalOf` | `projects/enumerrans/enumerrans-api/src/modules/numbers/numbers.service.ts:118` |
| `NumbersCheckService.checkCondition` | 7 | `NumbersCheckService.find(…)`, `NumbersCheckService.checkBuckets`, `NumbersCheckService.valuesOf`, `NumbersCheckService.checkListed`, `NumbersCheckService.some(…)`, `NumbersCheckService.checkNumbers`, `NumbersCheckService.refusalOf` | `projects/enumerrans/enumerrans-api/src/modules/numbers-query/modules/numbers-check/numbers-check.service.ts:62` |
| `NumbersQueryService.compileLevel` | 7 | `NumbersCheckService.check`, `NumbersQueryService.emptyLevel`, `NumbersMapService.mapOf`, `QuerySqlLevelService.compileLevel`, `NumbersQueryService.map(…)`, `RequestsService.metricsOf`, `NumbersQueryService.map(…)` | `projects/enumerrans/enumerrans-api/src/modules/numbers-query/numbers-query.service.ts:59` |

<details>
<summary>118 more callables</summary>

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `NumbersMapService.storageOf` | 6 | `NumbersMapService.find(…)`, `NumbersMapService.bucketStorage`, `NumbersMapService.fieldStorage`, `NumbersMapService.find(…)`, `NumbersMapService.valuesStorage`, `RequestsService.fieldOf` | `projects/enumerrans/enumerrans-api/src/modules/numbers-query/modules/numbers-map/numbers-map.service.ts:149` |
| `NumbersService.rowsOf` | 6 | `NumbersService.fieldsOf`, `NumbersService.tagsOf`, `NumbersService.map(…)`, `NumbersService.tagRowsOf`, `NumbersService.map(…)`, `NumbersService.flatMap(…)` | `projects/enumerrans/enumerrans-api/src/modules/numbers/numbers.service.ts:163` |
| `NumbersCheckService.check` | 5 | `NumbersCheckService.checkFilter`, `NumbersCheckService.checkHeading`, `NumbersCheckService.checkLevel`, `RequestsService.metricsOf`, `NumbersCheckService.sortsOf` | `projects/enumerrans/enumerrans-api/src/modules/numbers-query/modules/numbers-check/numbers-check.service.ts:191` |
| `NumbersCheckService.checkHeading` | 5 | `NumbersCheckService.find(…)`, `NumbersCheckService.checkBuckets`, `NumbersCheckService.valuesOf`, `NumbersCheckService.notGroupable`, `NumbersCheckService.checkListed` | `projects/enumerrans/enumerrans-api/src/modules/numbers-query/modules/numbers-check/numbers-check.service.ts:224` |
| `LevelsService.page` | 5 | `NumbersQueryService.compileLevel`, `AnalyticalIngestService.query`, `LevelsService.headingsOf`, `RequestsService.metricsOf`, `NumbersQueryService.totalOf` | `projects/enumerrans/enumerrans-api/src/modules/levels/levels.service.ts:99` |
| `NumberService.guarded(…)` | 5 | `NumbersService.rowsOf`, `RequestsService.notFound`, `NumberService.sequence`, `NumberService.divisors`, `NumberService.partnersOf` | `projects/enumerrans/enumerrans-api/src/modules/number/number.service.ts:74` |
| `RequestsService.asLevels` | 4 | `RequestsService.present`, `RequestsService.map(…)`, `QueryRootsService.expandRoots`, `RequestsService.map(…)` | `projects/enumerrans/enumerrans-api/src/modules/requests/requests.service.ts:49` |
| `NumbersMapService.bucketRankSql` | 4 | `NumbersMapService.columnOf`, `NumbersMapService.map(…)`, `NumbersMapService.isFractional`, `NumbersMapService.dividedSql` | `projects/enumerrans/enumerrans-api/src/modules/numbers-query/modules/numbers-map/numbers-map.service.ts:178` |
| `NumbersCheckService.refusalOf` | 4 | `RequestsService.isKnown`, `RequestsService.notFound`, `NumbersCheckService.map(…)`, `NumbersCheckService.filter(…)` | `projects/enumerrans/enumerrans-api/src/modules/numbers-query/modules/numbers-check/numbers-check.service.ts:140` |
| `NumbersQueryService.compileNumbers` | 4 | `NumbersCheckService.check`, `QuerySqlPageService.compilePage`, `NumbersQueryService.map(…)`, `NumbersMapService.mapOf` | `projects/enumerrans/enumerrans-api/src/modules/numbers-query/numbers-query.service.ts:92` |
| `LevelsService.labelsOf` | 4 | `LevelsService.find(…)`, `LevelsService.map(…)`, `LevelsService.filter(…)`, `BucketsService.bucketNameOf` | `projects/enumerrans/enumerrans-api/src/modules/levels/levels.service.ts:45` |
| `RequestsService.map(…)` | 3 | `RequestsService.find(…)`, `RequestsService.isKnown`, `RequestsService.notFound` | `projects/enumerrans/enumerrans-api/src/modules/requests/requests.service.ts:160` |
| `RequestsService.toQueryRequest` | 3 | `RequestsService.asLevels`, `RequestsService.statementRequestOf`, `RequestsService.present` | `projects/enumerrans/enumerrans-api/src/modules/requests/requests.service.ts:184` |
| `NumbersPagingService.page` | 3 | `NumbersPagingService.bucketingOf`, `QuerySqlBinder.bind`, `NumbersPagingService.map(…)` | `projects/enumerrans/enumerrans-api/src/modules/numbers-query/modules/numbers-paging/numbers-paging.service.ts:72` |
| `FractionService.compareSql` | 3 | `FractionService.smallestFractionAtLeast`, `FractionService.largestFractionAtMost`, `QuerySqlBinder.bind` | `projects/enumerrans/enumerrans-api/src/modules/numbers-query/modules/numbers-map/modules/fraction/fraction.service.ts:79` |
| `NumbersMapService.carriedTagsOf` | 3 | `childrenOf`, `NumbersMapService.flatMap(…)`, `NumbersMapService.enabledChildrenOf` | `projects/enumerrans/enumerrans-api/src/modules/numbers-query/modules/numbers-map/numbers-map.service.ts:236` |
| `NumbersMapService.metricOf` | 3 | `NumbersMapService.flatMap(…)`, `NumbersMapService.measuresReadBy`, `NumbersMapService.metricSql` | `projects/enumerrans/enumerrans-api/src/modules/numbers-query/modules/numbers-map/numbers-map.service.ts:294` |
| `NumbersCheckService.checkSort` | 3 | `NumbersCheckService.some(…)`, `RequestsService.isKnown`, `RequestsService.notFound` | `projects/enumerrans/enumerrans-api/src/modules/numbers-query/modules/numbers-check/numbers-check.service.ts:123` |
| `NumbersCheckService.sortsOf` | 3 | `NumbersCheckService.filter(…)`, `NumbersCheckService.filter(…)`, `NumbersCheckService.checkSort` | `projects/enumerrans/enumerrans-api/src/modules/numbers-query/modules/numbers-check/numbers-check.service.ts:156` |
| `NumbersCheckService.checkLevel` | 3 | `NumbersCheckService.some(…)`, `NumbersCheckService.valuesOf`, `NumbersCheckService.notGroupable` | `projects/enumerrans/enumerrans-api/src/modules/numbers-query/modules/numbers-check/numbers-check.service.ts:240` |
| `map(…)` | 3 | `rowOf`, `flatMap(…)`, `map(…)` | `projects/enumerrans/enumerrans-api/src/modules/attributes/attributes.constants.ts:57` |
| `AttributesService.bucketValues` | 3 | `AnalyticalIngestService.query`, `AttributesService.bucketsSql`, `AttributesService.map(…)` | `projects/enumerrans/enumerrans-api/src/modules/attributes/attributes.service.ts:85` |
| `AttributesService.map(…)` | 3 | `AttributesService.filter(…)`, `AttributesService.map(…)`, `LevelsService.headingsOf` | `projects/enumerrans/enumerrans-api/src/modules/attributes/attributes.service.ts:98` |
| `AttributesService.findAll` | 3 | `AttributesService.map(…)`, `AttributesService.map(…)`, `AttributesService.map(…)` | `projects/enumerrans/enumerrans-api/src/modules/attributes/attributes.service.ts:202` |
| `NumbersService.fieldsOf` | 3 | `NumbersService.some(…)`, `RequestsService.notFound`, `NumbersService.filter(…)` | `projects/enumerrans/enumerrans-api/src/modules/numbers/numbers.service.ts:82` |
| `NumbersService.flatMap(…)` | 3 | `NumbersService.fieldValuesOf`, `NumbersService.map(…)`, `NumbersService.filter(…)` | `projects/enumerrans/enumerrans-api/src/modules/numbers/numbers.service.ts:178` |
| `NumbersService.selectionOf` | 3 | `NumbersService.find(…)`, `RequestsService.isKnown`, `RequestsService.notFound` | `projects/enumerrans/enumerrans-api/src/modules/numbers/numbers.service.ts:199` |
| `NumbersService.tagsOf` | 3 | `NumbersService.map(…)`, `NumbersService.flatMap(…)`, `NumbersService.filter(…)` | `projects/enumerrans/enumerrans-api/src/modules/numbers/numbers.service.ts:229` |
| `transform(…)` | 2 | `filter(…)`, `map(…)` | `projects/enumerrans/enumerrans-api/src/enumerrans-api.constants.ts:11` |
| `RequestsService.statementRequestOf` | 2 | `RequestsService.present`, `QueryRootsService.expandRootFilters` | `projects/enumerrans/enumerrans-api/src/modules/requests/requests.service.ts:92` |
| `RequestsService.fieldOf` | 2 | `RequestsService.find(…)`, `RequestsService.notFound` | `projects/enumerrans/enumerrans-api/src/modules/requests/requests.service.ts:120` |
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
| `LevelsService.flatMap(…)` | 2 | `LevelsService.map(…)`, `LevelsService.labelsOf` | `projects/enumerrans/enumerrans-api/src/modules/levels/levels.service.ts:74` |
| `map(…)` | 2 | `flatMap(…)`, `rowOf` | `projects/enumerrans/enumerrans-api/src/modules/attributes/attributes.constants.ts:110` |
| `AttributesService.map(…)` | 2 | `NumbersMapService.bucketSlugSql`, `NumbersMapService.bucketRankSql` | `projects/enumerrans/enumerrans-api/src/modules/attributes/attributes.service.ts:76` |
| `AttributesService.anonymous` | 2 | `AttributesService.snapshot`, `AttributesService.catch(…)` | `projects/enumerrans/enumerrans-api/src/modules/attributes/attributes.service.ts:123` |
| `AttributesService.snapshot` | 2 | `AttributesService.finally(…)`, `AnalyticalIngestService.readSnapshot` | `projects/enumerrans/enumerrans-api/src/modules/attributes/attributes.service.ts:143` |
| `AttributesService.tagCounts` | 2 | `AnalyticalIngestService.query`, `AttributesService.tagCountsSql` | `projects/enumerrans/enumerrans-api/src/modules/attributes/attributes.service.ts:154` |
| `AttributesService.isDisabled` | 2 | `NumbersMapService.isEnabled`, `AttributesService.countOf` | `projects/enumerrans/enumerrans-api/src/modules/attributes/attributes.service.ts:237` |
| `NumbersService.numbers` | 2 | `NumbersService.guarded(…)`, `RequestsService.guarded` | `projects/enumerrans/enumerrans-api/src/modules/numbers/numbers.service.ts:114` |
| `NumbersService.map(…)` | 2 | `NumbersService.find(…)`, `RequestsService.notFound` | `projects/enumerrans/enumerrans-api/src/modules/numbers/numbers.service.ts:230` |
| `NumberService.divisors` | 2 | `NumberService.toSorted(…)`, `NumberService.map(…)` | `projects/enumerrans/enumerrans-api/src/modules/number/number.service.ts:32` |
| `NumberService.number` | 2 | `NumberService.guarded(…)`, `RequestsService.guarded` | `projects/enumerrans/enumerrans-api/src/modules/number/number.service.ts:73` |
| `bootstrap` | 2 | `CorsService.getOptions`, `registerShutdownHandler(…)` | `projects/enumerrans/enumerrans-api/src/enumerrans-api.ts:16` |
| `flatMap(…)` | 1 | `map(…)` | `projects/enumerrans/enumerrans-api/src/modules/requests/requests.constants.ts:40` |
| `RequestsService.map(…)` | 1 | `RequestsService.levelOf` | `projects/enumerrans/enumerrans-api/src/modules/requests/requests.service.ts:60` |
| `RequestsService.map(…)` | 1 | `RequestsService.headingAt` | `projects/enumerrans/enumerrans-api/src/modules/requests/requests.service.ts:65` |
| `RequestsService.headingAt` | 1 | `RequestsService.levelOf` | `projects/enumerrans/enumerrans-api/src/modules/requests/requests.service.ts:71` |
| `RequestsService.levelOf` | 1 | `RequestsService.find(…)` | `projects/enumerrans/enumerrans-api/src/modules/requests/requests.service.ts:78` |
| `RequestsService.guarded` | 1 | `RequestsService.map(…)` | `projects/enumerrans/enumerrans-api/src/modules/requests/requests.service.ts:131` |
| `RequestsService.isKnown` | 1 | `RequestsService.some(…)` | `projects/enumerrans/enumerrans-api/src/modules/requests/requests.service.ts:152` |
| `RequestsService.some(…)` | 1 | `RequestsService.some(…)` | `projects/enumerrans/enumerrans-api/src/modules/requests/requests.service.ts:153` |
| `RequestsService.metricsOf` | 1 | `RequestsService.map(…)` | `projects/enumerrans/enumerrans-api/src/modules/requests/requests.service.ts:159` |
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
| `NumbersCheckService.checkFilter` | 1 | `NumbersCheckService.checkCondition` | `projects/enumerrans/enumerrans-api/src/modules/numbers-query/modules/numbers-check/numbers-check.service.ts:210` |
| `NumbersQueryService.emptyLevel` | 1 | `NumbersQueryService.map(…)` | `projects/enumerrans/enumerrans-api/src/modules/numbers-query/numbers-query.service.ts:40` |
| `NumbersQueryService.map(…)` | 1 | `NumbersMapService.metricOf` | `projects/enumerrans/enumerrans-api/src/modules/numbers-query/numbers-query.service.ts:76` |
| `NumbersQueryService.map(…)` | 1 | `NumbersQueryService.headingOf` | `projects/enumerrans/enumerrans-api/src/modules/numbers-query/numbers-query.service.ts:79` |
| `NumbersQueryService.map(…)` | 1 | `NumbersQueryService.headingOf` | `projects/enumerrans/enumerrans-api/src/modules/numbers-query/numbers-query.service.ts:103` |
| `NumbersQueryService.totalOf` | 1 | `NumbersQueryService.map(…)` | `projects/enumerrans/enumerrans-api/src/modules/numbers-query/numbers-query.service.ts:121` |
| `LevelsService.headingsOf` | 1 | `LevelsService.flatMap(…)` | `projects/enumerrans/enumerrans-api/src/modules/levels/levels.service.ts:69` |
| `LevelsService.map(…)` | 1 | `LevelsService.map(…)` | `projects/enumerrans/enumerrans-api/src/modules/levels/levels.service.ts:79` |
| `oeisOf` | 1 | `find(…)` | `projects/enumerrans/enumerrans-api/src/modules/attributes/attributes.constants.ts:25` |
| `rowOf` | 1 | `oeisOf` | `projects/enumerrans/enumerrans-api/src/modules/attributes/attributes.constants.ts:30` |
| `flatMap(…)` | 1 | `filter(…)` | `projects/enumerrans/enumerrans-api/src/modules/attributes/attributes.constants.ts:72` |
| `map(…)` | 1 | `rowOf` | `projects/enumerrans/enumerrans-api/src/modules/attributes/attributes.constants.ts:108` |
| `AttributesService.perSnapshot(…)` | 1 | `AttributesService.bucketValues` | `projects/enumerrans/enumerrans-api/src/modules/attributes/attributes.service.ts:61` |
| `AttributesService.perSnapshot(…)` | 1 | `AttributesService.tagCounts` | `projects/enumerrans/enumerrans-api/src/modules/attributes/attributes.service.ts:64` |
| `AttributesService.bucketsSql` | 1 | `AttributesService.map(…)` | `projects/enumerrans/enumerrans-api/src/modules/attributes/attributes.service.ts:74` |
| `AttributesService.tagCountsSql` | 1 | `AttributesService.map(…)` | `projects/enumerrans/enumerrans-api/src/modules/attributes/attributes.service.ts:166` |
| `AttributesService.map(…)` | 1 | `NumbersMapService.tagColumnOf` | `projects/enumerrans/enumerrans-api/src/modules/attributes/attributes.service.ts:168` |
| `AttributesService.bucketed` | 1 | `AttributesService.map(…)` | `projects/enumerrans/enumerrans-api/src/modules/attributes/attributes.service.ts:179` |
| `AttributesResolver.attributes` | 1 | `AttributesService.findAll` | `projects/enumerrans/enumerrans-api/src/modules/attributes/attributes.resolver.ts:28` |
| `AttributesResolver.count` | 1 | `AttributesService.countOf` | `projects/enumerrans/enumerrans-api/src/modules/attributes/attributes.resolver.ts:42` |
| `AttributesResolver.groupingSteps` | 1 | `AttributesService.bucketed` | `projects/enumerrans/enumerrans-api/src/modules/attributes/attributes.resolver.ts:50` |
| `AttributesResolver.isDisabled` | 1 | `AttributesService.isDisabled` | `projects/enumerrans/enumerrans-api/src/modules/attributes/attributes.resolver.ts:58` |
| `NumbersService.fieldValuesOf` | 1 | `NumbersService.map(…)` | `projects/enumerrans/enumerrans-api/src/modules/numbers/numbers.service.ts:99` |
| `NumbersService.flatMap(…)` | 1 | `childrenOf` | `projects/enumerrans/enumerrans-api/src/modules/numbers/numbers.service.ts:241` |
| `NumbersResolver.numbers` | 1 | `NumbersService.numbers` | `projects/enumerrans/enumerrans-api/src/modules/numbers/numbers.resolver.ts:22` |
| `NumberService.sequence` | 1 | `NumberService.sequenceOf` | `projects/enumerrans/enumerrans-api/src/modules/number/number.service.ts:48` |
| `NumberService.partnersOf` | 1 | `NumberService.filter(…)` | `projects/enumerrans/enumerrans-api/src/modules/number/number.service.ts:98` |
| `NumberResolver.number` | 1 | `NumberService.number` | `projects/enumerrans/enumerrans-api/src/modules/number/number.resolver.ts:20` |

</details>
<!-- callidescope:end -->
