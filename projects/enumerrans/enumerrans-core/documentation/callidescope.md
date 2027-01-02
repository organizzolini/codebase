<!-- callidescope:start -->

## 🔬 Callidescope

Call stacks traced through `projects/enumerrans/enumerrans-core`, deepest first. Each frame shows what it takes, what it returns, and what its documentation says.

| Measure | Value |
| --- | --- |
| Callables | 101 |
| Files | 46 |
| Calls traced | 134 |
| Call stacks | 19 |
| Deepest stack | 8 |
| Stacks through recursion | 0 |
| Unfollowable calls | 0 |

### Limits

What this project is judged against, as declared in its own `callidescope.config.ts`.

| Limit | Value |
| --- | --- |
| `maximumCallableDepth` | 17 |
| `maximumCallableBreadth` | 8 |

### Call stacks (depth)

**1. `ClassifyService.classify`** — depth 8 · exported

```text
🚀 ClassifyService.classify(n: bigint, context: RangeContext): ReadonlySet<TagSlug> [projects/enumerrans/enumerrans-core/src/modules/classify/classify.service.ts:302]
   ↳ Tags n carries, read from the tables. Throws a RangeError outside 1..max or above 9,999,999.
  └─> ClassifyService.divisorSumTags(value: number, context: RangeContext): TagSlug[] [projects/enumerrans/enumerrans-core/src/modules/classify/classify.service.ts:124]
     ↳ Tags read from the divisor sum sigma(n): abundance, perfection, identities and quasi-perfection.
    └─> ClassifyService.identityTags(value: number, context: RangeContext): TagSlug[] [projects/enumerrans/enumerrans-core/src/modules/classify/classify.service.ts:151]
       ↳ Tags for the identities: almost, quasi, harmonic, sublime and unitary perfect.
      └─> ClassifyService.isPerfectNumber(value: number, context: RangeContext): boolean [projects/enumerrans/enumerrans-core/src/modules/classify/classify.service.ts:176]
         ↳ Whether a number, in the tables or past them, has the divisor sum of a perfect one.
        └─> DivisorsService.divisorSum(n: bigint, variant?: DivisorVariant): bigint [projects/enumerrans/enumerrans-core/src/modules/divisors/divisors.service.ts:93]
           ↳ Sum of the variant's divisors of n: sigma(n) for ordinary. Throws a RangeError for n < 1.
          └─> DivisorsService.factorize(n: bigint): ReadonlyMap<bigint, number> [projects/enumerrans/enumerrans-core/src/modules/divisors/divisors.service.ts:106]
             ↳ Prime exponents of n, by trial division up to its square root. Throws a RangeError for n < 1.
            └─> DivisorsService.factorizeNumber(value: number): Map<bigint, number> [projects/enumerrans/enumerrans-core/src/modules/divisors/divisors.service.ts:49]
               ↳ Prime exponents of a Number below 2^53, by trial division by 2, 3, then 6k ± 1.
              └─> DivisorsService.divideOut(prime: number): void [projects/enumerrans/enumerrans-core/src/modules/divisors/divisors.service.ts:52]
```

**2. `ClassifyService.createRangeContext`** — depth 7 · exported

```text
🚀 ClassifyService.createRangeContext(maximum: number): RangeContext [projects/enumerrans/enumerrans-core/src/modules/classify/classify.service.ts:315]
   ↳ Builds the tables for 1..max.
  └─> SievesService.semiPerfectNumbers(sieve: DivisorSieve): Uint8Array [projects/enumerrans/enumerrans-core/src/modules/sieves/sieves.service.ts:212]
     ↳ Flags each n that some of its distinct proper divisors sum to.
    └─> SievesService.isDivisorSubsetSum(n: number, target: number): boolean [projects/enumerrans/enumerrans-core/src/modules/sieves/sieves.service.ts:77]
       ↳ Whether distinct proper divisors of n sum to target, by a bitset of the sums up to it.
      └─> DivisorsService.divisors(n: bigint, variant?: DivisorVariant): bigint[] [projects/enumerrans/enumerrans-core/src/modules/divisors/divisors.service.ts:79]
         ↳ The divisors of n for a variant, ascending. Throws a RangeError for n < 1.
        └─> DivisorsService.factorize(n: bigint): ReadonlyMap<bigint, number> [projects/enumerrans/enumerrans-core/src/modules/divisors/divisors.service.ts:106]
           ↳ Prime exponents of n, by trial division up to its square root. Throws a RangeError for n < 1.
          └─> DivisorsService.factorizeNumber(value: number): Map<bigint, number> [projects/enumerrans/enumerrans-core/src/modules/divisors/divisors.service.ts:49]
             ↳ Prime exponents of a Number below 2^53, by trial division by 2, 3, then 6k ± 1.
            └─> DivisorsService.divideOut(prime: number): void [projects/enumerrans/enumerrans-core/src/modules/divisors/divisors.service.ts:52]
```

