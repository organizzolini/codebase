<!-- callidescope:start -->

## 🔬 Callidescope

Call stacks traced through `projects/enumerrans/enumerrans-cli`, deepest first. Each frame shows what it takes, what it returns, and what its documentation says.

| Measure | Value |
| --- | --- |
| Callables | 71 |
| Files | 22 |
| Calls traced | 87 |
| Call stacks | 2 |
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

**1. `IngestCommand.run`** — depth 15 · decorated-method

```text
🚀 IngestCommand.run(_passedParameters: string[], options?: { max?: number; }): Promise<void> [projects/enumerrans/enumerrans-cli/src/modules/ingest/ingest.command.ts:54]
   ↳ Ingests every number up to `--max`, or the default.
  └─> IngestService.ingest(maximum: number): Promise<void> [projects/enumerrans/enumerrans-cli/src/modules/ingest/ingest.service.ts:37]
     ↳ Brings the catalog, numbers, tags and edges up to `maximum` in one transaction.
    └─> IngestService.transaction(…)(manager: EntityManager): Promise<void> [projects/enumerrans/enumerrans-cli/src/modules/ingest/ingest.service.ts:42]
      └─> NumbersIngestService.write(…): Promise<void> [projects/enumerrans/enumerrans-cli/src/modules/ingest/modules/numbers-ingest/numbers-ingest.service.ts:265]
         ↳ Makes the numbers, tags and edges match `source`, without blocking readers.
        └─> NumbersIngestService.chunkStatements(…): Statement[] [projects/enumerrans/enumerrans-cli/src/modules/ingest/modules/numbers-ingest/numbers-ingest.service.ts:55]
           ↳ The statements that write the numbers `first` to `last`, parents first.
          └─> NumbersIngestService.numberRows(source: NumberSource, first: number, last: number): NumberRows [projects/enumerrans/enumerrans-cli/src/modules/ingest/modules/numbers-ingest/numbers-ingest.service.ts:202]
             ↳ The numbers from `first` to `last`, with their tags and edges.
            └─> NumbersIngestService.ingestedNumber(value: number, source: NumberSource): IngestedNumber [projects/enumerrans/enumerrans-cli/src/modules/ingest/modules/numbers-ingest/numbers-ingest.service.ts:148]
               ↳ The row and tags of the number `value`, read from the source's tables.
              └─> ClassifyService.classify(n: bigint, context: RangeContext): ReadonlySet<TagSlug> [projects/enumerrans/enumerrans-core/src/modules/classify/classify.service.ts:307]
                 ↳ Tags n carries, read from the tables. Throws a RangeError outside 1..max or above 1,000,000.
                └─> ClassifyService.divisorSumTags(value: number, context: RangeContext): TagSlug[] [projects/enumerrans/enumerrans-core/src/modules/classify/classify.service.ts:123]
                   ↳ Tags read from the divisor sum sigma(n): abundance, perfection, identities and quasi-perfection.
                  └─> ClassifyService.identityTags(value: number, context: RangeContext): TagSlug[] [projects/enumerrans/enumerrans-core/src/modules/classify/classify.service.ts:150]
                     ↳ Tags for the identities: almost, quasi, harmonic, sublime and unitary perfect.
                    └─> ClassifyService.isPerfectNumber(value: number, context: RangeContext): boolean [projects/enumerrans/enumerrans-core/src/modules/classify/classify.service.ts:175]
                       ↳ Whether a number, in the tables or past them, has the divisor sum of a perfect one.
                      └─> DivisorsService.divisorSum(n: bigint, variant?: DivisorVariant): bigint [projects/enumerrans/enumerrans-core/src/modules/divisors/divisors.service.ts:93]
                         ↳ Sum of the variant's divisors of n: sigma(n) for ordinary. Throws a RangeError for n < 1.
                        └─> DivisorsService.factorize(n: bigint): ReadonlyMap<bigint, number> [projects/enumerrans/enumerrans-core/src/modules/divisors/divisors.service.ts:106]
                           ↳ Prime exponents of n, by trial division up to its square root. Throws a RangeError for n < 1.
                          └─> DivisorsService.factorizeNumber(value: number): Map<bigint, number> [projects/enumerrans/enumerrans-core/src/modules/divisors/divisors.service.ts:49]
                             ↳ Prime exponents of a Number below 2^53, by trial division by 2, 3, then 6k ± 1.
                            └─> DivisorsService.divideOut(prime: number): void [projects/enumerrans/enumerrans-core/src/modules/divisors/divisors.service.ts:52]
```

**2. `main`** — depth 2 · module-bootstrap

```text
🚀 main(): Promise<void> [projects/enumerrans/enumerrans-cli/src/enumerrans-cli.main.ts:8]
   ↳ Bootstraps the enumerrans command line through `nest-commander`, with pino logging.
  └─> createCommandFactoryOptions(…): Readonly<CommandFactoryRunOptions> [projects/enumerrans/enumerrans-cli/src/enumerrans-cli.constants.ts:12]
     ↳ Builds the options for `CommandFactory.run`, creating the logger when called.
```

