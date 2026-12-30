<!-- callidescope:start -->

## 🔬 Callidescope

Call stacks traced through `projects/enumerrans/enumerrans-core`, deepest first. Each frame shows what it takes, what it returns, and what its documentation says.

| Measure | Value |
| --- | --- |
| Callables | 103 |
| Files | 46 |
| Calls traced | 134 |
| Call stacks | 1 |
| Deepest stack | 2 |
| Stacks through recursion | 0 |
| Unfollowable calls | 0 |

### Limits

What this project is judged against, as declared in its own `callidescope.config.ts`.

| Limit | Value |
| --- | --- |
| `maximumCallableDepth` | 17 |
| `maximumCallableBreadth` | 8 |

### Call stacks (depth)

**1. `fieldAttribute`** — depth 2 · orphan-root

```text
🚀 fieldAttribute(field: FieldSlug, root: RootSlug, order: number): AttributeDefinition [projects/enumerrans/enumerrans-core/src/modules/catalog/modules/attributes/attributes.constants.ts:17]
   ↳ A field as a number attribute, grouped by its bucket sets.
  └─> map(…)(bucket: BucketDefinition): BucketSlug [projects/enumerrans/enumerrans-core/src/modules/catalog/modules/attributes/attributes.constants.ts:24]
```

### Breadth

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `ClassifyService.createRangeContext` | 6 | `SievesService.divisorSieve`, `ClassifyService.colossallyAbundantUpTo`, `ClassifyService.highlyCompositeUpTo`, `SievesService.reachedAliquotSums`, `SievesService.semiPerfectNumbers`, `ClassifyService.superabundantUpTo` | `projects/enumerrans/enumerrans-core/src/modules/classify/classify.service.ts:320` |
| `DivisorsService.divisors` | 5 | `DivisorsService.factorize`, `DivisorsService.map(…)`, `DivisorsService.allowedExponents`, `DivisorsService.flatMap(…)`, `DivisorsService.toSorted(…)` | `projects/enumerrans/enumerrans-core/src/modules/divisors/divisors.service.ts:79` |
| `ClassifyService.colossallyAbundantUpTo` | 5 | `SievesService.primesUpTo`, `ClassifyService.toSorted(…)`, `ClassifyService.criticalEpsilons`, `ClassifyService.valueAt`, `ClassifyService.colossalAt` | `projects/enumerrans/enumerrans-core/src/modules/classify/classify.service.ts:81` |