**3. `SievesService.semiPerfectNumbers`** — depth 6 · exported

```text
🚀 SievesService.semiPerfectNumbers(sieve: DivisorSieve): Uint8Array [projects/enumerrans/enumerrans-core/src/modules/sieves/sieves.service.ts:212]
   ↳ Flags each n that some of its distinct proper divisors sum to.
  └─> SievesService.isDivisorSubsetSum(n: number, target: number): boolean [projects/enumerrans/enumerrans-core/src/modules/sieves/sieves.service.ts:77]
     ↳ Whether distinct proper divisors of n sum to target, by a bitset of the sums up to it.
    └─> DivisorsService.divisors(n: bigint, variant?: DivisorVariant): bigint[] [projects/enumerrans/enumerrans-core/src/modules/divisors/divisors.service.ts:79]
       ↳ The divisors of n for a variant, ascending. Throws a RangeError for n < 1.
      └─> DivisorsService.factorize(n: bigint): ReadonlyMap<bigint, number> [projects/enumerrans/enumerrans-core/src/modules/divisors/divisors.service.ts:106]
         ↳ Prime exponents of n, by trial division up to its square root. Throws a RangeError for n < 1.
        └─> DivisorsService.factorizeNumber(value: number): Map<bigint, number> [projects/enumerrans/enumerrans-core/src/modules/divisors/divisors.service.ts:49]
           ↳ Prime exponents of a Number below 2^53, by trial division by 2, 3, then 6k ± 1.
          └─> DivisorsService.divideOut(prime: number): void [projects/enumerrans/enumerrans-core/src/modules/divisors/divisors.service.ts:52]
```

<details>
<summary>16 more call stacks</summary>

**4. `FriendlinessService.friendliness`** — depth 6 · exported

```text
🚀 FriendlinessService.friendliness(n: bigint, range: RangeContext): Friendliness [projects/enumerrans/enumerrans-core/src/modules/friendliness/friendliness.service.ts:95]
   ↳ Friendliness of n, with its known result when one exists. Throws a RangeError outside 1 to max.
  └─> FriendlinessService.computeFriendliness(n: bigint, range: RangeContext): Friendliness [projects/enumerrans/enumerrans-core/src/modules/friendliness/friendliness.service.ts:83]
     ↳ Friendliness the range's tables prove, ignoring known results. Throws a RangeError outside 1 to max.
    └─> FriendlinessService.isShared(key: number, range: RangeContext): boolean [projects/enumerrans/enumerrans-core/src/modules/friendliness/friendliness.service.ts:49]
       ↳ Whether two or more m in 1 to max have this abundancy, by binary search.
      └─> FriendlinessService.sortedKeysOf(range: RangeContext): Float64Array [projects/enumerrans/enumerrans-core/src/modules/friendliness/friendliness.service.ts:63]
         ↳ The keys of 1 to max in order, built once per range.
        └─> FriendlinessService.abundancyKey(sigma: number, m: number, maximum: number): number [projects/enumerrans/enumerrans-core/src/modules/friendliness/friendliness.service.ts:31]
           ↳ The reduced fraction sigma / m as one exact number, equal for equal abundancy.
          └─> FriendlinessService.gcd(a: number, b: number): number [projects/enumerrans/enumerrans-core/src/modules/friendliness/friendliness.service.ts:44]
             ↳ The greatest common divisor of two positive integers.
```