### Breadth

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `CatalogIngestService.writeTags` | 8 | `CatalogIngestService.map(…)`, `CatalogIngestService.map(…)`, `CatalogIngestService.idsBySlug`, `CatalogIngestService.flatMap(…)`, `CatalogIngestService.syncPairs`, `CatalogIngestService.map(…)`, `CatalogIngestService.flatMap(…)`, `CatalogIngestService.map(…)` | `projects/enumerrans/enumerrans-cli/src/modules/ingest/modules/catalog-ingest/catalog-ingest.service.ts:200` |
| `CatalogIngestService.writeExpressions` | 7 | `CatalogIngestService.map(…)`, `CatalogIngestService.allExpressionNodes`, `CatalogIngestService.requireId`, `CatalogIngestService.map(…)`, `CatalogIngestService.toSorted(…)`, `CatalogIngestService.filter(…)`, `CatalogIngestService.map(…)` | `projects/enumerrans/enumerrans-cli/src/modules/ingest/modules/catalog-ingest/catalog-ingest.service.ts:94` |
| `NumbersIngestService.ingestedNumber` | 6 | `NumbersIngestService.valueAt`, `NumbersIngestService.gcd`, `SequencesService.sequenceFateOf`, `SievesService.primeDivisors`, `ClassifyService.classify`, `FriendlinessService.friendliness` | `projects/enumerrans/enumerrans-cli/src/modules/ingest/modules/numbers-ingest/numbers-ingest.service.ts:148` |