<details>
<summary>48 more callables</summary>

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `ClassifyService.classify` | 5 | `ClassifyService.assertInRange`, `ClassifyService.magnitudeTag`, `ClassifyService.primeTags`, `ClassifyService.divisorSumTags`, `ClassifyService.sequenceTags` | `projects/enumerrans/enumerrans-core/src/modules/classify/classify.service.ts:307` |
| `FriendlinessService.computeFriendliness` | 5 | `FriendlinessService.assertInRange`, `FriendlinessService.valueAt`, `FriendlinessService.gcd`, `FriendlinessService.isShared`, `FriendlinessService.abundancyKey` | `projects/enumerrans/enumerrans-core/src/modules/friendliness/friendliness.service.ts:89` |
| `DivisorsService.allowedExponents` | 4 | `DivisorsService.from(…)`, `DivisorsService.filter(…)`, `DivisorsService.filter(…)`, `DivisorsService.unreachableVariant` | `projects/enumerrans/enumerrans-core/src/modules/divisors/divisors.service.ts:21` |
| `SievesService.semiPerfectNumbers` | 4 | `SievesService.some(…)`, `SievesService.primeDivisors`, `SievesService.valueAt`, `SievesService.isDivisorSubsetSum` | `projects/enumerrans/enumerrans-core/src/modules/sieves/sieves.service.ts:222` |
| `ClassifyService.divisorSumTags` | 4 | `ClassifyService.abundanceTags`, `ClassifyService.perfectionTags`, `ClassifyService.identityTags`, `ClassifyService.quasiTags` | `projects/enumerrans/enumerrans-core/src/modules/classify/classify.service.ts:123` |
| `SequencesService.settle` | 4 | `SequencesService.knownFate`, `SievesService.divisorSumByPrimes`, `SequencesService.closeCycle`, `SequencesService.store` | `projects/enumerrans/enumerrans-core/src/modules/sequences/sequences.service.ts:111` |
| `DivisorsService.divisorSum` | 3 | `DivisorsService.factorize`, `DivisorsService.reduce(…)`, `DivisorsService.allowedExponents` | `projects/enumerrans/enumerrans-core/src/modules/divisors/divisors.service.ts:93` |
| `SievesService.isDivisorSubsetSum` | 3 | `DivisorsService.divisors`, `SievesService.isReached`, `SievesService.addShifted` | `projects/enumerrans/enumerrans-core/src/modules/sieves/sieves.service.ts:77` |
| `SievesService.reachedAliquotSums` | 3 | `SievesService.mark`, `SievesService.valueAt`, `SievesService.squareDivisorSum` | `projects/enumerrans/enumerrans-core/src/modules/sieves/sieves.service.ts:196` |
| `ClassifyService.abundanceTags` | 3 | `ClassifyService.valueAt`, `ClassifyService.every(…)`, `SievesService.primeDivisors` | `projects/enumerrans/enumerrans-core/src/modules/classify/classify.service.ts:29` |
| `FriendlinessService.friendliness` | 3 | `FriendlinessService.assertInRange`, `FriendlinessService.find(…)`, `FriendlinessService.computeFriendliness` | `projects/enumerrans/enumerrans-core/src/modules/friendliness/friendliness.service.ts:101` |
| `SequencesService.sequenceFates` | 3 | `SievesService.primesUpTo`, `SequencesService.fatesOf`, `SequencesService.publishedRoots` | `projects/enumerrans/enumerrans-core/src/modules/sequences/sequences.service.ts:191` |
| `BucketsService.bucketBoundsOf` | 2 | `BucketsService.stepBoundsOf`, `BucketsService.powerOfTenBoundsOf` | `projects/enumerrans/enumerrans-core/src/modules/catalog/modules/buckets/buckets.service.ts:56` |
| `fieldAttribute` | 2 | `map(…)`, `filter(…)` | `projects/enumerrans/enumerrans-core/src/modules/catalog/modules/attributes/attributes.constants.ts:17` |
| `childrenOf` | 2 | `map(…)`, `filter(…)` | `projects/enumerrans/enumerrans-core/src/modules/catalog/modules/tags/tags.constants.ts:45` |
| `DivisorsService.factorize` | 2 | `DivisorsService.assertPositive`, `DivisorsService.factorizeNumber` | `projects/enumerrans/enumerrans-core/src/modules/divisors/divisors.service.ts:106` |
| `SievesService.fillEntry` | 2 | `SievesService.valueAt`, `SievesService.infinitaryTerm` | `projects/enumerrans/enumerrans-core/src/modules/sieves/sieves.service.ts:37` |
| `SievesService.divisorSieve` | 2 | `SievesService.smallestPrimeFactors`, `SievesService.fillEntry` | `projects/enumerrans/enumerrans-core/src/modules/sieves/sieves.service.ts:138` |
| `SievesService.primesUpTo` | 2 | `SievesService.filter(…)`, `SievesService.smallestPrimeFactors` | `projects/enumerrans/enumerrans-core/src/modules/sieves/sieves.service.ts:189` |
| `ClassifyService.identityTags` | 2 | `ClassifyService.valueAt`, `ClassifyService.isPerfectNumber` | `projects/enumerrans/enumerrans-core/src/modules/classify/classify.service.ts:150` |
| `ClassifyService.recordTags` | 2 | `ClassifyService.valueAt`, `ClassifyService.robinBound` | `projects/enumerrans/enumerrans-core/src/modules/classify/classify.service.ts:238` |
| `ClassifyService.sequenceTags` | 2 | `ClassifyService.recordTags`, `ClassifyService.untouchabilityTags` | `projects/enumerrans/enumerrans-core/src/modules/classify/classify.service.ts:261` |
| `FriendlinessService.isShared` | 2 | `FriendlinessService.sortedKeysOf`, `FriendlinessService.valueAt` | `projects/enumerrans/enumerrans-core/src/modules/friendliness/friendliness.service.ts:45` |
| `FriendlinessService.sortedKeysOf` | 2 | `FriendlinessService.abundancyKey`, `FriendlinessService.valueAt` | `projects/enumerrans/enumerrans-core/src/modules/friendliness/friendliness.service.ts:59` |
| `SequencesService.closeCycle` | 2 | `SequencesService.store`, `SequencesService.cycleTag` | `projects/enumerrans/enumerrans-core/src/modules/sequences/sequences.service.ts:40` |
| `SequencesService.knownFate` | 2 | `SequencesService.cycleTag`, `SequencesService.storedFate` | `projects/enumerrans/enumerrans-core/src/modules/sequences/sequences.service.ts:68` |
| `BucketsService.bucketNameOf` | 1 | `BucketsService.bucketBoundsOf` | `projects/enumerrans/enumerrans-core/src/modules/catalog/modules/buckets/buckets.service.ts:68` |
| `DivisorsService.factorizeNumber` | 1 | `DivisorsService.divideOut` | `projects/enumerrans/enumerrans-core/src/modules/divisors/divisors.service.ts:49` |
| `DivisorsService.flatMap(…)` | 1 | `DivisorsService.map(…)` | `projects/enumerrans/enumerrans-core/src/modules/divisors/divisors.service.ts:85` |
| `SievesService.addShifted` | 1 | `SievesService.valueAt` | `projects/enumerrans/enumerrans-core/src/modules/sieves/sieves.service.ts:23` |
| `SievesService.isReached` | 1 | `SievesService.valueAt` | `projects/enumerrans/enumerrans-core/src/modules/sieves/sieves.service.ts:81` |
| `SievesService.squareDivisorSum` | 1 | `SievesService.valueAt` | `projects/enumerrans/enumerrans-core/src/modules/sieves/sieves.service.ts:109` |
| `SievesService.primeDivisors` | 1 | `SievesService.valueAt` | `projects/enumerrans/enumerrans-core/src/modules/sieves/sieves.service.ts:176` |
| `ClassifyService.every(…)` | 1 | `ClassifyService.valueAt` | `projects/enumerrans/enumerrans-core/src/modules/classify/classify.service.ts:39` |
| `ClassifyService.colossalAt` | 1 | `ClassifyService.colossalExponent` | `projects/enumerrans/enumerrans-core/src/modules/classify/classify.service.ts:56` |
| `ClassifyService.highlyCompositeUpTo` | 1 | `ClassifyService.valueAt` | `projects/enumerrans/enumerrans-core/src/modules/classify/classify.service.ts:133` |
| `ClassifyService.isPerfectNumber` | 1 | `DivisorsService.divisorSum` | `projects/enumerrans/enumerrans-core/src/modules/classify/classify.service.ts:175` |
| `ClassifyService.magnitudeTag` | 1 | `ClassifyService.find(…)` | `projects/enumerrans/enumerrans-core/src/modules/classify/classify.service.ts:183` |
| `ClassifyService.perfectionTags` | 1 | `ClassifyService.valueAt` | `projects/enumerrans/enumerrans-core/src/modules/classify/classify.service.ts:193` |
| `ClassifyService.primeTags` | 1 | `ClassifyService.valueAt` | `projects/enumerrans/enumerrans-core/src/modules/classify/classify.service.ts:220` |
| `ClassifyService.quasiTags` | 1 | `ClassifyService.valueAt` | `projects/enumerrans/enumerrans-core/src/modules/classify/classify.service.ts:229` |
| `ClassifyService.superabundantUpTo` | 1 | `ClassifyService.valueAt` | `projects/enumerrans/enumerrans-core/src/modules/classify/classify.service.ts:269` |
| `ClassifyService.untouchabilityTags` | 1 | `ClassifyService.valueAt` | `projects/enumerrans/enumerrans-core/src/modules/classify/classify.service.ts:283` |
| `FriendlinessService.abundancyKey` | 1 | `FriendlinessService.gcd` | `projects/enumerrans/enumerrans-core/src/modules/friendliness/friendliness.service.ts:27` |
| `SequencesService.publishedRoots` | 1 | `SequencesService.rootsOfGaps` | `projects/enumerrans/enumerrans-core/src/modules/sequences/sequences.service.ts:96` |
| `SequencesService.rootsOfGaps` | 1 | `SequencesService.map(…)` | `projects/enumerrans/enumerrans-core/src/modules/sequences/sequences.service.ts:159` |
| `SequencesService.sequenceFateOf` | 1 | `SequencesService.storedFate` | `projects/enumerrans/enumerrans-core/src/modules/sequences/sequences.service.ts:177` |
| `SequencesService.fatesOf` | 1 | `SequencesService.settle` | `projects/enumerrans/enumerrans-core/src/modules/sequences/sequences.service.ts:198` |

</details>
<!-- callidescope:end -->