**5. `FriendlinessService.computeFriendliness`** — depth 5 · exported

```text
🚀 FriendlinessService.computeFriendliness(n: bigint, range: RangeContext): Friendliness [projects/enumerrans/enumerrans-core/src/modules/friendliness/friendliness.service.ts:83]
   ↳ Friendliness the range's tables prove, ignoring known results. Throws a RangeError outside 1 to max.
  └─> FriendlinessService.isShared(key: number, range: RangeContext): boolean [projects/enumerrans/enumerrans-core/src/modules/friendliness/friendliness.service.ts:49]
     ↳ Whether two or more m in 1 to max have this abundancy, by binary search.
    └─> FriendlinessService.sortedKeysOf(range: RangeContext): Float64Array [projects/enumerrans/enumerrans-core/src/modules/friendliness/friendliness.service.ts:63]
       ↳ The keys of 1 to max in order, built once per range.
      └─> FriendlinessService.abundancyKey(sigma: number, m: number, maximum: number): number [projects/enumerrans/enumerrans-core/src/modules/friendliness/friendliness.service.ts:31]
         ↳ The reduced fraction sigma / m as one exact number, equal for equal abundancy.
        └─> FriendlinessService.gcd(a: number, b: number): number [projects/enumerrans/enumerrans-core/src/modules/friendliness/friendliness.service.ts:44]
           ↳ The greatest common divisor of two positive integers.
```

**6. `SequencesService.sequenceFates`** — depth 5 · exported

```text
🚀 SequencesService.sequenceFates(maximum: number): SequenceFates [projects/enumerrans/enumerrans-core/src/modules/sequences/sequences.service.ts:191]
   ↳ Both kinds' fates for 1 to `maximum`. Throws a RangeError past what the published roots cover.
  └─> SequencesService.fatesOf(kind: SequenceKind, published: ReadonlyMap<number, TagSlug>): FateTable [projects/enumerrans/enumerrans-core/src/modules/sequences/sequences.service.ts:198]
    └─> SequencesService.settle(n: number, walk: SequenceWalk): void [projects/enumerrans/enumerrans-core/src/modules/sequences/sequences.service.ts:111]
       ↳ Walks from n to a known fate, then stores the fate of n and each term on the way.
      └─> SequencesService.knownFate(term: number, walk: SequenceWalk): SequenceFate | undefined [projects/enumerrans/enumerrans-core/src/modules/sequences/sequences.service.ts:68]
         ↳ The fate already decided at a term, if any.
        └─> SequencesService.cycleTag(kind: SequenceKind, holds: "holdsN" | "missesN", size: number): TagSlug [projects/enumerrans/enumerrans-core/src/modules/sequences/sequences.service.ts:57]
           ↳ The tag of a cycle of this size, for a number it holds or misses.
```

**7. `DivisorsService.divisors`** — depth 4 · exported

```text
🚀 DivisorsService.divisors(n: bigint, variant?: DivisorVariant): bigint[] [projects/enumerrans/enumerrans-core/src/modules/divisors/divisors.service.ts:79]
   ↳ The divisors of n for a variant, ascending. Throws a RangeError for n < 1.
  └─> DivisorsService.factorize(n: bigint): ReadonlyMap<bigint, number> [projects/enumerrans/enumerrans-core/src/modules/divisors/divisors.service.ts:106]
     ↳ Prime exponents of n, by trial division up to its square root. Throws a RangeError for n < 1.
    └─> DivisorsService.factorizeNumber(value: number): Map<bigint, number> [projects/enumerrans/enumerrans-core/src/modules/divisors/divisors.service.ts:49]
       ↳ Prime exponents of a Number below 2^53, by trial division by 2, 3, then 6k ± 1.
      └─> DivisorsService.divideOut(prime: number): void [projects/enumerrans/enumerrans-core/src/modules/divisors/divisors.service.ts:52]
```