<details>
<summary>30 more callables</summary>

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `CatalogIngestService.write` | 5 | `CatalogIngestService.writeOeis`, `CatalogIngestService.writeTags`, `CatalogIngestService.writeMeasures`, `CatalogIngestService.writeMetrics`, `CatalogIngestService.idsBySlug` | `projects/enumerrans/enumerrans-cli/src/modules/ingest/modules/catalog-ingest/catalog-ingest.service.ts:297` |
| `NumbersIngestService.syncChunkSql` | 5 | `NumbersIngestService.map(…)`, `NumbersIngestService.map(…)`, `NumbersIngestService.map(…)`, `NumbersIngestService.filter(…)`, `NumbersIngestService.map(…)` | `projects/enumerrans/enumerrans-cli/src/modules/ingest/modules/numbers-ingest/numbers-ingest.service.ts:238` |
| `CatalogIngestService.writeMetrics` | 4 | `CatalogIngestService.map(…)`, `CatalogIngestService.idsBySlug`, `CatalogIngestService.writeExpressions`, `CatalogIngestService.requireId` | `projects/enumerrans/enumerrans-cli/src/modules/ingest/modules/catalog-ingest/catalog-ingest.service.ts:154` |
| `NumbersIngestService.chunkStatements` | 4 | `NumbersIngestService.numberRows`, `NumbersIngestService.syncStatement`, `NumbersIngestService.map(…)`, `NumbersIngestService.numberTagsOf` | `projects/enumerrans/enumerrans-cli/src/modules/ingest/modules/numbers-ingest/numbers-ingest.service.ts:55` |
| `NumbersIngestService.aliquotEdgesOf` | 3 | `NumbersIngestService.valueAt`, `NumbersIngestService.map(…)`, `NumbersIngestService.filter(…)` | `projects/enumerrans/enumerrans-cli/src/modules/ingest/modules/numbers-ingest/numbers-ingest.service.ts:112` |
| `NumbersIngestService.numberRows` | 3 | `NumbersIngestService.ingestedNumber`, `NumbersIngestService.divisorEdgesOf`, `NumbersIngestService.aliquotEdgesOf` | `projects/enumerrans/enumerrans-cli/src/modules/ingest/modules/numbers-ingest/numbers-ingest.service.ts:202` |
| `CatalogIngestService.syncPairs` | 2 | `CatalogIngestService.map(…)`, `CatalogIngestService.map(…)` | `projects/enumerrans/enumerrans-cli/src/modules/ingest/modules/catalog-ingest/catalog-ingest.service.ts:66` |
| `NumbersIngestService.syncStatement` | 2 | `NumbersIngestService.map(…)`, `NumbersIngestService.syncChunkSql` | `projects/enumerrans/enumerrans-cli/src/modules/ingest/modules/numbers-ingest/numbers-ingest.service.ts:84` |
| `NumbersIngestService.compute` | 2 | `SequencesService.sequenceFates`, `ClassifyService.createRangeContext` | `projects/enumerrans/enumerrans-cli/src/modules/ingest/modules/numbers-ingest/numbers-ingest.service.ts:129` |
| `NumbersIngestService.divisorEdgesOf` | 2 | `NumbersIngestService.map(…)`, `SievesService.primeDivisors` | `projects/enumerrans/enumerrans-cli/src/modules/ingest/modules/numbers-ingest/numbers-ingest.service.ts:138` |
| `IngestService.ingest` | 2 | `NumbersIngestService.compute`, `IngestService.transaction(…)` | `projects/enumerrans/enumerrans-cli/src/modules/ingest/ingest.service.ts:37` |
| `IngestService.transaction(…)` | 2 | `CatalogIngestService.write`, `NumbersIngestService.write` | `projects/enumerrans/enumerrans-cli/src/modules/ingest/ingest.service.ts:42` |
| `CatalogIngestService.idsBySlug` | 1 | `CatalogIngestService.map(…)` | `projects/enumerrans/enumerrans-cli/src/modules/ingest/modules/catalog-ingest/catalog-ingest.service.ts:41` |
| `CatalogIngestService.writeMeasures` | 1 | `CatalogIngestService.map(…)` | `projects/enumerrans/enumerrans-cli/src/modules/ingest/modules/catalog-ingest/catalog-ingest.service.ts:134` |
| `CatalogIngestService.writeOeis` | 1 | `CatalogIngestService.map(…)` | `projects/enumerrans/enumerrans-cli/src/modules/ingest/modules/catalog-ingest/catalog-ingest.service.ts:183` |
| `CatalogIngestService.flatMap(…)` | 1 | `CatalogIngestService.map(…)` | `projects/enumerrans/enumerrans-cli/src/modules/ingest/modules/catalog-ingest/catalog-ingest.service.ts:214` |
| `CatalogIngestService.map(…)` | 1 | `CatalogIngestService.requireId` | `projects/enumerrans/enumerrans-cli/src/modules/ingest/modules/catalog-ingest/catalog-ingest.service.ts:215` |
| `CatalogIngestService.flatMap(…)` | 1 | `CatalogIngestService.map(…)` | `projects/enumerrans/enumerrans-cli/src/modules/ingest/modules/catalog-ingest/catalog-ingest.service.ts:227` |
| `CatalogIngestService.map(…)` | 1 | `CatalogIngestService.requireId` | `projects/enumerrans/enumerrans-cli/src/modules/ingest/modules/catalog-ingest/catalog-ingest.service.ts:228` |
| `CatalogIngestService.allExpressionNodes` | 1 | `CatalogIngestService.flatMap(…)` | `projects/enumerrans/enumerrans-cli/src/modules/ingest/modules/catalog-ingest/catalog-ingest.service.ts:243` |
| `CatalogIngestService.flatMap(…)` | 1 | `CatalogIngestService.expressionNodesOf` | `projects/enumerrans/enumerrans-cli/src/modules/ingest/modules/catalog-ingest/catalog-ingest.service.ts:244` |
| `CatalogIngestService.expressionNodesOf` | 1 | `CatalogIngestService.visit` | `projects/enumerrans/enumerrans-cli/src/modules/ingest/modules/catalog-ingest/catalog-ingest.service.ts:248` |
| `CatalogIngestService.visit` | 1 | `CatalogIngestService.forEach(…)` | `projects/enumerrans/enumerrans-cli/src/modules/ingest/modules/catalog-ingest/catalog-ingest.service.ts:250` |
| `CatalogIngestService.forEach(…)` | 1 | `CatalogIngestService.visit` | `projects/enumerrans/enumerrans-cli/src/modules/ingest/modules/catalog-ingest/catalog-ingest.service.ts:277` |
| `NumbersIngestService.map(…)` | 1 | `NumbersIngestService.map(…)` | `projects/enumerrans/enumerrans-cli/src/modules/ingest/modules/numbers-ingest/numbers-ingest.service.ts:89` |
| `NumbersIngestService.numberTagsOf` | 1 | `NumbersIngestService.flatMap(…)` | `projects/enumerrans/enumerrans-cli/src/modules/ingest/modules/numbers-ingest/numbers-ingest.service.ts:221` |
| `NumbersIngestService.flatMap(…)` | 1 | `NumbersIngestService.map(…)` | `projects/enumerrans/enumerrans-cli/src/modules/ingest/modules/numbers-ingest/numbers-ingest.service.ts:225` |
| `NumbersIngestService.write` | 1 | `NumbersIngestService.chunkStatements` | `projects/enumerrans/enumerrans-cli/src/modules/ingest/modules/numbers-ingest/numbers-ingest.service.ts:265` |
| `IngestCommand.run` | 1 | `IngestService.ingest` | `projects/enumerrans/enumerrans-cli/src/modules/ingest/ingest.command.ts:54` |
| `main` | 1 | `createCommandFactoryOptions` | `projects/enumerrans/enumerrans-cli/src/enumerrans-cli.main.ts:8` |

</details>
<!-- callidescope:end -->