**8. `DivisorsService.divisorSum`** — depth 4 · exported

```text
🚀 DivisorsService.divisorSum(n: bigint, variant?: DivisorVariant): bigint [projects/enumerrans/enumerrans-core/src/modules/divisors/divisors.service.ts:93]
   ↳ Sum of the variant's divisors of n: sigma(n) for ordinary. Throws a RangeError for n < 1.
  └─> DivisorsService.factorize(n: bigint): ReadonlyMap<bigint, number> [projects/enumerrans/enumerrans-core/src/modules/divisors/divisors.service.ts:106]
     ↳ Prime exponents of n, by trial division up to its square root. Throws a RangeError for n < 1.
    └─> DivisorsService.factorizeNumber(value: number): Map<bigint, number> [projects/enumerrans/enumerrans-core/src/modules/divisors/divisors.service.ts:49]
       ↳ Prime exponents of a Number below 2^53, by trial division by 2, 3, then 6k ± 1.
      └─> DivisorsService.divideOut(prime: number): void [projects/enumerrans/enumerrans-core/src/modules/divisors/divisors.service.ts:52]
```

**9. `BucketsService.bucketNameOf`** — depth 3 · exported

```text
🚀 BucketsService.bucketNameOf(bucket: BucketDefinition, start: string): string | undefined [projects/enumerrans/enumerrans-core/src/modules/catalog/modules/buckets/buckets.service.ts:68]
   ↳ The bucket's heading, or undefined when no bucket starts at `start`.
  └─> BucketsService.bucketBoundsOf(bucket: BucketDefinition, start: string): BucketBounds | undefined [projects/enumerrans/enumerrans-core/src/modules/catalog/modules/buckets/buckets.service.ts:56]
     ↳ The bounds of the bucket at `start`, or undefined when no bucket starts there.
    └─> BucketsService.stepBoundsOf(width: number, start: string): BucketBounds | undefined [projects/enumerrans/enumerrans-core/src/modules/catalog/modules/buckets/buckets.service.ts:36]
       ↳ A step's bounds, counted in whole tenths, since 0.1 has no exact double.
```

**10. `DivisorsService.factorize`** — depth 3 · exported

```text
🚀 DivisorsService.factorize(n: bigint): ReadonlyMap<bigint, number> [projects/enumerrans/enumerrans-core/src/modules/divisors/divisors.service.ts:106]
   ↳ Prime exponents of n, by trial division up to its square root. Throws a RangeError for n < 1.
  └─> DivisorsService.factorizeNumber(value: number): Map<bigint, number> [projects/enumerrans/enumerrans-core/src/modules/divisors/divisors.service.ts:49]
     ↳ Prime exponents of a Number below 2^53, by trial division by 2, 3, then 6k ± 1.
    └─> DivisorsService.divideOut(prime: number): void [projects/enumerrans/enumerrans-core/src/modules/divisors/divisors.service.ts:52]
```

**11. `SievesService.divisorSieve`** — depth 3 · exported

```text
🚀 SievesService.divisorSieve(limit: number): DivisorSieve [projects/enumerrans/enumerrans-core/src/modules/sieves/sieves.service.ts:128]
   ↳ The divisor tables up to limit, each n built from n without its smallest prime.
  └─> SievesService.fillEntry(sieve: DivisorSieve, n: number): void [projects/enumerrans/enumerrans-core/src/modules/sieves/sieves.service.ts:37]
     ↳ Fills n's entry in each table from the entry of n without its smallest prime.
    └─> SievesService.valueAt(table: ArrayLike<number>, index: number): number [projects/enumerrans/enumerrans-core/src/modules/sieves/sieves.service.ts:230]
       ↳ The entry at index of a table that every caller keeps in range.
```

**12. `SievesService.reachedAliquotSums`** — depth 3 · exported

```text
🚀 SievesService.reachedAliquotSums(sieve: DivisorSieve): Uint8Array [projects/enumerrans/enumerrans-core/src/modules/sieves/sieves.service.ts:186]
   ↳ Flags each value some s(m) takes, up to the sieve's limit.
  └─> SievesService.squareDivisorSum(root: number, smallestPrime: Int32Array): number [projects/enumerrans/enumerrans-core/src/modules/sieves/sieves.service.ts:109]
     ↳ sigma(root * root), from the factorization of root.
    └─> SievesService.valueAt(table: ArrayLike<number>, index: number): number [projects/enumerrans/enumerrans-core/src/modules/sieves/sieves.service.ts:230]
       ↳ The entry at index of a table that every caller keeps in range.
```

**13. `BucketsService.bucketBoundsOf`** — depth 2 · exported

```text
🚀 BucketsService.bucketBoundsOf(bucket: BucketDefinition, start: string): BucketBounds | undefined [projects/enumerrans/enumerrans-core/src/modules/catalog/modules/buckets/buckets.service.ts:56]
   ↳ The bounds of the bucket at `start`, or undefined when no bucket starts there.
  └─> BucketsService.stepBoundsOf(width: number, start: string): BucketBounds | undefined [projects/enumerrans/enumerrans-core/src/modules/catalog/modules/buckets/buckets.service.ts:36]
     ↳ A step's bounds, counted in whole tenths, since 0.1 has no exact double.
```

**14. `childrenOf`** — depth 2 · exported

```text
🚀 childrenOf(branch: string): string[] [projects/enumerrans/enumerrans-core/src/modules/catalog/modules/tags/tags.constants.ts:45]
   ↳ The slugs of a tag's direct children, in rank order.
  └─> map(…)({ slug }: TagDefinition): CatalogTagSlug [projects/enumerrans/enumerrans-core/src/modules/catalog/modules/tags/tags.constants.ts:48]
```

**15. `SievesService.primeDivisors`** — depth 2 · exported

```text
🚀 SievesService.primeDivisors(n: number, smallestPrime: Int32Array): number[] [projects/enumerrans/enumerrans-core/src/modules/sieves/sieves.service.ts:166]
   ↳ The distinct primes dividing n, ascending.
  └─> SievesService.valueAt(table: ArrayLike<number>, index: number): number [projects/enumerrans/enumerrans-core/src/modules/sieves/sieves.service.ts:230]
     ↳ The entry at index of a table that every caller keeps in range.
```

**16. `SievesService.primesUpTo`** — depth 2 · exported

```text
🚀 SievesService.primesUpTo(limit: number): Int32Array [projects/enumerrans/enumerrans-core/src/modules/sieves/sieves.service.ts:179]
   ↳ The primes up to limit, ascending.
  └─> SievesService.filter(…)(factor: number, n: number): boolean [projects/enumerrans/enumerrans-core/src/modules/sieves/sieves.service.ts:181]
```

**17. `SequencesService.rootsOfGaps`** — depth 2 · exported

```text
🚀 SequencesService.rootsOfGaps(gaps: string): number[] [projects/enumerrans/enumerrans-core/src/modules/sequences/sequences.service.ts:159]
   ↳ The roots a gap list spells. Throws a RangeError for a gap that is not a positive integer.
  └─> SequencesService.map(…)(word: string): number [projects/enumerrans/enumerrans-core/src/modules/sequences/sequences.service.ts:165]
```

**18. `SequencesService.sequenceFateOf`** — depth 2 · exported

```text
🚀 SequencesService.sequenceFateOf(fates: SequenceFates, kind: SequenceKind, n: number): SequenceFate [projects/enumerrans/enumerrans-core/src/modules/sequences/sequences.service.ts:177]
   ↳ The fate of n's sequence. Throws a RangeError for n outside the built range.
  └─> SequencesService.storedFate(table: FateTable, term: number): SequenceFate | undefined [projects/enumerrans/enumerrans-core/src/modules/sequences/sequences.service.ts:148]
     ↳ The fate the table holds for a term, if any.
```

**19. `fieldAttribute`** — depth 2 · orphan-root

```text
🚀 fieldAttribute(field: FieldSlug, root: RootSlug, order: number): AttributeDefinition [projects/enumerrans/enumerrans-core/src/modules/catalog/modules/attributes/attributes.constants.ts:17]
   ↳ A field as a number attribute, grouped by its bucket sets.
  └─> map(…)(bucket: BucketDefinition): BucketSlug [projects/enumerrans/enumerrans-core/src/modules/catalog/modules/attributes/attributes.constants.ts:24]
```

</details>

### Breadth

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `ClassifyService.createRangeContext` | 6 | `SievesService.divisorSieve`, `ClassifyService.colossallyAbundantUpTo`, `ClassifyService.highlyCompositeUpTo`, `SievesService.reachedAliquotSums`, `SievesService.semiPerfectNumbers`, `ClassifyService.superabundantUpTo` | `projects/enumerrans/enumerrans-core/src/modules/classify/classify.service.ts:315` |
| `DivisorsService.divisors` | 5 | `DivisorsService.factorize`, `DivisorsService.map(…)`, `DivisorsService.allowedExponents`, `DivisorsService.flatMap(…)`, `DivisorsService.toSorted(…)` | `projects/enumerrans/enumerrans-core/src/modules/divisors/divisors.service.ts:79` |
| `ClassifyService.colossallyAbundantUpTo` | 5 | `SievesService.primesUpTo`, `ClassifyService.toSorted(…)`, `ClassifyService.criticalEpsilons`, `SievesService.valueAt`, `ClassifyService.colossalAt` | `projects/enumerrans/enumerrans-core/src/modules/classify/classify.service.ts:82` |

<details>
<summary>48 more callables</summary>

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `ClassifyService.classify` | 5 | `ClassifyService.assertInRange`, `ClassifyService.magnitudeTag`, `ClassifyService.primeTags`, `ClassifyService.divisorSumTags`, `ClassifyService.sequenceTags` | `projects/enumerrans/enumerrans-core/src/modules/classify/classify.service.ts:302` |
| `FriendlinessService.computeFriendliness` | 5 | `FriendlinessService.assertInRange`, `SievesService.valueAt`, `FriendlinessService.gcd`, `FriendlinessService.isShared`, `FriendlinessService.abundancyKey` | `projects/enumerrans/enumerrans-core/src/modules/friendliness/friendliness.service.ts:83` |
| `DivisorsService.allowedExponents` | 4 | `DivisorsService.from(…)`, `DivisorsService.filter(…)`, `DivisorsService.filter(…)`, `DivisorsService.unreachableVariant` | `projects/enumerrans/enumerrans-core/src/modules/divisors/divisors.service.ts:21` |
| `SievesService.semiPerfectNumbers` | 4 | `SievesService.some(…)`, `SievesService.primeDivisors`, `SievesService.valueAt`, `SievesService.isDivisorSubsetSum` | `projects/enumerrans/enumerrans-core/src/modules/sieves/sieves.service.ts:212` |
| `ClassifyService.divisorSumTags` | 4 | `ClassifyService.abundanceTags`, `ClassifyService.perfectionTags`, `ClassifyService.identityTags`, `ClassifyService.quasiTags` | `projects/enumerrans/enumerrans-core/src/modules/classify/classify.service.ts:124` |
| `SequencesService.settle` | 4 | `SequencesService.knownFate`, `SievesService.divisorSumByPrimes`, `SequencesService.closeCycle`, `SequencesService.store` | `projects/enumerrans/enumerrans-core/src/modules/sequences/sequences.service.ts:111` |
| `DivisorsService.divisorSum` | 3 | `DivisorsService.factorize`, `DivisorsService.reduce(…)`, `DivisorsService.allowedExponents` | `projects/enumerrans/enumerrans-core/src/modules/divisors/divisors.service.ts:93` |
| `SievesService.isDivisorSubsetSum` | 3 | `DivisorsService.divisors`, `SievesService.isReached`, `SievesService.addShifted` | `projects/enumerrans/enumerrans-core/src/modules/sieves/sieves.service.ts:77` |
| `SievesService.reachedAliquotSums` | 3 | `SievesService.mark`, `SievesService.valueAt`, `SievesService.squareDivisorSum` | `projects/enumerrans/enumerrans-core/src/modules/sieves/sieves.service.ts:186` |
| `ClassifyService.abundanceTags` | 3 | `SievesService.valueAt`, `ClassifyService.every(…)`, `SievesService.primeDivisors` | `projects/enumerrans/enumerrans-core/src/modules/classify/classify.service.ts:29` |
| `FriendlinessService.friendliness` | 3 | `FriendlinessService.assertInRange`, `FriendlinessService.find(…)`, `FriendlinessService.computeFriendliness` | `projects/enumerrans/enumerrans-core/src/modules/friendliness/friendliness.service.ts:95` |
| `SequencesService.sequenceFates` | 3 | `SievesService.primesUpTo`, `SequencesService.fatesOf`, `SequencesService.publishedRoots` | `projects/enumerrans/enumerrans-core/src/modules/sequences/sequences.service.ts:191` |
| `BucketsService.bucketBoundsOf` | 2 | `BucketsService.stepBoundsOf`, `BucketsService.powerOfTenBoundsOf` | `projects/enumerrans/enumerrans-core/src/modules/catalog/modules/buckets/buckets.service.ts:56` |
| `fieldAttribute` | 2 | `map(…)`, `filter(…)` | `projects/enumerrans/enumerrans-core/src/modules/catalog/modules/attributes/attributes.constants.ts:17` |
| `childrenOf` | 2 | `map(…)`, `filter(…)` | `projects/enumerrans/enumerrans-core/src/modules/catalog/modules/tags/tags.constants.ts:45` |
| `DivisorsService.factorize` | 2 | `DivisorsService.assertPositive`, `DivisorsService.factorizeNumber` | `projects/enumerrans/enumerrans-core/src/modules/divisors/divisors.service.ts:106` |
| `SievesService.fillEntry` | 2 | `SievesService.valueAt`, `SievesService.infinitaryTerm` | `projects/enumerrans/enumerrans-core/src/modules/sieves/sieves.service.ts:37` |
| `SievesService.divisorSieve` | 2 | `SievesService.smallestPrimeFactors`, `SievesService.fillEntry` | `projects/enumerrans/enumerrans-core/src/modules/sieves/sieves.service.ts:128` |
| `SievesService.primesUpTo` | 2 | `SievesService.filter(…)`, `SievesService.smallestPrimeFactors` | `projects/enumerrans/enumerrans-core/src/modules/sieves/sieves.service.ts:179` |
| `ClassifyService.identityTags` | 2 | `SievesService.valueAt`, `ClassifyService.isPerfectNumber` | `projects/enumerrans/enumerrans-core/src/modules/classify/classify.service.ts:151` |
| `ClassifyService.recordTags` | 2 | `SievesService.valueAt`, `ClassifyService.robinBound` | `projects/enumerrans/enumerrans-core/src/modules/classify/classify.service.ts:240` |
| `ClassifyService.sequenceTags` | 2 | `ClassifyService.recordTags`, `ClassifyService.untouchabilityTags` | `projects/enumerrans/enumerrans-core/src/modules/classify/classify.service.ts:263` |
| `FriendlinessService.isShared` | 2 | `FriendlinessService.sortedKeysOf`, `SievesService.valueAt` | `projects/enumerrans/enumerrans-core/src/modules/friendliness/friendliness.service.ts:49` |
| `FriendlinessService.sortedKeysOf` | 2 | `FriendlinessService.abundancyKey`, `SievesService.valueAt` | `projects/enumerrans/enumerrans-core/src/modules/friendliness/friendliness.service.ts:63` |
| `SequencesService.closeCycle` | 2 | `SequencesService.store`, `SequencesService.cycleTag` | `projects/enumerrans/enumerrans-core/src/modules/sequences/sequences.service.ts:40` |
| `SequencesService.knownFate` | 2 | `SequencesService.cycleTag`, `SequencesService.storedFate` | `projects/enumerrans/enumerrans-core/src/modules/sequences/sequences.service.ts:68` |
| `BucketsService.bucketNameOf` | 1 | `BucketsService.bucketBoundsOf` | `projects/enumerrans/enumerrans-core/src/modules/catalog/modules/buckets/buckets.service.ts:68` |
| `DivisorsService.factorizeNumber` | 1 | `DivisorsService.divideOut` | `projects/enumerrans/enumerrans-core/src/modules/divisors/divisors.service.ts:49` |
| `DivisorsService.flatMap(…)` | 1 | `DivisorsService.map(…)` | `projects/enumerrans/enumerrans-core/src/modules/divisors/divisors.service.ts:85` |
| `SievesService.addShifted` | 1 | `SievesService.valueAt` | `projects/enumerrans/enumerrans-core/src/modules/sieves/sieves.service.ts:23` |
| `SievesService.isReached` | 1 | `SievesService.valueAt` | `projects/enumerrans/enumerrans-core/src/modules/sieves/sieves.service.ts:81` |
| `SievesService.squareDivisorSum` | 1 | `SievesService.valueAt` | `projects/enumerrans/enumerrans-core/src/modules/sieves/sieves.service.ts:109` |
| `SievesService.primeDivisors` | 1 | `SievesService.valueAt` | `projects/enumerrans/enumerrans-core/src/modules/sieves/sieves.service.ts:166` |
| `ClassifyService.every(…)` | 1 | `SievesService.valueAt` | `projects/enumerrans/enumerrans-core/src/modules/classify/classify.service.ts:39` |
| `ClassifyService.colossalAt` | 1 | `ClassifyService.colossalExponent` | `projects/enumerrans/enumerrans-core/src/modules/classify/classify.service.ts:57` |
| `ClassifyService.highlyCompositeUpTo` | 1 | `SievesService.valueAt` | `projects/enumerrans/enumerrans-core/src/modules/classify/classify.service.ts:134` |
| `ClassifyService.isPerfectNumber` | 1 | `DivisorsService.divisorSum` | `projects/enumerrans/enumerrans-core/src/modules/classify/classify.service.ts:176` |
| `ClassifyService.magnitudeTag` | 1 | `ClassifyService.find(…)` | `projects/enumerrans/enumerrans-core/src/modules/classify/classify.service.ts:184` |
| `ClassifyService.perfectionTags` | 1 | `SievesService.valueAt` | `projects/enumerrans/enumerrans-core/src/modules/classify/classify.service.ts:194` |
| `ClassifyService.primeTags` | 1 | `SievesService.valueAt` | `projects/enumerrans/enumerrans-core/src/modules/classify/classify.service.ts:221` |
| `ClassifyService.quasiTags` | 1 | `SievesService.valueAt` | `projects/enumerrans/enumerrans-core/src/modules/classify/classify.service.ts:231` |
| `ClassifyService.superabundantUpTo` | 1 | `SievesService.valueAt` | `projects/enumerrans/enumerrans-core/src/modules/classify/classify.service.ts:271` |
| `ClassifyService.untouchabilityTags` | 1 | `SievesService.valueAt` | `projects/enumerrans/enumerrans-core/src/modules/classify/classify.service.ts:288` |
| `FriendlinessService.abundancyKey` | 1 | `FriendlinessService.gcd` | `projects/enumerrans/enumerrans-core/src/modules/friendliness/friendliness.service.ts:31` |
| `SequencesService.publishedRoots` | 1 | `SequencesService.rootsOfGaps` | `projects/enumerrans/enumerrans-core/src/modules/sequences/sequences.service.ts:96` |
| `SequencesService.rootsOfGaps` | 1 | `SequencesService.map(…)` | `projects/enumerrans/enumerrans-core/src/modules/sequences/sequences.service.ts:159` |
| `SequencesService.sequenceFateOf` | 1 | `SequencesService.storedFate` | `projects/enumerrans/enumerrans-core/src/modules/sequences/sequences.service.ts:177` |
| `SequencesService.fatesOf` | 1 | `SequencesService.settle` | `projects/enumerrans/enumerrans-core/src/modules/sequences/sequences.service.ts:198` |

</details>
<!-- callidescope:end -->
