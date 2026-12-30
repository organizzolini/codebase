<!-- callidescope:start -->

## 🔬 Callidescope

Call stacks traced through `projects/sempientor/sempientor-core`, deepest first. Each frame shows what it takes, what it returns, and what its documentation says.

| Measure | Value |
| --- | --- |
| Callables | 1207 |
| Files | 182 |
| Calls traced | 1411 |
| Call stacks | 21 |
| Deepest stack | 14 |
| Stacks through recursion | 0 |
| Unfollowable calls | 43 |

### Limits

What this project is judged against, as declared in its own `callidescope.config.ts`.

| Limit | Value |
| --- | --- |
| `maximumCallableDepth` | 16 |
| `maximumCallableBreadth` | 8 |

### Call stacks (depth)

**1. `AssaySurveyService.nextBatch`** — depth ≥ 14 · orphan-root

```text
🚀 AssaySurveyService.nextBatch(state: AssayState): Promise<"done" | BatchResult<AssayState>> [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/assay-survey/assay-survey.service.ts:197]
  └─> AssaySurveyService.nextBatch(…): Promise<"done" | BatchResult<AssayState>> [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/assay-survey/assay-survey.service.ts:96]
     ↳ Does the next batch of the state's phase, or moves on when the phase has nothing left.
    └─> AssaySurveyService.placeBatch(state: AssayState, { tally }: AssayContext): Promise<BatchResult<AssayState>> [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/assay-survey/assay-survey.service.ts:116]
       ↳ Places the next embedded readings after the cursor, or moves to the judge phase when none is left.
      └─> AssayPhasesService.placeReadings(…): Promise<PlacedBatch> [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/assay-survey/modules/assay-phases/assay-phases.service.ts:219]
         ↳ Places the wave's next embedded coinages after the cursor against the nearest word, database only.
        └─> SimilarSensesService.findSimilar(input: SimilarSensesInput): Promise<SimilarSense[]> [projects/sempientor/sempientor-core/src/modules/similar-senses/similar-senses.service.ts:97]
           ↳ The `count` senses nearest the query by cosine, best first, leaving out a queried sense.
          └─> SimilarSensesService.textToPoint(…): Promise<{ count: number; pool: number; senseId: string; partOfSpeech?: string | undefined; } | { count: number; point: number[]; pool: number; partOfSpeech?: string | undefined; }> [projects/sempientor/sempientor-core/src/modules/similar-senses/similar-senses.service.ts:74]
             ↳ A text as a point, embedded before any transaction is open.
            └─> ModelService.embed(texts: string[], options?: EmbedOptions): Promise<ModelResult<EmbeddingResult>> [projects/sempientor/sempientor-core/src/modules/model/model.service.ts:73]
               ↳ Embeds texts with the configured model.
              └─> InferenceService.embed(…): Promise<InferenceResult<EmbeddingResult>> [projects/common/inference/src/modules/inference/inference.service.ts:263]
                 ↳ Embeds texts in order, in batches of 500 that halve on a 5xx.
                └─> InferenceService.embedBatch(…): Promise<InferenceResult<EmbeddingResult>> [projects/common/inference/src/modules/inference/inference.service.ts:107]
                   ↳ Embeds one batch through the retry loop.
                  └─> InferenceService.withRetries(…)(): Promise<InferenceResult<EmbeddingResult>> [projects/common/inference/src/modules/inference/inference.service.ts:113]
                    └─> EmbeddingsService.request(…): Promise<InferenceResult<EmbeddingResult>> [projects/common/inference/src/modules/embeddings/embeddings.service.ts:99]
                       ↳ Waits for the limiter, makes one request, and returns vectors in order.
                      └─> RateLimiterService.acquire(signal?: AbortSignal): Promise<void> [projects/common/inference/src/modules/rate-limiter/rate-limiter.service.ts:93]
                         ↳ Resolves when a request may go out, in order; an aborted caller spends nothing.
                        └─> RateLimiterService.take(previous: Promise<void>, signal: AbortSignal | undefined): Promise<void> [projects/common/inference/src/modules/rate-limiter/rate-limiter.service.ts:57]
                           ↳ Waits for the caller before and for a free token, then spends it and records the request.
                          └─> RateLimiterService.refill(): void [projects/common/inference/src/modules/rate-limiter/rate-limiter.service.ts:44]
                             ↳ Tops the bucket up for the time since the last refill.
```

**2. `InduceDefinitionsService.nextBatch`** — depth ≥ 14 · orphan-root

```text
🚀 InduceDefinitionsService.nextBatch(state: BatchState): Promise<"done" | BatchResult<BatchState>> [projects/sempientor/sempientor-core/src/modules/induce-definitions/induce-definitions.service.ts:346]
  └─> InduceDefinitionsService.induceNextBatch(…): Promise<"done" | BatchResult<BatchState>> [projects/sempientor/sempientor-core/src/modules/induce-definitions/induce-definitions.service.ts:185]
     ↳ Clusters, defines and writes the morpheme after the cursor, then moves the cursor to it; `"done"` when none is left.
    └─> ClusterAffixSensesService.planMorpheme(morpheme: MorphemeReference, input: Checked): Promise<MorphemePlan> [projects/sempientor/sempientor-core/src/modules/induce-definitions/modules/cluster-affix-senses/cluster-affix-senses.service.ts:346]
       ↳ Clusters one morpheme's embedded senses and sets them against its stored senses, writing nothing.
      └─> PlanClustersService.induceClusters(…): InducedClusters [projects/sempientor/sempientor-core/src/modules/induce-definitions/modules/cluster-affix-senses/modules/plan-clusters/plan-clusters.service.ts:358]
         ↳ Clusters senses and assigns each occurrence to one cluster of enough assigned words.
        └─> PlanClustersService.candidateClusters(…): (readonly EmbeddedSense[])[] [projects/sempientor/sempientor-core/src/modules/induce-definitions/modules/cluster-affix-senses/modules/plan-clusters/plan-clusters.service.ts:100]
           ↳ The clusters of similar senses, merged, with the most words first.
          └─> PlanClustersService.clusterVectors(…): number[][] [projects/sempientor/sempientor-core/src/modules/induce-definitions/modules/cluster-affix-senses/modules/plan-clusters/plan-clusters.service.ts:339]
             ↳ Groups vectors by cosine: leader pass, settle, then merge and settle until no clusters reach `threshold`.
            └─> PlanClustersService.mergeAndSettle(…): readonly LabelledVector[] [projects/sempientor/sempientor-core/src/modules/induce-definitions/modules/cluster-affix-senses/modules/plan-clusters/plan-clusters.service.ts:218]
               ↳ Merges what reaches `threshold` and settles, again and again, until a merge changes nothing.
              └─> PlanClustersService.settle(items: readonly LabelledVector[], passes: number): LabelledVector[] [projects/sempientor/sempientor-core/src/modules/induce-definitions/modules/cluster-affix-senses/modules/plan-clusters/plan-clusters.service.ts:304]
                 ↳ Reassigns each vector to its nearest centroid until none moves or the passes run out.
                └─> PlanClustersService.reassign(items: readonly LabelledVector[]): LabelledVector[] [projects/sempientor/sempientor-core/src/modules/induce-definitions/modules/cluster-affix-senses/modules/plan-clusters/plan-clusters.service.ts:293]
                   ↳ Each vector moved to its nearest centroid, the lowest label on a tie.
                  └─> CentroidsService.centroidsOf(items: readonly LabelledVector[]): Centroid[] [projects/sempientor/sempientor-core/src/modules/induce-definitions/modules/cluster-affix-senses/modules/plan-clusters/modules/centroids/centroids.service.ts:205]
                     ↳ The centroid of each label, in label order.
                    └─> CentroidsService.map(…)([label, sum]: [number, number[]]): Centroid [projects/sempientor/sempientor-core/src/modules/induce-definitions/modules/cluster-affix-senses/modules/plan-clusters/modules/centroids/centroids.service.ts:216]
                      └─> CentroidsService.centroidOf(label: number, sum: number[]): Centroid [projects/sempientor/sempientor-core/src/modules/induce-definitions/modules/cluster-affix-senses/modules/plan-clusters/modules/centroids/centroids.service.ts:193]
                         ↳ A centroid of a label and its sum.
                        └─> CentroidsService.dot(left: readonly number[], right: readonly number[]): number [projects/sempientor/sempientor-core/src/modules/induce-definitions/modules/cluster-affix-senses/modules/plan-clusters/modules/centroids/centroids.service.ts:220]
                           ↳ The sum of products of two vectors' components, a missing one counting as zero.
                          └─> CentroidsService.productsFrom(left: readonly number[], right: readonly number[], start: number): number [projects/sempientor/sempientor-core/src/modules/induce-definitions/modules/cluster-affix-senses/modules/plan-clusters/modules/centroids/centroids.service.ts:101]
                             ↳ The sum of products from an index to the end of the shorter vector.
```

**3. `MorphemizeService.commit`** — depth 11 · orphan-root

```text
🚀 MorphemizeService.commit(lines: string[]): Promise<MorphemizeSummary> [projects/sempientor/sempientor-core/src/modules/core/modules/morphemize/morphemize.service.ts:291]
  └─> MorphemizeService.transaction(…)(manager: EntityManager): Promise<MorphemizeSummary> [projects/sempientor/sempientor-core/src/modules/core/modules/morphemize/morphemize.service.ts:292]
    └─> MorphemizeService.commitBatch(lines: string[], manager: EntityManager): Promise<MorphemizeSummary> [projects/sempientor/sempientor-core/src/modules/core/modules/morphemize/morphemize.service.ts:68]
       ↳ Writes one batch, then returns what it did.
      └─> MorphemizeService.map(…)(line: string): ParsedMorphemizeLine [projects/sempientor/sempientor-core/src/modules/core/modules/morphemize/morphemize.service.ts:72]
        └─> ReadDecompositionsService.parseMorphemizeLine(line: string): ParsedMorphemizeLine [projects/sempientor/sempientor-core/src/modules/core/modules/morphemize/modules/read-decompositions/read-decompositions.service.ts:173]
           ↳ Maps one stream line to its kind; invalid lines are `malformed`, never errors.
          └─> ReadDecompositionsService.readDecompositions(entry: MorphemizeEntry): Decomposition[] [projects/sempientor/sempientor-core/src/modules/core/modules/morphemize/modules/read-decompositions/read-decompositions.service.ts:204]
             ↳ The distinct decompositions the entry's own-language templates state.
            └─> ReadDecompositionsService.filter(…)(decomposition: Decomposition): boolean [projects/sempientor/sempientor-core/src/modules/core/modules/morphemize/modules/read-decompositions/read-decompositions.service.ts:222]
              └─> ReadDecompositionsService.some(…)(other: Decomposition): boolean [projects/sempientor/sempientor-core/src/modules/core/modules/morphemize/modules/read-decompositions/read-decompositions.service.ts:224]
                └─> ReadDecompositionsService.some(…)({ form }: Piece): boolean [projects/sempientor/sempientor-core/src/modules/core/modules/morphemize/modules/read-decompositions/read-decompositions.service.ts:227]
                  └─> ReadDecompositionsService.spelling(decomposition: Decomposition): string [projects/sempientor/sempientor-core/src/modules/core/modules/morphemize/modules/read-decompositions/read-decompositions.service.ts:161]
                     ↳ The decomposition's pieces joined into the word they spell, lowercase.
                    └─> ReadDecompositionsService.map(…)({ form }: Piece): string [projects/sempientor/sempientor-core/src/modules/core/modules/morphemize/modules/read-decompositions/read-decompositions.service.ts:162]
```

<details>
<summary>18 more call stacks</summary>

**4. `DefineCoinagesService.nextBatch`** — depth ≥ 10 · orphan-root

```text
🚀 DefineCoinagesService.nextBatch(state: BatchState): Promise<"done" | BatchResult<BatchState>> [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/define-coinages/define-coinages.service.ts:235]
  └─> DefineCoinagesService.defineBatch(…): Promise<"done" | BatchResult<BatchState>> [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/define-coinages/define-coinages.service.ts:66]
     ↳ Writes the next batch of readings' definitions, or ends the run when none is left.
    └─> DefineCoinagesService.defineGroup(group: readonly Described[], tally: DefineTally): Promise<void> [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/define-coinages/define-coinages.service.ts:92]
       ↳ Sends one group to the writer and records what its reply holds, adding to the tally.
      └─> DefineCoinagesService.recordOne(reading: Described, text: string | undefined): Promise<string | undefined> [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/define-coinages/define-coinages.service.ts:159]
         ↳ Records one reading's definition; the reason it was not, or undefined.
        └─> DefineCoinagesService.checkDefinition(text: string): CheckedDefinition [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/define-coinages/define-coinages.service.ts:210]
           ↳ A reply's text as one trimmed line, or the reason it cannot be a definition.
          └─> DefineCoinagesService.echoesInstructions(text: string): boolean [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/define-coinages/define-coinages.service.ts:271]
             ↳ Whether the text repeats a stretch of the instructions, or is one.
            └─> DefineCoinagesService.instructionSentences(): string[] [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/define-coinages/define-coinages.service.ts:142]
               ↳ The sentences of the instructions as lower-case words, those long enough to be recognised.
              └─> DefineCoinagesService.filter(…)(sentence: string): boolean [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/define-coinages/define-coinages.service.ts:145]
                └─> DefineCoinagesService.words(text: string): string[] [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/define-coinages/define-coinages.service.ts:200]
                   ↳ The lower-case words of a text, without punctuation.
                  └─> DefineCoinagesService.filter(…)(word: string): boolean [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/define-coinages/define-coinages.service.ts:204]
```

**5. `PronunciationBackfillService.commit`** — depth 10 · orphan-root

```text
🚀 PronunciationBackfillService.commit(lines: string[]): Promise<PronunciationBackfillSummary> [projects/sempientor/sempientor-core/src/modules/core/modules/pronunciation-backfill/pronunciation-backfill.service.ts:317]
  └─> PronunciationBackfillService.transaction(…)(manager: EntityManager): Promise<PronunciationBackfillSummary> [projects/sempientor/sempientor-core/src/modules/core/modules/pronunciation-backfill/pronunciation-backfill.service.ts:318]
    └─> PronunciationBackfillService.commitBatch(lines: string[], manager: EntityManager): Promise<PronunciationBackfillSummary> [projects/sempientor/sempientor-core/src/modules/core/modules/pronunciation-backfill/pronunciation-backfill.service.ts:74]
       ↳ Writes one batch, then returns what it did.
      └─> PronunciationBackfillService.map(…)(line: string): ParsedDictionaryLine [projects/sempientor/sempientor-core/src/modules/core/modules/pronunciation-backfill/pronunciation-backfill.service.ts:78]
        └─> PronunciationBackfillService.parseDictionaryLine(line: string): ParsedDictionaryLine [projects/sempientor/sempientor-core/src/modules/core/modules/pronunciation-backfill/pronunciation-backfill.service.ts:331]
           ↳ Reads one `word PH1 PH2 …` line; blank and `;;;` lines are `blank`, other invalid ones `malformed`.
          └─> PronunciationBackfillService.arpabetToIpa(phones: string[]): string [projects/sempientor/sempientor-core/src/modules/core/modules/pronunciation-backfill/pronunciation-backfill.service.ts:291]
             ↳ Converts ARPAbet phones to General American IPA, with stress marks and syllable dots.
            └─> PronunciationBackfillService.syllabify(phones: string[]): Syllable[] [projects/sempientor/sempientor-core/src/modules/core/modules/pronunciation-backfill/pronunciation-backfill.service.ts:205]
               ↳ Splits the phones around their vowels, giving each syllable the longest legal onset.
              └─> PronunciationBackfillService.map(…)(nucleus: number, position: number): { ipa: string; stress: string; } [projects/sempientor/sempientor-core/src/modules/core/modules/pronunciation-backfill/pronunciation-backfill.service.ts:219]
                └─> PronunciationBackfillService.map(…)(phone: string): string [projects/sempientor/sempientor-core/src/modules/core/modules/pronunciation-backfill/pronunciation-backfill.service.ts:234]
                  └─> PronunciationBackfillService.phoneIpa(phone: string): string [projects/sempientor/sempientor-core/src/modules/core/modules/pronunciation-backfill/pronunciation-backfill.service.ts:139]
                     ↳ The IPA of one ARPAbet phone, its stress digit read for vowels.
```

**6. `EmbedSensesService.nextBatch`** — depth ≥ 10 · orphan-root

```text
🚀 EmbedSensesService.nextBatch(state: BatchState): Promise<"done" | BatchResult<BatchState>> [projects/sempientor/sempientor-core/src/modules/embed-senses/embed-senses.service.ts:143]
  └─> EmbedSensesService.embedNextBatch(…): Promise<"done" | BatchResult<BatchState>> [projects/sempientor/sempientor-core/src/modules/embed-senses/embed-senses.service.ts:64]
     ↳ Embeds the batch after the cursor and stores it, then moves the cursor to its last sense; `"done"` when nothing is left.
    └─> ModelService.embed(texts: string[], options?: EmbedOptions): Promise<ModelResult<EmbeddingResult>> [projects/sempientor/sempientor-core/src/modules/model/model.service.ts:73]
       ↳ Embeds texts with the configured model.
      └─> InferenceService.embed(…): Promise<InferenceResult<EmbeddingResult>> [projects/common/inference/src/modules/inference/inference.service.ts:263]
         ↳ Embeds texts in order, in batches of 500 that halve on a 5xx.
        └─> InferenceService.embedBatch(…): Promise<InferenceResult<EmbeddingResult>> [projects/common/inference/src/modules/inference/inference.service.ts:107]
           ↳ Embeds one batch through the retry loop.
          └─> InferenceService.withRetries(…)(): Promise<InferenceResult<EmbeddingResult>> [projects/common/inference/src/modules/inference/inference.service.ts:113]
            └─> EmbeddingsService.request(…): Promise<InferenceResult<EmbeddingResult>> [projects/common/inference/src/modules/embeddings/embeddings.service.ts:99]
               ↳ Waits for the limiter, makes one request, and returns vectors in order.
              └─> RateLimiterService.acquire(signal?: AbortSignal): Promise<void> [projects/common/inference/src/modules/rate-limiter/rate-limiter.service.ts:93]
                 ↳ Resolves when a request may go out, in order; an aborted caller spends nothing.
                └─> RateLimiterService.take(previous: Promise<void>, signal: AbortSignal | undefined): Promise<void> [projects/common/inference/src/modules/rate-limiter/rate-limiter.service.ts:57]
                   ↳ Waits for the caller before and for a free token, then spends it and records the request.
                  └─> RateLimiterService.refill(): void [projects/common/inference/src/modules/rate-limiter/rate-limiter.service.ts:44]
                     ↳ Tops the bucket up for the time since the last refill.
```

**7. `IngestionService.commit`** — depth 9 · orphan-root

```text
🚀 IngestionService.commit(lines: string[]): Promise<IngestionSummary> [projects/sempientor/sempientor-core/src/modules/core/modules/ingestion/ingestion.service.ts:261]
  └─> IngestionService.transaction(…)(manager: EntityManager): Promise<IngestionSummary> [projects/sempientor/sempientor-core/src/modules/core/modules/ingestion/ingestion.service.ts:262]
    └─> IngestionService.commitBatch(lines: string[], manager: EntityManager): Promise<IngestionSummary> [projects/sempientor/sempientor-core/src/modules/core/modules/ingestion/ingestion.service.ts:70]
       ↳ Writes one batch, then returns what it wrote.
      └─> IngestionService.map(…)(line: string): ParsedLine [projects/sempientor/sempientor-core/src/modules/core/modules/ingestion/ingestion.service.ts:74]
        └─> IngestionService.parseLexiconLine(line: string): ParsedLine [projects/sempientor/sempientor-core/src/modules/core/modules/ingestion/ingestion.service.ts:275]
           ↳ Maps one stream line to its kind; invalid lines are `malformed`, never errors.
          └─> IngestionService.mapEntry(entry: LexiconEntry): LexiconWord [projects/sempientor/sempientor-core/src/modules/core/modules/ingestion/ingestion.service.ts:100]
             ↳ The entry as the word it writes.
            └─> IngestionService.mapSenses(entry: LexiconEntry): LexiconSense[] [projects/sempientor/sempientor-core/src/modules/core/modules/ingestion/ingestion.service.ts:131]
               ↳ The sense, with the lexicon's nested glosses joined parent first.
              └─> IngestionService.flatMap(…)(…): { examples: string[]; gloss: string; }[] [projects/sempientor/sempientor-core/src/modules/core/modules/ingestion/ingestion.service.ts:132]
                └─> IngestionService.flatMap(…)(this: undefined, { text }: { text?: string | undefined; }): string[] [projects/sempientor/sempientor-core/src/modules/core/modules/ingestion/ingestion.service.ts:137]
```

**8. `RankCandidatesService.anonymous`** — depth ≥ 7 · orphan-root

```text
🚀 RankCandidatesService.anonymous(…): Promise<(readonly string[] | undefined)[]> [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/syntax/modules/rank-candidates/rank-candidates.service.ts:374]
  └─> RankCandidatesService.judge(…): Promise<(readonly string[] | undefined)[]> [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/syntax/modules/rank-candidates/rank-candidates.service.ts:131]
     ↳ One judging request over the first `JUDGE_CEILING` candidates with neighbors; the rest stay unjudged.
    └─> RankCandidatesService.askJudge(…): Promise<(readonly string[] | undefined)[] | undefined> [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/syntax/modules/rank-candidates/rank-candidates.service.ts:79]
       ↳ One judging request for the asked candidates; the verdicts in the order asked, or nothing when the reply fits no schema.
      └─> RankCandidatesService.map(…)({ candidate }: { candidate: MeaningJudgeInput; }): string [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/syntax/modules/rank-candidates/rank-candidates.service.ts:86]
        └─> RankCandidatesService.judgedInput(candidate: MeaningJudgeInput): string [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/syntax/modules/rank-candidates/rank-candidates.service.ts:347]
           ↳ What the judge is shown of a candidate, and with the instructions what is hashed as its input.
          └─> RankCandidatesService.map(…)({ gloss, lemma, partOfSpeech }: SimilarWordSense, index: number): string [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/syntax/modules/rank-candidates/rank-candidates.service.ts:349]
            └─> RankCandidatesService.angleFree(text: string): string [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/syntax/modules/rank-candidates/rank-candidates.service.ts:64]
               ↳ The text on one line with no angle brackets, so it cannot open or close a tag.
```

**9. `ModelService.generate`** — depth ≥ 6 · orphan-root

```text
🚀 ModelService.generate(tier: InferenceTier, prompt: string): Promise<ModelResult<string>> [projects/sempientor/sempientor-core/src/modules/model/model.service.ts:81]
   ↳ Generates text through the inference service.
  └─> InferenceService.generate(…): Promise<InferenceResult<string>> [projects/common/inference/src/modules/inference/inference.service.ts:305]
     ↳ Generates text at the tier's temperature.
    └─> InferenceService.withRetries(…)(): Promise<{ output: string; usage: TokenUsage; }> [projects/common/inference/src/modules/inference/inference.service.ts:311]
      └─> RateLimiterService.acquire(signal?: AbortSignal): Promise<void> [projects/common/inference/src/modules/rate-limiter/rate-limiter.service.ts:93]
         ↳ Resolves when a request may go out, in order; an aborted caller spends nothing.
        └─> RateLimiterService.take(previous: Promise<void>, signal: AbortSignal | undefined): Promise<void> [projects/common/inference/src/modules/rate-limiter/rate-limiter.service.ts:57]
           ↳ Waits for the caller before and for a free token, then spends it and records the request.
          └─> RateLimiterService.refill(): void [projects/common/inference/src/modules/rate-limiter/rate-limiter.service.ts:44]
             ↳ Tops the bucket up for the time since the last refill.
```

**10. `ModelService.generateStructured`** — depth ≥ 6 · orphan-root

```text
🚀 ModelService.generateStructured(…): Promise<ModelResult<Output>> [projects/sempientor/sempientor-core/src/modules/model/model.service.ts:89]
   ↳ Generates schema-valid output through the inference service.
  └─> InferenceService.generateStructured(…): Promise<InferenceResult<Output>> [projects/common/inference/src/modules/inference/inference.service.ts:331]
     ↳ Generates output that must satisfy the Zod schema; a miss is retried.
    └─> InferenceService.withRetries(…)(): Promise<{ output: Output; usage: TokenUsage; }> [projects/common/inference/src/modules/inference/inference.service.ts:346]
      └─> RateLimiterService.acquire(signal?: AbortSignal): Promise<void> [projects/common/inference/src/modules/rate-limiter/rate-limiter.service.ts:93]
         ↳ Resolves when a request may go out, in order; an aborted caller spends nothing.
        └─> RateLimiterService.take(previous: Promise<void>, signal: AbortSignal | undefined): Promise<void> [projects/common/inference/src/modules/rate-limiter/rate-limiter.service.ts:57]
           ↳ Waits for the caller before and for a free token, then spends it and records the request.
          └─> RateLimiterService.refill(): void [projects/common/inference/src/modules/rate-limiter/rate-limiter.service.ts:44]
             ↳ Tops the bucket up for the time since the last refill.
```

**11. `RetrievalQualityService.rank`** — depth 6 · orphan-root

```text
🚀 RetrievalQualityService.rank(query: readonly number[], rest: readonly Candidate[]): string[] [projects/sempientor/sempientor-core/src/modules/model/modules/retrieval-quality/retrieval-quality.service.ts:256]
  └─> RetrievalQualityService.rankFunnel(…): string[] [projects/sempientor/sempientor-core/src/modules/model/modules/retrieval-quality/retrieval-quality.service.ts:320]
     ↳ Candidate ids as the production funnel returns them: the closest few by the leading slice, then re-ranked by cosine on…
    └─> RetrievalQualityService.rankExact(query: readonly number[], candidates: readonly Candidate[]): string[] [projects/sempientor/sempientor-core/src/modules/model/modules/retrieval-quality/retrieval-quality.service.ts:309]
       ↳ Candidate ids by cosine similarity to the query on the full vector, best first.
      └─> RetrievalQualityService.byDescendingSimilarity(query: readonly number[], candidates: readonly Candidate[]): Candidate[] [projects/sempientor/sempientor-core/src/modules/model/modules/retrieval-quality/retrieval-quality.service.ts:56]
         ↳ Candidates ordered by cosine similarity to `query`, best first.
        └─> RetrievalQualityService.map(…)(candidate: Candidate): { candidate: Candidate; similarity: number; } [projects/sempientor/sempientor-core/src/modules/model/modules/retrieval-quality/retrieval-quality.service.ts:61]
          └─> RetrievalQualityService.cosineSimilarity(left: readonly number[], right: readonly number[]): number [projects/sempientor/sempientor-core/src/modules/model/modules/retrieval-quality/retrieval-quality.service.ts:218]
             ↳ Cosine similarity of two vectors, zero when either has no length.
```

**12. `RetrievalQualityService.rank`** — depth 5 · orphan-root

```text
🚀 RetrievalQualityService.rank(query: readonly number[], rest: readonly Candidate[]): string[] [projects/sempientor/sempientor-core/src/modules/model/modules/retrieval-quality/retrieval-quality.service.ts:249]
  └─> RetrievalQualityService.rankExact(query: readonly number[], candidates: readonly Candidate[]): string[] [projects/sempientor/sempientor-core/src/modules/model/modules/retrieval-quality/retrieval-quality.service.ts:309]
     ↳ Candidate ids by cosine similarity to the query on the full vector, best first.
    └─> RetrievalQualityService.byDescendingSimilarity(query: readonly number[], candidates: readonly Candidate[]): Candidate[] [projects/sempientor/sempientor-core/src/modules/model/modules/retrieval-quality/retrieval-quality.service.ts:56]
       ↳ Candidates ordered by cosine similarity to `query`, best first.
      └─> RetrievalQualityService.map(…)(candidate: Candidate): { candidate: Candidate; similarity: number; } [projects/sempientor/sempientor-core/src/modules/model/modules/retrieval-quality/retrieval-quality.service.ts:61]
        └─> RetrievalQualityService.cosineSimilarity(left: readonly number[], right: readonly number[]): number [projects/sempientor/sempientor-core/src/modules/model/modules/retrieval-quality/retrieval-quality.service.ts:218]
           ↳ Cosine similarity of two vectors, zero when either has no length.
```

**13. `SynthesizeDefinitionsService.check`** — depth 4 · orphan-root

```text
🚀 SynthesizeDefinitionsService.check(entry: unknown): CheckedSynthesis [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/semant/modules/synthesize-definitions/synthesize-definitions.service.ts:163]
  └─> SynthesizeDefinitionsService.checkEntry(entry: unknown): CheckedSynthesis [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/semant/modules/synthesize-definitions/synthesize-definitions.service.ts:58]
     ↳ One entry of a reply as a synthesis within the caps, or the reason it is not one.
    └─> SynthesizeDefinitionsService.map(…)(alternative: string): string [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/semant/modules/synthesize-definitions/synthesize-definitions.service.ts:66]
      └─> ModelRepliesService.oneLine(text: string): string [projects/sempientor/sempientor-core/src/modules/model/modules/model-replies/model-replies.service.ts:37]
         ↳ The text on one line with its whitespace collapsed, trimmed.
```

**14. `LoadFrequenciesService.commit`** — depth 4 · orphan-root

```text
🚀 LoadFrequenciesService.commit(lines: string[]): Promise<LoadFrequenciesSummary> [projects/sempientor/sempientor-core/src/modules/core/modules/ingestion/modules/load-frequencies/load-frequencies.service.ts:103]
  └─> LoadFrequenciesService.transaction(…)(manager: EntityManager): Promise<LoadFrequenciesSummary> [projects/sempientor/sempientor-core/src/modules/core/modules/ingestion/modules/load-frequencies/load-frequencies.service.ts:104]
    └─> LoadFrequenciesService.commitFrequencies(…): Promise<LoadFrequenciesSummary> [projects/sempientor/sempientor-core/src/modules/core/modules/ingestion/modules/load-frequencies/load-frequencies.service.ts:40]
       ↳ Upserts one corpus batch, then reports it.
      └─> LoadFrequenciesService.parseFrequencyLine(line: string): ParsedFrequencyLine [projects/sempientor/sempientor-core/src/modules/core/modules/ingestion/modules/load-frequencies/load-frequencies.service.ts:120]
         ↳ Reads one line as a word and its count; anything else is `malformed`, never an error.
```

**15. `DeterministicModelService.generate`** — depth ≥ 4 · orphan-root

```text
🚀 DeterministicModelService.generate(_tier: InferenceTier, prompt: string): Promise<ModelResult<string>> [projects/sempientor/sempientor-core/src/modules/model/modules/deterministic-model/deterministic-model.service.ts:108]
   ↳ Replays the text captured for the prompt.
  └─> DeterministicModelService.result(…)(): string [projects/sempientor/sempientor-core/src/modules/model/modules/deterministic-model/deterministic-model.service.ts:112]
    └─> DeterministicModelService.captured(prompt: string): unknown [projects/sempientor/sempientor-core/src/modules/model/modules/deterministic-model/deterministic-model.service.ts:59]
       ↳ The captured response to a prompt, or an error when none was captured.
      └─> MissingCapturedResponseError.constructor(prompt: string): MissingCapturedResponseError [projects/sempientor/sempientor-core/src/modules/model/modules/deterministic-model/deterministic-model.constants.ts:44]
```

**16. `DeterministicModelService.generateStructured`** — depth ≥ 4 · orphan-root

```text
🚀 DeterministicModelService.generateStructured(…): Promise<ModelResult<Output>> [projects/sempientor/sempientor-core/src/modules/model/modules/deterministic-model/deterministic-model.service.ts:124]
   ↳ Replays the structure captured for the prompt, validated by the schema.
  └─> DeterministicModelService.result(…)(): Output [projects/sempientor/sempientor-core/src/modules/model/modules/deterministic-model/deterministic-model.service.ts:129]
    └─> DeterministicModelService.captured(prompt: string): unknown [projects/sempientor/sempientor-core/src/modules/model/modules/deterministic-model/deterministic-model.service.ts:59]
       ↳ The captured response to a prompt, or an error when none was captured.
      └─> MissingCapturedResponseError.constructor(prompt: string): MissingCapturedResponseError [projects/sempientor/sempientor-core/src/modules/model/modules/deterministic-model/deterministic-model.constants.ts:44]
```

**17. `RankCandidatesService.check`** — depth 3 · orphan-root

```text
🚀 RankCandidatesService.check(entry: unknown): CheckedCommentary [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/syntax/modules/rank-candidates/rank-candidates.service.ts:412]
  └─> RankCandidatesService.checkCommentary(entry: unknown): CheckedCommentary [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/syntax/modules/rank-candidates/rank-candidates.service.ts:220]
     ↳ One entry of a reply as commentary within the caps, or the reason it is not.
    └─> ModelRepliesService.oneLine(text: string): string [projects/sempientor/sempientor-core/src/modules/model/modules/model-replies/model-replies.service.ts:37]
       ↳ The text on one line with its whitespace collapsed, trimmed.
```

**18. `refine(…)`** — depth 2 · orphan-root

```text
🚀 refine(…)(…): boolean [projects/sempientor/sempientor-core/src/modules/similar-senses/modules/survey-semantic/modules/reduce-domain/reduce-domain.constants.ts:40]
  └─> map(…)(…): string [projects/sempientor/sempientor-core/src/modules/similar-senses/modules/survey-semantic/modules/reduce-domain/reduce-domain.constants.ts:41]
```

**19. `ReadDecompositionsService.affix`** — depth 2 · orphan-root

```text
🚀 ReadDecompositionsService.affix({ argument }: Slot): MorphemeKind [projects/sempientor/sempientor-core/src/modules/core/modules/morphemize/modules/read-decompositions/read-decompositions.service.ts:149]
  └─> ReadDecompositionsService.affixKind(argument: string): Piece["kind"] [projects/sempientor/sempientor-core/src/modules/core/modules/morphemize/modules/read-decompositions/read-decompositions.service.ts:35]
     ↳ The kind an `affix` template's hyphens give a piece of `argument`.
```

**20. `ReadDecompositionsService.compound`** — depth 2 · orphan-root

```text
🚀 ReadDecompositionsService.compound({ argument }: Slot): MorphemeKind [projects/sempientor/sempientor-core/src/modules/core/modules/morphemize/modules/read-decompositions/read-decompositions.service.ts:152]
  └─> ReadDecompositionsService.affixKind(argument: string): Piece["kind"] [projects/sempientor/sempientor-core/src/modules/core/modules/morphemize/modules/read-decompositions/read-decompositions.service.ts:35]
     ↳ The kind an `affix` template's hyphens give a piece of `argument`.
```

**21. `ReadDecompositionsService.confix`** — depth 2 · orphan-root

```text
🚀 ReadDecompositionsService.confix({ index, last }: Slot): MorphemeKind [projects/sempientor/sempientor-core/src/modules/core/modules/morphemize/modules/read-decompositions/read-decompositions.service.ts:153]
  └─> ReadDecompositionsService.confixKind(index: number, last: number): Piece["kind"] [projects/sempientor/sempientor-core/src/modules/core/modules/morphemize/modules/read-decompositions/read-decompositions.service.ts:58]
     ↳ A confix's first argument is prefix-like, its last suffix-like and any between a root.
```

</details>

### Breadth

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `ImportReviewService.parseReview` | 8 | `ImportReviewService.map(…)`, `ImportReviewService.withoutByteOrderMark`, `ImportReviewService.findIndex(…)`, `ReviewFormatError.constructor`, `ImportReviewService.splitSections`, `ImportReviewService.markCutSections`, `ImportReviewService.map(…)`, `ImportReviewService.readSurvey` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/import-review/import-review.service.ts:420` |
| `SyntaxService.readings` | 8 | `SyntaxService.map(…)`, `SyntaxService.flatMap(…)`, `SyntaxService.map(…)`, `SyntaxService.filter(…)`, `SyntaxService.map(…)`, `SyntaxService.map(…)`, `SyntaxService.map(…)`, `SelectShownService.readingsOf` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/syntax/syntax.service.ts:264` |
| `PlanClustersService.induceClusters` | 8 | `PlanClustersService.candidateClusters`, `PlanClustersService.filter(…)`, `PlanClustersService.assignStable`, `PlanClustersService.nearestClusters`, `PlanClustersService.map(…)`, `PlanClustersService.totalOf`, `PlanClustersService.map(…)`, `PlanClustersService.map(…)` | `projects/sempientor/sempientor-core/src/modules/induce-definitions/modules/cluster-affix-senses/modules/plan-clusters/plan-clusters.service.ts:358` |

<details>
<summary>602 more callables</summary>

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `ClusterAffixSensesService.updateKept` | 8 | `ClusterAffixSensesService.flatMap(…)`, `ClusterAffixSensesService.map(…)`, `ClusterAffixSensesService.map(…)`, `ClusterAffixSensesService.flatMap(…)`, `ClusterAffixSensesService.map(…)`, `ClusterAffixSensesService.map(…)`, `ClusterAffixSensesService.map(…)`, `ClusterAffixSensesService.map(…)` | `projects/sempientor/sempientor-core/src/modules/induce-definitions/modules/cluster-affix-senses/cluster-affix-senses.service.ts:229` |
| `AssayPhasesService.embedGlosses` | 7 | `ModelService.embed`, `DeterministicModelService.embed`, `AssayPhasesService.map(…)`, `MeaningEmbeddingCountError.constructor`, `VectorsService.assertVectorWidth`, `AssayPhasesService.map(…)`, `AssayPhasesService.map(…)` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/assay-survey/modules/assay-phases/assay-phases.service.ts:126` |
| `AssayPhasesService.judgeReadings` | 7 | `AssayPhasesService.reply`, `AssayPhasesService.applyReadingJudgments`, `AssayPhasesService.map(…)`, `AssayPhasesService.transaction(…)`, `AssayPhasesService.map(…)`, `AssayPhasesService.filter(…)`, `AssayPhasesService.map(…)` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/assay-survey/modules/assay-phases/assay-phases.service.ts:162` |
| `ImportReviewService.summarize` | 7 | `ImportReviewService.emptyTally`, `ImportReviewService.filter(…)`, `ImportReviewService.outcomeOf`, `ImportReviewService.map(…)`, `ImportReviewService.filter(…)`, `ImportReviewService.flatMap(…)`, `ImportReviewService.filter(…)` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/import-review/import-review.service.ts:335` |
| `SynthesizeDefinitionsService.synthesizeDefinitions` | 7 | `SynthesizeDefinitionsService.readModelName(…)`, `ModelRepliesService.readModelName`, `SynthesizeDefinitionsService.structuredReply(…)`, `ModelRepliesService.structuredReply`, `SynthesizeDefinitionsService.synthesisPrompt`, `SynthesizeDefinitionsService.interpretReply`, `SynthesizeDefinitionsService.settle` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/semant/modules/synthesize-definitions/synthesize-definitions.service.ts:188` |
| `SemantService.infer` | 7 | `SynthesizeDefinitionsService.synthesizeDefinitions`, `SelectReadingsService.toReadings`, `SelectReadingsService.verdictsOf`, `SemantConfigurationError.constructor`, `SemantService.map(…)`, `ModelFailuresService.isConfigurationFailure`, `SemantModelError.constructor` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/semant/semant.service.ts:117` |
| `ComposeCandidatesFromMatchesService.compose` | 7 | `ScreenCandidatesService.emptyResult`, `ComposeCandidatesFromMatchesService.profilesOf`, `ComposeCandidatesFromMatchesService.skippedAffixes`, `ComposeCandidatesFromMatchesService.rankedFor`, `ComposeCandidatesFromMatchesService.screenMeaning`, `ComposeCandidatesFromMatchesService.screenCheap`, `ScreenCandidatesService.countStages` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/syntax/modules/compose-candidates-from-matches/compose-candidates-from-matches.service.ts:424` |
| `SyntaxService.answer` | 7 | `RankCandidatesService.rank`, `SyntaxService.readings`, `SelectShownService.rankAndSelect`, `SyntaxService.detailsOf`, `SelectShownService.emptyResult`, `SyntaxService.comment`, `SelectShownService.toCandidates` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/syntax/syntax.service.ts:72` |
| `IngestionService.commitBatch` | 7 | `IngestionService.map(…)`, `IngestionService.flatMap(…)`, `IngestionService.writeWord`, `IngestionService.count`, `IngestionService.sum`, `IngestionService.map(…)`, `IngestionService.map(…)` | `projects/sempientor/sempientor-core/src/modules/core/modules/ingestion/ingestion.service.ts:70` |
| `CentroidsService.mergeClusters` | 7 | `CentroidsService.startMerge`, `CentroidsService.centroidsOf`, `CentroidsService.map(…)`, `CentroidsService.map(…)`, `CentroidsService.mostSimilar`, `CentroidsService.mergePair`, `CentroidsService.map(…)` | `projects/sempientor/sempientor-core/src/modules/induce-definitions/modules/cluster-affix-senses/modules/plan-clusters/modules/centroids/centroids.service.ts:241` |
| `ProbePointsService.probe` | 7 | `ProbePointsService.resolveOperands`, `ProbePointsService.pointOf`, `ProbePointsService.map(…)`, `SimilarSensesService.findSimilar`, `ProbePointsService.filter(…)`, `ProbePointsService.map(…)`, `ProbePointsService.map(…)` | `projects/sempientor/sempientor-core/src/modules/similar-senses/modules/survey-semantic/modules/reduce-domain/modules/probe-points/probe-points.service.ts:182` |
| `ReduceDomainService.reduceDomain` | 7 | `ReduceDomainService.map(…)`, `ProbePointsService.pointOfOperands`, `SimilarSensesService.findSimilar`, `ReduceDomainService.map(…)`, `ReduceDomainService.map(…)`, `EmptyDomainError.constructor`, `ReduceDomainService.map(…)` | `projects/sempientor/sempientor-core/src/modules/similar-senses/modules/survey-semantic/modules/reduce-domain/reduce-domain.service.ts:73` |
| `SurveyPhonotacticService.transaction(…)` | 7 | `SurveyPhonotacticService.readInventory`, `SurveyPhonotacticService.readOccupants`, `SurveyPhonotacticService.rankSequences`, `SurveyPhonotacticService.onlyRow`, `SurveyPhonotacticService.map(…)`, `SurveyPhonotacticService.map(…)`, `SurveyPhonotacticService.insertGaps` | `projects/sempientor/sempientor-core/src/modules/survey-phonotactic/survey-phonotactic.service.ts:368` |
| `ComposeCoinagesService.insertBatch` | 6 | `ComposeCoinagesService.map(…)`, `ComposeCoinagesService.map(…)`, `ComposeCoinagesService.map(…)`, `ComposeCoinagesService.map(…)`, `ComposeCoinagesService.map(…)`, `ComposeCoinagesService.insertParts` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/compose-coinages.service.ts:122` |
| `ComposeCoinagesService.insertParts` | 6 | `ComposeCoinagesService.flatMap(…)`, `ComposeCoinagesService.map(…)`, `ComposeCoinagesService.map(…)`, `ComposeCoinagesService.map(…)`, `ComposeCoinagesService.map(…)`, `ComposeCoinagesService.map(…)` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/compose-coinages.service.ts:147` |
| `AssayPhasesService.placeReadings` | 6 | `SimilarSensesService.findSimilar`, `AssayPhasesService.map(…)`, `AssayPhasesService.map(…)`, `AssayPhasesService.map(…)`, `AssayPhasesService.map(…)`, `AssayPhasesService.map(…)` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/assay-survey/modules/assay-phases/assay-phases.service.ts:219` |
| `MorphemizeWordService.segmentedSequences` | 6 | `MorphemizeWordService.affixForms`, `MorphemizeWordService.splitWord`, `MorphemizeWordService.caseVariants`, `MorphemizeWordService.map(…)`, `MorphemizeWordService.map(…)`, `MorphemizeWordService.flatMap(…)` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/semant/modules/morphemize-word/morphemize-word.service.ts:199` |
| `MorphemizeWordService.transaction(…)` | 6 | `MorphemizeWordService.caseVariants`, `MorphemizeWordService.wordSensesByForm`, `MorphemizeWordService.rankSequences`, `MorphemizeWordService.findSequences`, `MorphemizeWordService.loadSenses`, `MorphemizeWordService.map(…)` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/semant/modules/morphemize-word/morphemize-word.service.ts:307` |
| `ComposeCandidatesFromMatchesService.neighborsOf` | 6 | `ScreenCandidatesService.chunk`, `ComposeCandidatesFromMatchesService.embedDescriptions`, `MeaningEmbeddingCountError.constructor`, `SimilarSensesService.findSimilar`, `ComposeCandidatesFromMatchesService.meaningOf`, `ComposeCandidatesFromMatchesService.neighborSenses` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/syntax/modules/compose-candidates-from-matches/compose-candidates-from-matches.service.ts:146` |
| `RankCandidatesService.askJudge` | 6 | `RankCandidatesService.configured`, `RankCandidatesService.reply`, `RankCandidatesService.judgmentPrompt`, `RankCandidatesService.map(…)`, `RankCandidatesService.interpretJudgments`, `RankCandidatesService.map(…)` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/syntax/modules/rank-candidates/rank-candidates.service.ts:79` |
| `RankCandidatesService.semanticFit` | 6 | `RankCandidatesService.filter(…)`, `RankCandidatesService.filter(…)`, `RankCandidatesService.mean`, `RankCandidatesService.map(…)`, `RankCandidatesService.map(…)`, `RankCandidatesService.unit` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/syntax/modules/rank-candidates/rank-candidates.service.ts:196` |
| `SyntaxService.syntax` | 6 | `SyntaxInputError.constructor`, `SyntaxService.match`, `SelectShownService.emptyResult`, `SyntaxService.compose`, `SyntaxService.answer`, `GraphRunsService.recordOnce` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/syntax/syntax.service.ts:303` |
| `MorphemizeService.commitBatch` | 6 | `MorphemizeService.map(…)`, `MorphemizeService.flatMap(…)`, `MorphemizeService.findWordId`, `MorphemizeService.writeWord`, `MorphemizeService.filter(…)`, `MorphemizeService.filter(…)` | `projects/sempientor/sempientor-core/src/modules/core/modules/morphemize/morphemize.service.ts:68` |
| `DiscoverAffixesService.findSplitsByLetter` | 6 | `DiscoverAffixesService.map(…)`, `DiscoverAffixesService.map(…)`, `DiscoverAffixesService.chooseRealSplits`, `DiscoverAffixesService.map(…)`, `DiscoverAffixesService.map(…)`, `DiscoverAffixesService.map(…)` | `projects/sempientor/sempientor-core/src/modules/discover-affixes/discover-affixes.service.ts:174` |
| `ClusterAffixSensesService.retain` | 6 | `ClusterAffixSensesService.flatMap(…)`, `ClusterAffixSensesService.map(…)`, `ClusterAffixSensesService.movePositions`, `ClusterAffixSensesService.filter(…)`, `ClusterAffixSensesService.refreshWordSenses`, `ClusterAffixSensesService.flatMap(…)` | `projects/sempientor/sempientor-core/src/modules/induce-definitions/modules/cluster-affix-senses/cluster-affix-senses.service.ts:153` |
| `ClusterAffixSensesService.rewrite` | 6 | `ClusterAffixSensesService.plannedClusters`, `ClusterAffixSensesService.retain`, `ClusterAffixSensesService.updateKept`, `ClusterAffixSensesService.filter(…)`, `ClusterAffixSensesService.writeNew`, `ClusterAffixSensesService.filter(…)` | `projects/sempientor/sempientor-core/src/modules/induce-definitions/modules/cluster-affix-senses/cluster-affix-senses.service.ts:183` |
| `ClusterAffixSensesService.writeNewSenses` | 6 | `ClusterAffixSensesService.map(…)`, `ClusterAffixSensesService.map(…)`, `ClusterAffixSensesService.map(…)`, `ClusterAffixSensesService.map(…)`, `ClusterAffixSensesService.map(…)`, `ClusterAffixSensesService.map(…)` | `projects/sempientor/sempientor-core/src/modules/induce-definitions/modules/cluster-affix-senses/cluster-affix-senses.service.ts:303` |
| `RetrievalQualityService.rankFunnel` | 6 | `RetrievalQualityService.byDescendingSimilarity`, `RetrievalQualityService.slice`, `RetrievalQualityService.map(…)`, `RetrievalQualityService.map(…)`, `RetrievalQualityService.rankExact`, `RetrievalQualityService.filter(…)` | `projects/sempientor/sempientor-core/src/modules/model/modules/retrieval-quality/retrieval-quality.service.ts:320` |
| `LearnPhonotacticsService.writeSegments` | 6 | `LearnPhonotacticsService.map(…)`, `LearnPhonotacticsService.map(…)`, `LearnPhonotacticsService.map(…)`, `LearnPhonotacticsService.countRows`, `LearnPhonotacticsService.map(…)`, `LearnPhonotacticsService.map(…)` | `projects/sempientor/sempientor-core/src/modules/survey-phonotactic/modules/learn-phonotactics/learn-phonotactics.service.ts:181` |
| `ComposeCoinagesService.composeReadingsOf` | 5 | `ComposeReadingsService.composeReadings`, `ComposeCoinagesService.map(…)`, `ComposeCoinagesService.map(…)`, `ComposeCoinagesService.map(…)`, `ComposeCoinagesService.filter(…)` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/compose-coinages.service.ts:49` |
| `AssaySurveyService.nextBatch` | 5 | `AssaySurveyService.withWave`, `AssaySurveyService.waveBatch`, `AssaySurveyService.embedBatch`, `AssaySurveyService.placeBatch`, `AssaySurveyService.judgeBatch` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/assay-survey/assay-survey.service.ts:96` |
| `ImportReviewService.readSection` | 5 | `ImportReviewService.readKeys`, `ImportReviewService.readIdentity`, `isUuid`, `ImportReviewService.failure`, `ImportReviewService.readDecision` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/import-review/import-review.service.ts:264` |
| `RenderSummariesService.canonicalJson` | 5 | `RenderSummariesService.isList`, `RenderSummariesService.map(…)`, `RenderSummariesService.isRecord`, `RenderSummariesService.map(…)`, `RenderSummariesService.toSorted(…)` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/render-summaries/render-summaries.service.ts:191` |
| `RenderSummariesService.renderSurvey` | 5 | `RenderSummariesService.surveyState`, `RenderSummariesService.renderFlags`, `RenderSummariesService.capitalize`, `EscapeMarkdownService.escapeMarkdown`, `RenderSummariesService.renderParameters` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/render-summaries/render-summaries.service.ts:217` |
| `MorphemizeWordService.findSequences` | 5 | `MorphemizeWordService.groupSplitParts`, `MorphemizeWordService.caseVariants`, `MorphemizeWordService.segmentedSequences`, `MorphemizeWordService.preferDecomposed`, `MorphemizeWordService.mergeSequences` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/semant/modules/morphemize-word/morphemize-word.service.ts:56` |
| `MorphemizeWordService.splitWord` | 5 | `MorphemizeWordService.filter(…)`, `MorphemizeWordService.filter(…)`, `MorphemizeWordService.peelPrefixes`, `MorphemizeWordService.peelSuffixes`, `MorphemizeWordService.map(…)` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/semant/modules/morphemize-word/morphemize-word.service.ts:410` |
| `SelectReadingsService.renderMarkdown` | 5 | `EscapeMarkdownService.escapeMarkdown`, `SelectReadingsService.sourceLine`, `SelectReadingsService.modelName`, `SelectReadingsService.dictionaryLines`, `SelectReadingsService.flatMap(…)` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/semant/modules/select-readings/select-readings.service.ts:161` |
| `SemantService.answer` | 5 | `MorphemizeWordService.morphemizeWord`, `SelectReadingsService.groupDictionary`, `SelectReadingsService.selectReadings`, `SelectReadingsService.toReadings`, `SemantService.infer` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/semant/semant.service.ts:56` |
| `ScoreWordlikenessService.scoreSyllables` | 5 | `ScoreWordlikenessService.map(…)`, `ScoreWordlikenessService.flatMap(…)`, `ScoreWordlikenessService.flatMap(…)`, `ScoreWordlikenessService.meanLog`, `ScoreWordlikenessService.filter(…)` | `projects/sempientor/sempientor-core/src/modules/survey-phonotactic/modules/score-wordlikeness/score-wordlikeness.service.ts:105` |
| `ScreenCandidatesService.composeDerivations` | 5 | `ScreenCandidatesService.filter(…)`, `ComposeReadingsService.deriveCandidates`, `ScreenCandidatesService.filter(…)`, `ComposeReadingsService.stackCandidates`, `ScreenCandidatesService.basesFor` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/syntax/modules/compose-candidates-from-matches/modules/screen-candidates/screen-candidates.service.ts:136` |
| `ComposeCandidatesFromMatchesService.meaningOf` | 5 | `ScreenCandidatesService.selectNeighbors`, `ComposeCandidatesFromMatchesService.map(…)`, `ComposeCandidatesFromMatchesService.filter(…)`, `DescribePartsService.describeParts`, `ScreenCandidatesService.partRows` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/syntax/modules/compose-candidates-from-matches/compose-candidates-from-matches.service.ts:109` |
| `ComposeCandidatesFromMatchesService.screenMeaning` | 5 | `ComposeCandidatesFromMatchesService.filter(…)`, `ComposeCandidatesFromMatchesService.neighborsOf`, `MeaningJudgeCountError.constructor`, `ComposeCandidatesFromMatchesService.map(…)`, `ComposeCandidatesFromMatchesService.map(…)` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/syntax/modules/compose-candidates-from-matches/compose-candidates-from-matches.service.ts:328` |
| `RankCandidatesService.comment` | 5 | `RankCandidatesService.configured`, `RankCandidatesService.reply`, `RankCandidatesService.commentaryPrompt`, `RankCandidatesService.interpretCommentary`, `RankCandidatesService.settleCommentary` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/syntax/modules/rank-candidates/rank-candidates.service.ts:235` |
| `RenderSyntaxService.renderMarkdown` | 5 | `EscapeMarkdownService.escapeMarkdown`, `RenderSyntaxService.map(…)`, `RenderSyntaxService.map(…)`, `RenderSyntaxService.flatMap(…)`, `RenderSyntaxService.map(…)` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/syntax/modules/select-shown/modules/render-syntax/render-syntax.service.ts:138` |
| `SelectShownService.selectShown` | 5 | `SelectShownService.filter(…)`, `SelectShownService.map(…)`, `SelectShownService.filter(…)`, `SelectShownService.diversify(…)`, `SelectShownService.diversify` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/syntax/modules/select-shown/select-shown.service.ts:306` |
| `EmbedSensesService.embedNextBatch` | 5 | `ModelService.embed`, `DeterministicModelService.embed`, `EmbedSensesService.map(…)`, `VectorsService.assertVectorWidth`, `EmbedSensesService.write` | `projects/sempientor/sempientor-core/src/modules/embed-senses/embed-senses.service.ts:64` |
| `PlanClustersService.candidateClusters` | 5 | `PlanClustersService.toSorted(…)`, `PlanClustersService.mergeSimilarSenses`, `PlanClustersService.map(…)`, `PlanClustersService.clusterVectors`, `PlanClustersService.map(…)` | `projects/sempientor/sempientor-core/src/modules/induce-definitions/modules/cluster-affix-senses/modules/plan-clusters/plan-clusters.service.ts:100` |
| `PlanClustersService.clusterVectors` | 5 | `PlanClustersService.settle`, `PlanClustersService.leaderItems`, `PlanClustersService.map(…)`, `PlanClustersService.groupsOf`, `PlanClustersService.mergeAndSettle` | `projects/sempientor/sempientor-core/src/modules/induce-definitions/modules/cluster-affix-senses/modules/plan-clusters/plan-clusters.service.ts:339` |
| `PlanClustersService.mergeSimilarSenses` | 5 | `PlanClustersService.map(…)`, `PlanClustersService.toSorted(…)`, `PlanClustersService.filter(…)`, `PlanClustersService.flatMap(…)`, `PlanClustersService.flatMap(…)` | `projects/sempientor/sempientor-core/src/modules/induce-definitions/modules/cluster-affix-senses/modules/plan-clusters/plan-clusters.service.ts:391` |
| `ClusterAffixSensesService.planMorpheme` | 5 | `ClusterAffixSensesService.readSenses`, `ClusterAffixSensesService.emptyStats`, `PlanClustersService.induceClusters`, `PlanClustersService.planClusters`, `ClusterAffixSensesService.storedSenses` | `projects/sempientor/sempientor-core/src/modules/induce-definitions/modules/cluster-affix-senses/cluster-affix-senses.service.ts:346` |
| `RetrievalQualityService.buildSample` | 5 | `RetrievalQualityService.flatMap(…)`, `RetrievalQualityService.isDescribing`, `RetrievalQualityService.map(…)`, `RetrievalQualityService.queriesOf`, `RetrievalQualityService.map(…)` | `projects/sempientor/sempientor-core/src/modules/model/modules/retrieval-quality/retrieval-quality.service.ts:186` |
| `RetrievalQualityService.evaluate` | 5 | `RetrievalQualityService.embedSample`, `RetrievalQualityService.candidatesOf`, `RetrievalQualityService.scoreRankings`, `RetrievalQualityService.search`, `RetrievalQualityService.judgeGate` | `projects/sempientor/sempientor-core/src/modules/model/modules/retrieval-quality/retrieval-quality.service.ts:243` |
| `RetrievalQualityService.scoreRankings` | 5 | `RetrievalQualityService.map(…)`, `RetrievalQualityService.mean(…)`, `RetrievalQualityService.mean`, `RetrievalQualityService.mean(…)`, `RetrievalQualityService.mean(…)` | `projects/sempientor/sempientor-core/src/modules/model/modules/retrieval-quality/retrieval-quality.service.ts:343` |
| `ProbePointsService.pointOf` | 5 | `ProbePointsService.map(…)`, `ProbePointsService.map(…)`, `ProbePointsService.combineOperands`, `ProbePointsService.map(…)`, `ZeroPointError.constructor` | `projects/sempientor/sempientor-core/src/modules/similar-senses/modules/survey-semantic/modules/reduce-domain/modules/probe-points/probe-points.service.ts:66` |
| `SurveySemanticService.emptyCells` | 5 | `SurveySemanticService.countTouching`, `SurveySemanticService.toSorted(…)`, `SurveySemanticService.map(…)`, `SurveySemanticService.filter(…)`, `SurveySemanticService.gridOf` | `projects/sempientor/sempientor-core/src/modules/similar-senses/modules/survey-semantic/survey-semantic.service.ts:114` |
| `SurveySemanticService.insertGaps` | 5 | `SurveySemanticService.map(…)`, `SurveySemanticService.filter(…)`, `SurveySemanticService.map(…)`, `SurveySemanticService.map(…)`, `SurveySemanticService.map(…)` | `projects/sempientor/sempientor-core/src/modules/similar-senses/modules/survey-semantic/survey-semantic.service.ts:159` |
| `SurveySemanticService.rankEmptyCells` | 5 | `SurveySemanticService.binAxes`, `SurveySemanticService.occupiedCells`, `SurveySemanticService.emptyCells`, `SurveySemanticService.reduce(…)`, `SurveySemanticService.map(…)` | `projects/sempientor/sempientor-core/src/modules/similar-senses/modules/survey-semantic/survey-semantic.service.ts:312` |
| `LearnPhonotacticsService.segmentRows` | 5 | `LearnPhonotacticsService.map(…)`, `LearnPhonotacticsService.toSorted(…)`, `LearnPhonotacticsService.map(…)`, `LearnPhonotacticsService.withShares(…)`, `LearnPhonotacticsService.withShares` | `projects/sempientor/sempientor-core/src/modules/survey-phonotactic/modules/learn-phonotactics/learn-phonotactics.service.ts:114` |
| `LearnPhonotacticsService.writeBiphones` | 5 | `LearnPhonotacticsService.map(…)`, `LearnPhonotacticsService.map(…)`, `LearnPhonotacticsService.countRows`, `LearnPhonotacticsService.map(…)`, `LearnPhonotacticsService.map(…)` | `projects/sempientor/sempientor-core/src/modules/survey-phonotactic/modules/learn-phonotactics/learn-phonotactics.service.ts:160` |
| `LearnPhonotacticsService.toRows` | 5 | `LearnPhonotacticsService.map(…)`, `LearnPhonotacticsService.toSorted(…)`, `LearnPhonotacticsService.withShares(…)`, `LearnPhonotacticsService.withShares`, `LearnPhonotacticsService.flatMap(…)` | `projects/sempientor/sempientor-core/src/modules/survey-phonotactic/modules/learn-phonotactics/learn-phonotactics.service.ts:264` |
| `SurveyPhonotacticService.insertGaps` | 5 | `SurveyPhonotacticService.map(…)`, `SurveyPhonotacticService.map(…)`, `SurveyPhonotacticService.map(…)`, `SurveyPhonotacticService.filter(…)`, `SurveyPhonotacticService.map(…)` | `projects/sempientor/sempientor-core/src/modules/survey-phonotactic/survey-phonotactic.service.ts:69` |
| `SurveyPhonotacticService.rankSequences` | 5 | `SurveyPhonotacticService.enumerateSyllables`, `SurveyPhonotacticService.formOf`, `ScoreWordlikenessService.scoreSyllables`, `SurveyPhonotacticService.toSorted(…)`, `SurveyPhonotacticService.toSorted(…)` | `projects/sempientor/sempientor-core/src/modules/survey-phonotactic/survey-phonotactic.service.ts:316` |
| `ComposeReadingsService.composeReadings` | 4 | `ComposeReadingsService.composableKind`, `ComposeReadingsService.filter(…)`, `ComposeReadingsService.filter(…)`, `ComposeReadingsService.map(…)` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/compose-readings/compose-readings.service.ts:100` |
| `ComposeReadingsService.map(…)` | 4 | `ComposeReadingsService.adjoin`, `ComposeReadingsService.fits`, `ComposeReadingsService.map(…)`, `ComposeReadingsService.readingParts` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/compose-readings/compose-readings.service.ts:114` |
| `ComposeCoinagesService.transaction(…)` | 4 | `ComposeCoinagesService.findSurvey`, `ComposeCoinagesService.countCoinages`, `ComposeCoinagesService.insertReadings`, `ComposeCoinagesService.composeReadingsOf` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/compose-coinages.service.ts:208` |
| `DescribePartsService.map(…)` | 4 | `DescribePartsService.filter(…)`, `DescribePartsService.describeParts`, `DescribePartsService.map(…)`, `DescribePartsService.filter(…)` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/define-coinages/modules/describe-parts/describe-parts.service.ts:47` |
| `ImportReviewService.importReview` | 4 | `ImportReviewService.parseReview`, `ImportReviewService.importEntry`, `ImportReviewService.summarize`, `ImportReviewService.renderSummary` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/import-review/import-review.service.ts:399` |
| `ExportCoinagesService.exportCoinages` | 4 | `SurveyNotFoundError.constructor`, `ExportCoinagesService.countSurvivors`, `ExportCoinagesService.map(…)`, `ExportCoinagesService.renderReview` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/import-review/modules/export-coinages/export-coinages.service.ts:89` |
| `RenderSummariesService.indexParameters` | 4 | `RenderSummariesService.toSorted(…)`, `RenderSummariesService.map(…)`, `RenderSummariesService.truncateByCodePoints`, `EscapeMarkdownService.escapeMarkdown` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/render-summaries/render-summaries.service.ts:76` |
| `RenderSummariesService.summaryFiles` | 4 | `RenderSummariesService.toSorted(…)`, `RenderSummariesService.map(…)`, `RenderSummariesService.renderIndex`, `RenderSummariesService.map(…)` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/render-summaries/render-summaries.service.ts:251` |
| `MorphemizeWordService.loadSenses` | 4 | `MorphemizeWordService.flatMap(…)`, `MorphemizeWordService.filter(…)`, `MorphemizeWordService.caseVariants`, `MorphemizeWordService.wordSensesByForm` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/semant/modules/morphemize-word/morphemize-word.service.ts:76` |
| `MorphemizeWordService.map(…)` | 4 | `MorphemizeWordService.plainSequence`, `MorphemizeWordService.map(…)`, `MorphemizeWordService.toSorted(…)`, `MorphemizeWordService.some(…)` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/semant/modules/morphemize-word/morphemize-word.service.ts:270` |
| `SynthesizeDefinitionsService.checkEntry` | 4 | `ModelRepliesService.oneLine`, `SynthesizeDefinitionsService.map(…)`, `SynthesizeDefinitionsService.problem`, `SynthesizeDefinitionsService.filter(…)` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/semant/modules/synthesize-definitions/synthesize-definitions.service.ts:58` |
| `ScoreWordlikenessService.buildWordlikenessModel` | 4 | `ScoreWordlikenessService.map(…)`, `ScoreWordlikenessService.map(…)`, `ScoreWordlikenessService.map(…)`, `ScoreWordlikenessService.map(…)` | `projects/sempientor/sempientor-core/src/modules/survey-phonotactic/modules/score-wordlikeness/score-wordlikeness.service.ts:58` |
| `ScreenCandidatesService.countStages` | 4 | `ScreenCandidatesService.filter(…)`, `ScreenCandidatesService.filter(…)`, `ScreenCandidatesService.filter(…)`, `ScreenCandidatesService.filter(…)` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/syntax/modules/compose-candidates-from-matches/modules/screen-candidates/screen-candidates.service.ts:182` |
| `ScreenCandidatesService.map(…)` | 4 | `ScreenCandidatesService.flatMap(…)`, `ScreenCandidatesService.map(…)`, `ScreenCandidatesService.filter(…)`, `ScreenCandidatesService.meanFit` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/syntax/modules/compose-candidates-from-matches/modules/screen-candidates/screen-candidates.service.ts:250` |
| `ScreenCandidatesService.transcribe` | 4 | `ScreenCandidatesService.find(…)`, `ScreenCandidatesService.map(…)`, `ScreenCandidatesService.flatMap(…)`, `ScreenCandidatesService.map(…)` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/syntax/modules/compose-candidates-from-matches/modules/screen-candidates/screen-candidates.service.ts:297` |
| `ComposeCandidatesFromMatchesService.embedDescriptions` | 4 | `ComposeCandidatesFromMatchesService.map(…)`, `ModelService.embed`, `DeterministicModelService.embed`, `VectorsService.assertVectorWidth` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/syntax/modules/compose-candidates-from-matches/compose-candidates-from-matches.service.ts:88` |
| `ComposeCandidatesFromMatchesService.profilesOf` | 4 | `ComposeCandidatesFromMatchesService.map(…)`, `ComposeCandidatesFromMatchesService.map(…)`, `ComposeCandidatesFromMatchesService.toSorted(…)`, `ComposeCandidatesFromMatchesService.filter(…)` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/syntax/modules/compose-candidates-from-matches/compose-candidates-from-matches.service.ts:184` |
| `ComposeCandidatesFromMatchesService.screenSound` | 4 | `ComposeCandidatesFromMatchesService.filter(…)`, `ScoreWordlikenessService.loadModel`, `ComposeCandidatesFromMatchesService.flatMap(…)`, `ComposeCandidatesFromMatchesService.map(…)` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/syntax/modules/compose-candidates-from-matches/compose-candidates-from-matches.service.ts:382` |
| `RankCandidatesService.interpretJudgments` | 4 | `RankCandidatesService.from(…)`, `RankCandidatesService.every(…)`, `RankCandidatesService.map(…)`, `RankCandidatesService.filter(…)` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/syntax/modules/rank-candidates/rank-candidates.service.ts:317` |
| `RenderSyntaxService.candidateLines` | 4 | `RenderSyntaxService.flagPhrases`, `EscapeMarkdownService.escapeMarkdown`, `RenderSyntaxService.map(…)`, `RenderSyntaxService.number` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/syntax/modules/select-shown/modules/render-syntax/render-syntax.service.ts:37` |
| `MatchMorphemesService.matchMorphemes` | 4 | `MatchMorphemesService.embedDescription`, `MatchMorphemesService.matchRoots`, `MatchMorphemesService.matchAffixes`, `MatchMorphemesService.emptyReason` | `projects/sempientor/sempientor-core/src/modules/similar-senses/modules/match-morphemes/match-morphemes.service.ts:141` |
| `SelectShownService.partsKeyOf` | 4 | `SelectShownService.map(…)`, `SelectShownService.map(…)`, `SelectShownService.toSorted(…)`, `SelectShownService.every(…)` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/syntax/modules/select-shown/select-shown.service.ts:224` |
| `SyntaxService.comment` | 4 | `RankCandidatesService.comment`, `SyntaxConfigurationError.constructor`, `SelectShownService.failureNote`, `SelectShownService.hasQuotaCause` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/syntax/syntax.service.ts:106` |
| `SyntaxService.compose` | 4 | `ComposeCandidatesFromMatchesService.compose`, `RankCandidatesService.meaningJudge`, `SelectShownService.matchNotes`, `SyntaxService.meaningLost` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/syntax/syntax.service.ts:146` |
| `SyntaxService.match` | 4 | `MatchMorphemesService.matchMorphemes`, `ModelFailuresService.isConfigurationFailure`, `SyntaxConfigurationError.constructor`, `SelectShownService.hasQuotaCause` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/syntax/syntax.service.ts:208` |
| `IngestionService.writePronunciations` | 4 | `IngestionService.map(…)`, `IngestionService.map(…)`, `IngestionService.filter(…)`, `IngestionService.map(…)` | `projects/sempientor/sempientor-core/src/modules/core/modules/ingestion/ingestion.service.ts:163` |
| `MorphemizeService.writeWord` | 4 | `MorphemizeService.morphemeIdsOf`, `MorphemizeService.writeReading`, `MorphemizeService.removeUnused`, `MorphemizeService.sum` | `projects/sempientor/sempientor-core/src/modules/core/modules/morphemize/morphemize.service.ts:249` |
| `PronunciationBackfillService.commitBatch` | 4 | `PronunciationBackfillService.map(…)`, `PronunciationBackfillService.flatMap(…)`, `PronunciationBackfillService.writeEntries`, `PronunciationBackfillService.filter(…)` | `projects/sempientor/sempientor-core/src/modules/core/modules/pronunciation-backfill/pronunciation-backfill.service.ts:74` |
| `PronunciationBackfillService.writeEntries` | 4 | `PronunciationBackfillService.findWordIds`, `PronunciationBackfillService.map(…)`, `PronunciationBackfillService.findLexiconWordIds`, `PronunciationBackfillService.planBackfill` | `projects/sempientor/sempientor-core/src/modules/core/modules/pronunciation-backfill/pronunciation-backfill.service.ts:245` |
| `DiscoverAffixesService.chooseRealSplits` | 4 | `DiscoverAffixesService.map(…)`, `DiscoverAffixesService.map(…)`, `DiscoverAffixesService.flatMap(…)`, `DiscoverAffixesService.filter(…)` | `projects/sempientor/sempientor-core/src/modules/discover-affixes/discover-affixes.service.ts:73` |
| `EmbedSensesService.embedSenses` | 4 | `EmbeddingWidthError.constructor`, `EmbedSensesService.countUpToDate`, `GraphRunsService.batchLoop`, `GraphRunsService.run` | `projects/sempientor/sempientor-core/src/modules/embed-senses/embed-senses.service.ts:132` |
| `CentroidsService.mergePair` | 4 | `CentroidsService.centroidOf`, `CentroidsService.add`, `CentroidsService.setSimilarity`, `CentroidsService.refreshNearest` | `projects/sempientor/sempientor-core/src/modules/induce-definitions/modules/cluster-affix-senses/modules/plan-clusters/modules/centroids/centroids.service.ts:25` |
| `PlanClustersService.map(…)` | 4 | `PlanClustersService.map(…)`, `PlanClustersService.filter(…)`, `PlanClustersService.flatMap(…)`, `PlanClustersService.toSorted(…)` | `projects/sempientor/sempientor-core/src/modules/induce-definitions/modules/cluster-affix-senses/modules/plan-clusters/plan-clusters.service.ts:249` |
| `ClusterAffixSensesService.plannedClusters` | 4 | `ClusterAffixSensesService.map(…)`, `PlanClustersService.planClusters`, `ClusterAffixSensesService.map(…)`, `ClusterAffixSensesService.storedSenses` | `projects/sempientor/sempientor-core/src/modules/induce-definitions/modules/cluster-affix-senses/cluster-affix-senses.service.ts:103` |
| `ClusterAffixSensesService.writeNewMembers` | 4 | `ClusterAffixSensesService.flatMap(…)`, `ClusterAffixSensesService.map(…)`, `ClusterAffixSensesService.map(…)`, `ClusterAffixSensesService.map(…)` | `projects/sempientor/sempientor-core/src/modules/induce-definitions/modules/cluster-affix-senses/cluster-affix-senses.service.ts:285` |
| `InduceDefinitionsService.defineClusters` | 4 | `InduceDefinitionsService.evidenceOf`, `InduceDefinitionsService.ask`, `InduceDefinitionsService.definitionPrompt`, `InduceDefinitionsService.inducedVersion` | `projects/sempientor/sempientor-core/src/modules/induce-definitions/induce-definitions.service.ts:104` |
| `InduceDefinitionsService.evidenceOf` | 4 | `InduceDefinitionsService.map(…)`, `InduceDefinitionsService.map(…)`, `InduceDefinitionsService.map(…)`, `InduceDefinitionsService.map(…)` | `projects/sempientor/sempientor-core/src/modules/induce-definitions/induce-definitions.service.ts:146` |
| `InduceDefinitionsService.induceNextBatch` | 4 | `ClusterAffixSensesService.nextMorpheme`, `ClusterAffixSensesService.planMorpheme`, `InduceDefinitionsService.defineClusters`, `InduceDefinitionsService.write` | `projects/sempientor/sempientor-core/src/modules/induce-definitions/induce-definitions.service.ts:185` |
| `InduceDefinitionsService.induceDefinitions` | 4 | `InduceDefinitionsService.resolveEmbeddingModel`, `GraphRunsService.batchLoop`, `GraphRunsService.run`, `InduceDefinitionsService.inducedVersion` | `projects/sempientor/sempientor-core/src/modules/induce-definitions/induce-definitions.service.ts:314` |
| `RetrievalQualityService.embedSample` | 4 | `RetrievalQualityService.map(…)`, `RetrievalQualityService.embedAll`, `RetrievalQualityService.map(…)`, `RetrievalQualityService.map(…)` | `projects/sempientor/sempientor-core/src/modules/model/modules/retrieval-quality/retrieval-quality.service.ts:97` |
| `ProbePointsService.resolve` | 4 | `ProbeExpressionsService.parseSenseReference`, `UnknownSenseError.constructor`, `AmbiguousSenseError.constructor`, `ProbePointsService.map(…)` | `projects/sempientor/sempientor-core/src/modules/similar-senses/modules/survey-semantic/modules/reduce-domain/modules/probe-points/probe-points.service.ts:97` |
| `ReduceDomainService.placeAxis` | 4 | `ProbePointsService.pointOfOperands`, `PlaceAxesService.axisFrame`, `ZeroAxisError.constructor`, `PlaceAxesService.coordinateOf` | `projects/sempientor/sempientor-core/src/modules/similar-senses/modules/survey-semantic/modules/reduce-domain/reduce-domain.service.ts:48` |
| `SurveySemanticService.nearestPoints` | 4 | `SurveySemanticService.map(…)`, `SurveySemanticService.boundsOf`, `SurveySemanticService.toSorted(…)`, `SurveySemanticService.map(…)` | `projects/sempientor/sempientor-core/src/modules/similar-senses/modules/survey-semantic/survey-semantic.service.ts:186` |
| `LearnPhonotacticsService.transaction(…)` | 4 | `LearnPhonotacticsService.countCorpus`, `LearnPhonotacticsService.toRows`, `LearnPhonotacticsService.writeSegments`, `LearnPhonotacticsService.writeBiphones` | `projects/sempientor/sempientor-core/src/modules/survey-phonotactic/modules/learn-phonotactics/learn-phonotactics.service.ts:220` |
| `SurveyPhonotacticService.enumerateSyllables` | 4 | `SurveyPhonotacticService.runs`, `SurveyPhonotacticService.memoize(…)`, `SurveyPhonotacticService.memoize`, `SurveyPhonotacticService.memoize(…)` | `projects/sempientor/sempientor-core/src/modules/survey-phonotactic/survey-phonotactic.service.ts:229` |
| `ComposeReadingsService.stackCandidates` | 3 | `ComposeReadingsService.composableKind`, `ComposeReadingsService.adjoin`, `ComposeReadingsService.stackParts` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/compose-readings/compose-readings.service.ts:165` |
| `SimilarSensesService.textToPoint` | 3 | `ModelService.embed`, `DeterministicModelService.embed`, `VectorsService.assertVectorWidth` | `projects/sempientor/sempientor-core/src/modules/similar-senses/similar-senses.service.ts:74` |
| `SimilarSensesService.transaction(…)` | 3 | `SimilarSensesService.queryVector`, `buildSimilarSensesSql`, `SimilarSensesService.map(…)` | `projects/sempientor/sempientor-core/src/modules/similar-senses/similar-senses.service.ts:102` |
| `AssayPhasesService.transaction(…)` | 3 | `AssayPhasesService.map(…)`, `AssayPhasesService.map(…)`, `ScoreCoinagesService.rescore` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/assay-survey/modules/assay-phases/assay-phases.service.ts:184` |
| `AssaySurveyService.embedBatch` | 3 | `AssayPhasesService.embedGlosses`, `AssaySurveyService.remainingOf`, `AssaySurveyService.advance` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/assay-survey/assay-survey.service.ts:52` |
| `AssaySurveyService.judgeBatch` | 3 | `AssayPhasesService.judgeReadings`, `AssaySurveyService.remainingOf`, `AssaySurveyService.advance` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/assay-survey/assay-survey.service.ts:70` |
| `AssaySurveyService.placeBatch` | 3 | `AssayPhasesService.placeReadings`, `AssaySurveyService.remainingOf`, `AssaySurveyService.advance` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/assay-survey/assay-survey.service.ts:116` |
| `AssaySurveyService.waveBatch` | 3 | `AssayPhasesService.nextWave`, `AssaySurveyService.waveSize`, `AssaySurveyService.advance` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/assay-survey/assay-survey.service.ts:158` |
| `AssaySurveyService.assaySurvey` | 3 | `AssaySurveyService.rejectSurveyWithoutSpellings`, `GraphRunsService.batchLoop`, `GraphRunsService.run` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/assay-survey/assay-survey.service.ts:182` |
| `DefineCoinagesService.defineGroup` | 3 | `DefineCoinagesService.reply`, `DefineCoinagesService.interpretReply`, `DefineCoinagesService.recordOne` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/define-coinages/define-coinages.service.ts:92` |
| `DefineCoinagesService.describe` | 3 | `DefineCoinagesService.map(…)`, `DefineCoinagesService.map(…)`, `DescribePartsService.groupDescriptions` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/define-coinages/define-coinages.service.ts:124` |
| `DefineCoinagesService.echoesInstructions` | 3 | `DefineCoinagesService.words`, `DefineCoinagesService.some(…)`, `DefineCoinagesService.instructionSentences` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/define-coinages/define-coinages.service.ts:271` |
| `ImportReviewService.applyRow` | 3 | `ReviewRowError.constructor`, `ImportReviewService.applyRejection`, `ImportReviewService.applyApproval` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/import-review/import-review.service.ts:81` |
| `ImportReviewService.importEntry` | 3 | `ImportReviewService.issueOf`, `ImportReviewService.isRow`, `ImportReviewService.applyRow` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/import-review/import-review.service.ts:113` |
| `ImportReviewService.readSurvey` | 3 | `ImportReviewService.find(…)`, `isUuid`, `ReviewFormatError.constructor` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/import-review/import-review.service.ts:302` |
| `ImportReviewService.renderSummary` | 3 | `ImportReviewService.tallyLine`, `ImportReviewService.map(…)`, `ImportReviewService.map(…)` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/import-review/import-review.service.ts:451` |
| `ExportCoinagesService.renderCoinage` | 3 | `ExportCoinagesService.oneLine`, `ExportCoinagesService.renderFlags`, `ExportCoinagesService.map(…)` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/import-review/modules/export-coinages/export-coinages.service.ts:124` |
| `RenderDictionaryService.groupHeadwords` | 3 | `RenderDictionaryService.senseKey`, `RenderDictionaryService.map(…)`, `RenderDictionaryService.toSorted(…)` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/render-dictionary/render-dictionary.service.ts:144` |
| `RenderDictionaryService.renderDictionary` | 3 | `RenderDictionaryService.map(…)`, `RenderDictionaryService.groupHeadwords`, `RenderDictionaryService.dictionaryText` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/render-dictionary/render-dictionary.service.ts:174` |
| `RenderSummariesService.fileOf` | 3 | `RenderSummariesService.surveySlug`, `RenderSummariesService.canonicalJson`, `RenderSummariesService.renderSurvey` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/render-summaries/render-summaries.service.ts:63` |
| `RenderSummariesService.map(…)` | 3 | `RenderSummariesService.indexParameters`, `RenderSummariesService.plural`, `RenderSummariesService.surveyState` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/render-summaries/render-summaries.service.ts:139` |
| `MorphemizeWordService.splitSequence` | 3 | `MorphemizeWordService.plainSequence`, `MorphemizeWordService.map(…)`, `MorphemizeWordService.map(…)` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/semant/modules/morphemize-word/morphemize-word.service.ts:393` |
| `SelectReadingsService.readingLines` | 3 | `SelectReadingsService.map(…)`, `SelectReadingsService.flatMap(…)`, `SelectReadingsService.inferenceLines` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/semant/modules/select-readings/select-readings.service.ts:140` |
| `SemantService.semant` | 3 | `SemantInputError.constructor`, `SemantService.answer`, `GraphRunsService.recordOnce` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/semant/semant.service.ts:196` |
| `TranscriptionsService.toSyllable` | 3 | `TranscriptionsService.findIndex(…)`, `TranscriptionsService.findLastIndex(…)`, `TranscriptionsService.every(…)` | `projects/sempientor/sempientor-core/src/modules/survey-phonotactic/modules/learn-phonotactics/modules/transcriptions/transcriptions.service.ts:58` |
| `ScreenCandidatesService.describePart` | 3 | `ScreenCandidatesService.find(…)`, `ScreenCandidatesService.find(…)`, `ScreenCandidatesService.find(…)` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/syntax/modules/compose-candidates-from-matches/modules/screen-candidates/screen-candidates.service.ts:62` |
| `ScreenCandidatesService.selectNeighbors` | 3 | `ScreenCandidatesService.map(…)`, `ScreenCandidatesService.map(…)`, `ScreenCandidatesService.withoutRootsAndAffixes` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/syntax/modules/compose-candidates-from-matches/modules/screen-candidates/screen-candidates.service.ts:276` |
| `ComposeCandidatesFromMatchesService.rankedFor` | 3 | `ScreenCandidatesService.composeDerivations`, `ScreenCandidatesService.rankCandidates`, `ComposeCandidatesFromMatchesService.definitionsOf` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/syntax/modules/compose-candidates-from-matches/compose-candidates-from-matches.service.ts:213` |
| `ComposeCandidatesFromMatchesService.map(…)` | 3 | `ComposeCandidatesFromMatchesService.map(…)`, `ComposeCandidatesFromMatchesService.filter(…)`, `ComposeCandidatesFromMatchesService.find(…)` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/syntax/modules/compose-candidates-from-matches/compose-candidates-from-matches.service.ts:307` |
| `RankCandidatesService.judge` | 3 | `RankCandidatesService.map(…)`, `RankCandidatesService.asked`, `RankCandidatesService.askJudge` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/syntax/modules/rank-candidates/rank-candidates.service.ts:131` |
| `RankCandidatesService.rankComposed` | 3 | `RankCandidatesService.map(…)`, `RankCandidatesService.map(…)`, `RankCandidatesService.toSorted(…)` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/syntax/modules/rank-candidates/rank-candidates.service.ts:386` |
| `MatchMorphemesService.embedDescription` | 3 | `ModelService.embed`, `DeterministicModelService.embed`, `EmbeddingWidthError.constructor` | `projects/sempientor/sempientor-core/src/modules/similar-senses/modules/match-morphemes/match-morphemes.service.ts:60` |
| `MatchMorphemesService.matchRoots` | 3 | `SimilarSensesService.findSimilar`, `MatchMorphemesService.map(…)`, `MatchMorphemesService.map(…)` | `projects/sempientor/sempientor-core/src/modules/similar-senses/modules/match-morphemes/match-morphemes.service.ts:103` |
| `SelectShownService.rankByReading` | 3 | `SelectShownService.map(…)`, `SelectShownService.toSorted(…)`, `SelectShownService.map(…)` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/syntax/modules/select-shown/select-shown.service.ts:256` |
| `SelectShownService.map(…)` | 3 | `SelectShownService.toSorted(…)`, `SelectShownService.filter(…)`, `SelectShownService.unreadReading` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/syntax/modules/select-shown/select-shown.service.ts:285` |
| `SelectShownService.map(…)` | 3 | `SelectShownService.find(…)`, `SelectShownService.find(…)`, `SelectShownService.map(…)` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/syntax/modules/select-shown/select-shown.service.ts:337` |
| `SyntaxService.meaningLost` | 3 | `SyntaxConfigurationError.constructor`, `SelectShownService.hasQuotaCause`, `SelectShownService.failureNote` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/syntax/syntax.service.ts:238` |
| `ReadDecompositionsService.readDecompositions` | 3 | `ReadDecompositionsService.resolveTemplate`, `ReadDecompositionsService.piecesOf`, `ReadDecompositionsService.filter(…)` | `projects/sempientor/sempientor-core/src/modules/core/modules/morphemize/modules/read-decompositions/read-decompositions.service.ts:204` |
| `PronunciationBackfillService.syllabify` | 3 | `PronunciationBackfillService.flatMap(…)`, `PronunciationBackfillService.map(…)`, `PronunciationBackfillService.map(…)` | `projects/sempientor/sempientor-core/src/modules/core/modules/pronunciation-backfill/pronunciation-backfill.service.ts:205` |
| `PronunciationBackfillService.map(…)` | 3 | `PronunciationBackfillService.codaLength`, `PronunciationBackfillService.map(…)`, `PronunciationBackfillService.map(…)` | `projects/sempientor/sempientor-core/src/modules/core/modules/pronunciation-backfill/pronunciation-backfill.service.ts:219` |
| `DiscoverAffixesService.storeSplits` | 3 | `DiscoverAffixesService.findSplitsByLetter`, `DiscoverAffixesService.writeSplits`, `DiscoverAffixesService.cleanUp` | `projects/sempientor/sempientor-core/src/modules/discover-affixes/discover-affixes.service.ts:237` |
| `CentroidsService.startMerge` | 3 | `CentroidsService.map(…)`, `CentroidsService.setSimilarity`, `CentroidsService.nearestAbove` | `projects/sempientor/sempientor-core/src/modules/induce-definitions/modules/cluster-affix-senses/modules/plan-clusters/modules/centroids/centroids.service.ts:163` |
| `CentroidsService.centroidsOf` | 3 | `CentroidsService.add`, `CentroidsService.map(…)`, `CentroidsService.toSorted(…)` | `projects/sempientor/sempientor-core/src/modules/induce-definitions/modules/cluster-affix-senses/modules/plan-clusters/modules/centroids/centroids.service.ts:205` |
| `PlanClustersService.assignStable` | 3 | `PlanClustersService.chooseClusters`, `PlanClustersService.map(…)`, `PlanClustersService.filter(…)` | `projects/sempientor/sempientor-core/src/modules/induce-definitions/modules/cluster-affix-senses/modules/plan-clusters/plan-clusters.service.ts:42` |
| `PlanClustersService.inducedCluster` | 3 | `PlanClustersService.toSorted(…)`, `PlanClustersService.flatMap(…)`, `PlanClustersService.map(…)` | `projects/sempientor/sempientor-core/src/modules/induce-definitions/modules/cluster-affix-senses/modules/plan-clusters/plan-clusters.service.ts:165` |
| `PlanClustersService.map(…)` | 3 | `CentroidsService.nearestCentroid`, `CentroidsService.centroidOf`, `CentroidsService.add` | `projects/sempientor/sempientor-core/src/modules/induce-definitions/modules/cluster-affix-senses/modules/plan-clusters/plan-clusters.service.ts:196` |
| `PlanClustersService.mergeAndSettle` | 3 | `CentroidsService.mergeClusters`, `PlanClustersService.every(…)`, `PlanClustersService.settle` | `projects/sempientor/sempientor-core/src/modules/induce-definitions/modules/cluster-affix-senses/modules/plan-clusters/plan-clusters.service.ts:218` |
| `PlanClustersService.planClusters` | 3 | `PlanClustersService.map(…)`, `PlanClustersService.filter(…)`, `PlanClustersService.map(…)` | `projects/sempientor/sempientor-core/src/modules/induce-definitions/modules/cluster-affix-senses/modules/plan-clusters/plan-clusters.service.ts:456` |
| `PlanClustersService.selectedPartsOfSpeech` | 3 | `PlanClustersService.map(…)`, `PlanClustersService.toSorted(…)`, `PlanClustersService.filter(…)` | `projects/sempientor/sempientor-core/src/modules/induce-definitions/modules/cluster-affix-senses/modules/plan-clusters/plan-clusters.service.ts:481` |
| `DiffAffixSensesService.rankedPairs` | 3 | `DiffAffixSensesService.toSorted(…)`, `DiffAffixSensesService.filter(…)`, `DiffAffixSensesService.flatMap(…)` | `projects/sempientor/sempientor-core/src/modules/induce-definitions/modules/diff-affix-senses/diff-affix-senses.service.ts:84` |
| `DiffAffixSensesService.map(…)` | 3 | `DiffAffixSensesService.diffAffix`, `DiffAffixSensesService.map(…)`, `DiffAffixSensesService.filter(…)` | `projects/sempientor/sempientor-core/src/modules/induce-definitions/modules/diff-affix-senses/diff-affix-senses.service.ts:157` |
| `DiffAffixSensesService.matchSenses` | 3 | `DiffAffixSensesService.rankedPairs`, `DiffAffixSensesService.filter(…)`, `DiffAffixSensesService.filter(…)` | `projects/sempientor/sempientor-core/src/modules/induce-definitions/modules/diff-affix-senses/diff-affix-senses.service.ts:175` |
| `RetrievalQualityService.byDescendingSimilarity` | 3 | `RetrievalQualityService.map(…)`, `RetrievalQualityService.toSorted(…)`, `RetrievalQualityService.map(…)` | `projects/sempientor/sempientor-core/src/modules/model/modules/retrieval-quality/retrieval-quality.service.ts:56` |
| `RetrievalQualityService.flatMap(…)` | 3 | `RetrievalQualityService.map(…)`, `RetrievalQualityService.map(…)`, `RetrievalQualityService.filter(…)` | `projects/sempientor/sempientor-core/src/modules/model/modules/retrieval-quality/retrieval-quality.service.ts:144` |
| `SurveySemanticService.countTouching` | 3 | `SurveySemanticService.offsetsOf`, `SurveySemanticService.map(…)`, `SurveySemanticService.every(…)` | `projects/sempientor/sempientor-core/src/modules/similar-senses/modules/survey-semantic/survey-semantic.service.ts:86` |
| `SurveySemanticService.rankedCell` | 3 | `SurveySemanticService.boundsOf`, `SurveySemanticService.nearestPoints`, `SurveySemanticService.cellLabel` | `projects/sempientor/sempientor-core/src/modules/similar-senses/modules/survey-semantic/survey-semantic.service.ts:245` |
| `SurveySemanticService.surveySemantic` | 3 | `ReduceDomainService.reduceDomain`, `SurveySemanticService.rankEmptyCells`, `SurveySemanticService.transaction(…)` | `projects/sempientor/sempientor-core/src/modules/similar-senses/modules/survey-semantic/survey-semantic.service.ts:340` |
| `LearnPhonotacticsService.countCorpus` | 3 | `LearnPhonotacticsService.emptyCounts`, `TranscriptionsService.parseTranscription`, `LearnPhonotacticsService.tally` | `projects/sempientor/sempientor-core/src/modules/survey-phonotactic/modules/learn-phonotactics/learn-phonotactics.service.ts:51` |
| `ComposeReadingsService.deriveCandidates` | 2 | `ComposeReadingsService.stackCandidates`, `ComposeReadingsService.map(…)` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/compose-readings/compose-readings.service.ts:133` |
| `ComposeCoinagesService.flatMap(…)` | 2 | `ComposeCoinagesService.map(…)`, `ComposeReadingsService.readingParts` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/compose-coinages.service.ts:152` |
| `SimilarSensesService.queryVector` | 2 | `VectorsService.vectorLiteral`, `SenseNotEmbeddedError.constructor` | `projects/sempientor/sempientor-core/src/modules/similar-senses/similar-senses.service.ts:47` |
| `SimilarSensesService.findSimilar` | 2 | `SimilarSensesService.textToPoint`, `SimilarSensesService.transaction(…)` | `projects/sempientor/sempientor-core/src/modules/similar-senses/similar-senses.service.ts:97` |
| `DefineCoinagesService.defineBatch` | 2 | `DefineCoinagesService.describe`, `DefineCoinagesService.defineGroup` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/define-coinages/define-coinages.service.ts:66` |
| `DefineCoinagesService.instructionSentences` | 2 | `DefineCoinagesService.filter(…)`, `DefineCoinagesService.map(…)` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/define-coinages/define-coinages.service.ts:142` |
| `DefineCoinagesService.checkDefinition` | 2 | `DefineCoinagesService.oneLine`, `DefineCoinagesService.echoesInstructions` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/define-coinages/define-coinages.service.ts:210` |
| `DefineCoinagesService.defineCoinages` | 2 | `GraphRunsService.batchLoop`, `GraphRunsService.run` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/define-coinages/define-coinages.service.ts:228` |
| `ImportReviewService.splitSections` | 2 | `ImportReviewService.flatMap(…)`, `ImportReviewService.map(…)` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/import-review/import-review.service.ts:319` |
| `ExportCoinagesService.renderReview` | 2 | `ExportCoinagesService.exportedLine`, `ExportCoinagesService.map(…)` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/import-review/modules/export-coinages/export-coinages.service.ts:142` |
| `RenderDictionaryService.renderPart` | 2 | `RenderDictionaryService.map(…)`, `EscapeMarkdownService.escapeMarkdown` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/render-dictionary/render-dictionary.service.ts:57` |
| `RenderDictionaryService.map(…)` | 2 | `EscapeMarkdownService.escapeMarkdown`, `RenderDictionaryService.trimTrailing` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/render-dictionary/render-dictionary.service.ts:61` |
| `RenderDictionaryService.renderSense` | 2 | `EscapeMarkdownService.escapeMarkdown`, `RenderDictionaryService.derivation` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/render-dictionary/render-dictionary.service.ts:74` |
| `RenderDictionaryService.map(…)` | 2 | `RenderDictionaryService.map(…)`, `RenderDictionaryService.toSorted(…)` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/render-dictionary/render-dictionary.service.ts:165` |
| `RenderDictionaryService.renderHeadword` | 2 | `EscapeMarkdownService.escapeMarkdown`, `RenderDictionaryService.flatMap(…)` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/render-dictionary/render-dictionary.service.ts:190` |
| `RenderSummariesService.renderFlags` | 2 | `RenderSummariesService.plural`, `RenderSummariesService.of` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/render-summaries/render-summaries.service.ts:116` |
| `RenderSummariesService.renderParameters` | 2 | `RenderSummariesService.toSorted(…)`, `RenderSummariesService.map(…)` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/render-summaries/render-summaries.service.ts:159` |
| `RenderSummariesService.map(…)` | 2 | `EscapeMarkdownService.escapeMarkdown`, `RenderSummariesService.parameterText` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/render-summaries/render-summaries.service.ts:167` |
| `MorphemizeWordService.peelPrefixes` | 2 | `MorphemizeWordService.flatMap(…)`, `MorphemizeWordService.filter(…)` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/semant/modules/morphemize-word/morphemize-word.service.ts:127` |
| `MorphemizeWordService.flatMap(…)` | 2 | `MorphemizeWordService.map(…)`, `MorphemizeWordService.peelPrefixes` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/semant/modules/morphemize-word/morphemize-word.service.ts:139` |
| `MorphemizeWordService.peelSuffixes` | 2 | `MorphemizeWordService.flatMap(…)`, `MorphemizeWordService.filter(…)` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/semant/modules/morphemize-word/morphemize-word.service.ts:151` |
| `MorphemizeWordService.flatMap(…)` | 2 | `MorphemizeWordService.flatMap(…)`, `MorphemizeWordService.restoredBases` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/semant/modules/morphemize-word/morphemize-word.service.ts:163` |
| `MorphemizeWordService.flatMap(…)` | 2 | `MorphemizeWordService.map(…)`, `MorphemizeWordService.peelSuffixes` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/semant/modules/morphemize-word/morphemize-word.service.ts:164` |
| `MorphemizeWordService.preferDecomposed` | 2 | `MorphemizeWordService.some(…)`, `MorphemizeWordService.filter(…)` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/semant/modules/morphemize-word/morphemize-word.service.ts:366` |
| `MorphemizeWordService.toSorted(…)` | 2 | `ComposeReadingsService.compareForms`, `MorphemizeWordService.sequenceKey` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/semant/modules/morphemize-word/morphemize-word.service.ts:377` |
| `SelectReadingsService.flatMap(…)` | 2 | `EscapeMarkdownService.escapeMarkdown`, `SelectReadingsService.map(…)` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/semant/modules/select-readings/select-readings.service.ts:49` |
| `SelectReadingsService.inferenceLines` | 2 | `EscapeMarkdownService.escapeMarkdown`, `SelectReadingsService.map(…)` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/semant/modules/select-readings/select-readings.service.ts:62` |
| `SelectReadingsService.morphemeLines` | 2 | `EscapeMarkdownService.escapeMarkdown`, `SelectReadingsService.map(…)` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/semant/modules/select-readings/select-readings.service.ts:105` |
| `SelectReadingsService.orderedResult` | 2 | `SelectReadingsService.inOrder`, `SelectReadingsService.map(…)` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/semant/modules/select-readings/select-readings.service.ts:118` |
| `SelectReadingsService.groupDictionary` | 2 | `SelectReadingsService.find(…)`, `SelectReadingsService.map(…)` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/semant/modules/select-readings/select-readings.service.ts:223` |
| `SelectReadingsService.renderSemant` | 2 | `SelectReadingsService.orderedResult`, `SelectReadingsService.renderMarkdown` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/semant/modules/select-readings/select-readings.service.ts:260` |
| `SynthesizeDefinitionsService.describeMorpheme` | 2 | `SynthesizeDefinitionsService.map(…)`, `ModelRepliesService.plain` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/semant/modules/synthesize-definitions/synthesize-definitions.service.ts:89` |
| `SynthesizeDefinitionsService.describeSense` | 2 | `ModelRepliesService.plain`, `ModelRepliesService.clip` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/semant/modules/synthesize-definitions/synthesize-definitions.service.ts:103` |
| `SynthesizeDefinitionsService.interpretReply` | 2 | `SynthesizeDefinitionsService.placeEntries(…)`, `ModelRepliesService.placeEntries` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/semant/modules/synthesize-definitions/synthesize-definitions.service.ts:114` |
| `SynthesizeDefinitionsService.problem` | 2 | `SynthesizeDefinitionsService.some(…)`, `SynthesizeDefinitionsService.some(…)` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/semant/modules/synthesize-definitions/synthesize-definitions.service.ts:135` |
| `SynthesizeDefinitionsService.synthesisPrompt` | 2 | `ModelRepliesService.plain`, `SynthesizeDefinitionsService.map(…)` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/semant/modules/synthesize-definitions/synthesize-definitions.service.ts:171` |
| `TranscriptionsService.parseTranscription` | 2 | `TranscriptionsService.toSyllable`, `TranscriptionsService.splitSegments` | `projects/sempientor/sempientor-core/src/modules/survey-phonotactic/modules/learn-phonotactics/modules/transcriptions/transcriptions.service.ts:86` |
| `ScreenCandidatesService.basesFor` | 2 | `ScreenCandidatesService.toSorted(…)`, `ScreenCandidatesService.filter(…)` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/syntax/modules/compose-candidates-from-matches/modules/screen-candidates/screen-candidates.service.ts:45` |
| `ScreenCandidatesService.filter(…)` | 2 | `ScreenCandidatesService.some(…)`, `ScreenCandidatesService.every(…)` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/syntax/modules/compose-candidates-from-matches/modules/screen-candidates/screen-candidates.service.ts:51` |
| `ScreenCandidatesService.rankCandidates` | 2 | `ScreenCandidatesService.toSorted(…)`, `ScreenCandidatesService.map(…)` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/syntax/modules/compose-candidates-from-matches/modules/screen-candidates/screen-candidates.service.ts:242` |
| `ComposeCandidatesFromMatchesService.definitionsOf` | 2 | `ComposeCandidatesFromMatchesService.map(…)`, `ComposeCandidatesFromMatchesService.map(…)` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/syntax/modules/compose-candidates-from-matches/compose-candidates-from-matches.service.ts:77` |
| `ComposeCandidatesFromMatchesService.map(…)` | 2 | `DescribePartsService.describeParts`, `ScreenCandidatesService.partRows` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/syntax/modules/compose-candidates-from-matches/compose-candidates-from-matches.service.ts:91` |
| `ComposeCandidatesFromMatchesService.scoreCandidate` | 2 | `ScreenCandidatesService.transcribe`, `ScoreWordlikenessService.scoreSyllables` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/syntax/modules/compose-candidates-from-matches/compose-candidates-from-matches.service.ts:241` |
| `ComposeCandidatesFromMatchesService.screenCheap` | 2 | `ComposeCandidatesFromMatchesService.screenForm`, `ComposeCandidatesFromMatchesService.screenSound` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/syntax/modules/compose-candidates-from-matches/compose-candidates-from-matches.service.ts:279` |
| `ComposeCandidatesFromMatchesService.screenForm` | 2 | `ComposeCandidatesFromMatchesService.map(…)`, `ComposeCandidatesFromMatchesService.map(…)` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/syntax/modules/compose-candidates-from-matches/compose-candidates-from-matches.service.ts:293` |
| `RankCandidatesService.asked` | 2 | `RankCandidatesService.filter(…)`, `RankCandidatesService.map(…)` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/syntax/modules/rank-candidates/rank-candidates.service.ts:69` |
| `RankCandidatesService.configured` | 2 | `RankCandidatesService.readModelName(…)`, `ModelRepliesService.readModelName` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/syntax/modules/rank-candidates/rank-candidates.service.ts:108` |
| `RankCandidatesService.describePart` | 2 | `ModelRepliesService.clip`, `ModelRepliesService.plain` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/syntax/modules/rank-candidates/rank-candidates.service.ts:116` |
| `RankCandidatesService.reply` | 2 | `RankCandidatesService.structuredReply(…)`, `ModelRepliesService.structuredReply` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/syntax/modules/rank-candidates/rank-candidates.service.ts:183` |
| `RankCandidatesService.checkCommentary` | 2 | `ModelRepliesService.oneLine`, `RankCandidatesService.problem` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/syntax/modules/rank-candidates/rank-candidates.service.ts:220` |
| `RankCandidatesService.commentaryPrompt` | 2 | `ModelRepliesService.plain`, `RankCandidatesService.map(…)` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/syntax/modules/rank-candidates/rank-candidates.service.ts:288` |
| `RankCandidatesService.map(…)` | 2 | `ModelRepliesService.plain`, `RankCandidatesService.map(…)` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/syntax/modules/rank-candidates/rank-candidates.service.ts:296` |
| `RankCandidatesService.interpretCommentary` | 2 | `RankCandidatesService.placeEntries(…)`, `ModelRepliesService.placeEntries` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/syntax/modules/rank-candidates/rank-candidates.service.ts:305` |
| `RankCandidatesService.judgedInput` | 2 | `RankCandidatesService.map(…)`, `RankCandidatesService.angleFree` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/syntax/modules/rank-candidates/rank-candidates.service.ts:347` |
| `RenderSyntaxService.orderedResult` | 2 | `RenderSyntaxService.inOrder`, `RenderSyntaxService.map(…)` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/syntax/modules/select-shown/modules/render-syntax/render-syntax.service.ts:104` |
| `RenderSyntaxService.map(…)` | 2 | `RenderSyntaxService.inOrder`, `RenderSyntaxService.map(…)` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/syntax/modules/select-shown/modules/render-syntax/render-syntax.service.ts:108` |
| `RenderSyntaxService.partPhrase` | 2 | `EscapeMarkdownService.escapeMarkdown`, `RenderSyntaxService.number` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/syntax/modules/select-shown/modules/render-syntax/render-syntax.service.ts:127` |
| `RenderSyntaxService.renderSyntax` | 2 | `RenderSyntaxService.orderedResult`, `RenderSyntaxService.renderMarkdown` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/syntax/modules/select-shown/modules/render-syntax/render-syntax.service.ts:180` |
| `SelectShownService.failureNote` | 2 | `SelectShownService.hasQuotaCause`, `SelectShownService.messageOf` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/syntax/modules/select-shown/select-shown.service.ts:173` |
| `SelectShownService.rankAndSelect` | 2 | `SelectShownService.selectShown`, `SelectShownService.rankByReading` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/syntax/modules/select-shown/select-shown.service.ts:243` |
| `SelectShownService.filter(…)` | 2 | `SelectShownService.isBlocked`, `SelectShownService.isHidden` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/syntax/modules/select-shown/select-shown.service.ts:317` |
| `SelectShownService.verdictNotes` | 2 | `SelectShownService.some(…)`, `SelectShownService.some(…)` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/syntax/modules/select-shown/select-shown.service.ts:381` |
| `SyntaxService.detailsOf` | 2 | `SyntaxService.some(…)`, `SelectShownService.verdictNotes` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/syntax/syntax.service.ts:186` |
| `IngestionService.mapEntry` | 2 | `IngestionService.mapPronunciations`, `IngestionService.mapSenses` | `projects/sempientor/sempientor-core/src/modules/core/modules/ingestion/ingestion.service.ts:100` |
| `IngestionService.writeWord` | 2 | `IngestionService.writeSenses`, `IngestionService.writePronunciations` | `projects/sempientor/sempientor-core/src/modules/core/modules/ingestion/ingestion.service.ts:226` |
| `IngestionService.ingestFile` | 2 | `GraphRunsService.runFile`, `IngestionService.reduce(…)` | `projects/sempientor/sempientor-core/src/modules/core/modules/ingestion/ingestion.service.ts:254` |
| `IngestionService.parseLexiconLine` | 2 | `IngestionService.readEntry`, `IngestionService.mapEntry` | `projects/sempientor/sempientor-core/src/modules/core/modules/ingestion/ingestion.service.ts:275` |
| `ReadDecompositionsService.piecesOf` | 2 | `ReadDecompositionsService.map(…)`, `ReadDecompositionsService.some(…)` | `projects/sempientor/sempientor-core/src/modules/core/modules/morphemize/modules/read-decompositions/read-decompositions.service.ts:74` |
| `ReadDecompositionsService.map(…)` | 2 | `ReadDecompositionsService.cleanForm`, `ReadDecompositionsService.kindOf` | `projects/sempientor/sempientor-core/src/modules/core/modules/morphemize/modules/read-decompositions/read-decompositions.service.ts:75` |
| `ReadDecompositionsService.resolveTemplate` | 2 | `ReadDecompositionsService.shapeOf`, `ReadDecompositionsService.positionalFrom` | `projects/sempientor/sempientor-core/src/modules/core/modules/morphemize/modules/read-decompositions/read-decompositions.service.ts:116` |
| `ReadDecompositionsService.affix` | 2 | `ReadDecompositionsService.affixKind`, `ReadDecompositionsService.unqualified` | `projects/sempientor/sempientor-core/src/modules/core/modules/morphemize/modules/read-decompositions/read-decompositions.service.ts:149` |
| `ReadDecompositionsService.compound` | 2 | `ReadDecompositionsService.affixKind`, `ReadDecompositionsService.unqualified` | `projects/sempientor/sempientor-core/src/modules/core/modules/morphemize/modules/read-decompositions/read-decompositions.service.ts:152` |
| `ReadDecompositionsService.parseMorphemizeLine` | 2 | `ReadDecompositionsService.readEntry`, `ReadDecompositionsService.readDecompositions` | `projects/sempientor/sempientor-core/src/modules/core/modules/morphemize/modules/read-decompositions/read-decompositions.service.ts:173` |
| `MorphemizeService.writeReading` | 2 | `MorphemizeService.writeSplit`, `MorphemizeService.writePieces` | `projects/sempientor/sempientor-core/src/modules/core/modules/morphemize/morphemize.service.ts:211` |
| `MorphemizeService.morphemizeFile` | 2 | `GraphRunsService.runFile`, `MorphemizeService.reduce(…)` | `projects/sempientor/sempientor-core/src/modules/core/modules/morphemize/morphemize.service.ts:284` |
| `PronunciationBackfillService.arpabetToIpa` | 2 | `PronunciationBackfillService.syllabify`, `PronunciationBackfillService.map(…)` | `projects/sempientor/sempientor-core/src/modules/core/modules/pronunciation-backfill/pronunciation-backfill.service.ts:291` |
| `PronunciationBackfillService.backfillFile` | 2 | `GraphRunsService.runFile`, `PronunciationBackfillService.reduce(…)` | `projects/sempientor/sempientor-core/src/modules/core/modules/pronunciation-backfill/pronunciation-backfill.service.ts:310` |
| `LoadFrequenciesService.loadFrequenciesFile` | 2 | `GraphRunsService.runFile`, `LoadFrequenciesService.reduce(…)` | `projects/sempientor/sempientor-core/src/modules/core/modules/ingestion/modules/load-frequencies/load-frequencies.service.ts:93` |
| `DiscoverAffixesService.cleanUp` | 2 | `DiscoverAffixesService.inTransaction(…)`, `DiscoverAffixesService.inTransaction` | `projects/sempientor/sempientor-core/src/modules/discover-affixes/discover-affixes.service.ts:110` |
| `DiscoverAffixesService.writeSplits` | 2 | `DiscoverAffixesService.inTransaction(…)`, `DiscoverAffixesService.inTransaction` | `projects/sempientor/sempientor-core/src/modules/discover-affixes/discover-affixes.service.ts:265` |
| `DiscoverAffixesService.discoverAffixes` | 2 | `DiscoverAffixesService.countAffixes`, `DiscoverAffixesService.storeSplits` | `projects/sempientor/sempientor-core/src/modules/discover-affixes/discover-affixes.service.ts:304` |
| `EmbedSensesService.write` | 2 | `EmbedSensesService.map(…)`, `EmbedSensesService.map(…)` | `projects/sempientor/sempientor-core/src/modules/embed-senses/embed-senses.service.ts:104` |
| `CentroidsService.refreshNearest` | 2 | `CentroidsService.nearestAbove`, `CentroidsService.pairSimilarity` | `projects/sempientor/sempientor-core/src/modules/induce-definitions/modules/cluster-affix-senses/modules/plan-clusters/modules/centroids/centroids.service.ts:120` |
| `PlanClustersService.map(…)` | 2 | `PlanClustersService.map(…)`, `PlanClustersService.filter(…)` | `projects/sempientor/sempientor-core/src/modules/induce-definitions/modules/cluster-affix-senses/modules/plan-clusters/plan-clusters.service.ts:56` |
| `PlanClustersService.chooseClusters` | 2 | `PlanClustersService.flatMap(…)`, `PlanClustersService.map(…)` | `projects/sempientor/sempientor-core/src/modules/induce-definitions/modules/cluster-affix-senses/modules/plan-clusters/plan-clusters.service.ts:115` |
| `PlanClustersService.map(…)` | 2 | `PlanClustersService.bestCluster`, `PlanClustersService.filter(…)` | `projects/sempientor/sempientor-core/src/modules/induce-definitions/modules/cluster-affix-senses/modules/plan-clusters/plan-clusters.service.ts:126` |
| `PlanClustersService.compareClusters` | 2 | `PlanClustersService.wordCount`, `PlanClustersService.smallestId` | `projects/sempientor/sempientor-core/src/modules/induce-definitions/modules/cluster-affix-senses/modules/plan-clusters/plan-clusters.service.ts:137` |
| `PlanClustersService.nearestClusters` | 2 | `PlanClustersService.map(…)`, `PlanClustersService.map(…)` | `projects/sempientor/sempientor-core/src/modules/induce-definitions/modules/cluster-affix-senses/modules/plan-clusters/plan-clusters.service.ts:233` |
| `PlanClustersService.map(…)` | 2 | `CentroidsService.centroidOf`, `PlanClustersService.reduce(…)` | `projects/sempientor/sempientor-core/src/modules/induce-definitions/modules/cluster-affix-senses/modules/plan-clusters/plan-clusters.service.ts:238` |
| `PlanClustersService.reduce(…)` | 2 | `CentroidsService.add`, `PlanClustersService.unitVector` | `projects/sempientor/sempientor-core/src/modules/induce-definitions/modules/cluster-affix-senses/modules/plan-clusters/plan-clusters.service.ts:242` |
| `PlanClustersService.flatMap(…)` | 2 | `PlanClustersService.map(…)`, `PlanClustersService.filter(…)` | `projects/sempientor/sempientor-core/src/modules/induce-definitions/modules/cluster-affix-senses/modules/plan-clusters/plan-clusters.service.ts:258` |
| `PlanClustersService.map(…)` | 2 | `CentroidsService.dot`, `PlanClustersService.unitVector` | `projects/sempientor/sempientor-core/src/modules/induce-definitions/modules/cluster-affix-senses/modules/plan-clusters/plan-clusters.service.ts:263` |
| `PlanClustersService.reassign` | 2 | `CentroidsService.centroidsOf`, `PlanClustersService.map(…)` | `projects/sempientor/sempientor-core/src/modules/induce-definitions/modules/cluster-affix-senses/modules/plan-clusters/plan-clusters.service.ts:293` |
| `PlanClustersService.settle` | 2 | `PlanClustersService.reassign`, `PlanClustersService.some(…)` | `projects/sempientor/sempientor-core/src/modules/induce-definitions/modules/cluster-affix-senses/modules/plan-clusters/plan-clusters.service.ts:304` |
| `PlanClustersService.smallestId` | 2 | `PlanClustersService.reduce(…)`, `PlanClustersService.map(…)` | `projects/sempientor/sempientor-core/src/modules/induce-definitions/modules/cluster-affix-senses/modules/plan-clusters/plan-clusters.service.ts:317` |
| `PlanClustersService.map(…)` | 2 | `CentroidsService.centroidOf`, `PlanClustersService.reduce(…)` | `projects/sempientor/sempientor-core/src/modules/induce-definitions/modules/cluster-affix-senses/modules/plan-clusters/plan-clusters.service.ts:395` |
| `PlanClustersService.reduce(…)` | 2 | `CentroidsService.add`, `PlanClustersService.unitVector` | `projects/sempientor/sempientor-core/src/modules/induce-definitions/modules/cluster-affix-senses/modules/plan-clusters/plan-clusters.service.ts:399` |
| `PlanClustersService.partsOfSpeechOf` | 2 | `PlanClustersService.selectedPartsOfSpeech`, `PlanClustersService.flatMap(…)` | `projects/sempientor/sempientor-core/src/modules/induce-definitions/modules/cluster-affix-senses/modules/plan-clusters/plan-clusters.service.ts:440` |
| `PlanClustersService.unitVector` | 2 | `CentroidsService.dot`, `PlanClustersService.map(…)` | `projects/sempientor/sempientor-core/src/modules/induce-definitions/modules/cluster-affix-senses/modules/plan-clusters/plan-clusters.service.ts:501` |
| `ClusterAffixSensesService.movePositions` | 2 | `ClusterAffixSensesService.map(…)`, `ClusterAffixSensesService.map(…)` | `projects/sempientor/sempientor-core/src/modules/induce-definitions/modules/cluster-affix-senses/cluster-affix-senses.service.ts:85` |
| `ClusterAffixSensesService.refreshWordSenses` | 2 | `ClusterAffixSensesService.map(…)`, `ClusterAffixSensesService.map(…)` | `projects/sempientor/sempientor-core/src/modules/induce-definitions/modules/cluster-affix-senses/cluster-affix-senses.service.ts:138` |
| `ClusterAffixSensesService.writeNew` | 2 | `ClusterAffixSensesService.writeNewSenses`, `ClusterAffixSensesService.writeNewMembers` | `projects/sempientor/sempientor-core/src/modules/induce-definitions/modules/cluster-affix-senses/cluster-affix-senses.service.ts:271` |
| `InduceDefinitionsService.definitionPrompt` | 2 | `InduceDefinitionsService.affixLabel`, `InduceDefinitionsService.map(…)` | `projects/sempientor/sempientor-core/src/modules/induce-definitions/induce-definitions.service.ts:293` |
| `DiffAffixSensesService.diffAffix` | 2 | `DiffAffixSensesService.flatMap(…)`, `DiffAffixSensesService.matchSenses` | `projects/sempientor/sempientor-core/src/modules/induce-definitions/modules/diff-affix-senses/diff-affix-senses.service.ts:53` |
| `DiffAffixSensesService.agreement` | 2 | `DiffAffixSensesService.contentWords`, `DiffAffixSensesService.filter(…)` | `projects/sempientor/sempientor-core/src/modules/induce-definitions/modules/diff-affix-senses/diff-affix-senses.service.ts:115` |
| `DiffAffixSensesService.diffAffixSenses` | 2 | `DiffAffixSensesService.map(…)`, `DiffAffixSensesService.filter(…)` | `projects/sempientor/sempientor-core/src/modules/induce-definitions/modules/diff-affix-senses/diff-affix-senses.service.ts:128` |
| `DeterministicModelService.embed` | 2 | `DeterministicModelService.result(…)`, `DeterministicModelService.result` | `projects/sempientor/sempientor-core/src/modules/model/modules/deterministic-model/deterministic-model.service.ts:92` |
| `DeterministicModelService.generate` | 2 | `DeterministicModelService.result(…)`, `DeterministicModelService.result` | `projects/sempientor/sempientor-core/src/modules/model/modules/deterministic-model/deterministic-model.service.ts:108` |
| `DeterministicModelService.result(…)` | 2 | `DeterministicModelService.captured`, `CapturedResponseNotTextError.constructor` | `projects/sempientor/sempientor-core/src/modules/model/modules/deterministic-model/deterministic-model.service.ts:112` |
| `DeterministicModelService.generateStructured` | 2 | `DeterministicModelService.result(…)`, `DeterministicModelService.result` | `projects/sempientor/sempientor-core/src/modules/model/modules/deterministic-model/deterministic-model.service.ts:124` |
| `DeterministicModelService.hashVector` | 2 | `DeterministicModelService.digestNumbers`, `DeterministicModelService.map(…)` | `projects/sempientor/sempientor-core/src/modules/model/modules/deterministic-model/deterministic-model.service.ts:133` |
| `RetrievalQualityService.embedAll` | 2 | `ModelService.embed`, `DeterministicModelService.embed` | `projects/sempientor/sempientor-core/src/modules/model/modules/retrieval-quality/retrieval-quality.service.ts:81` |
| `RetrievalQualityService.queriesOf` | 2 | `RetrievalQualityService.map(…)`, `RetrievalQualityService.flatMap(…)` | `projects/sempientor/sempientor-core/src/modules/model/modules/retrieval-quality/retrieval-quality.service.ts:140` |
| `RetrievalQualityService.evaluateLexicon` | 2 | `RetrievalQualityService.evaluate`, `RetrievalQualityService.buildSample` | `projects/sempientor/sempientor-core/src/modules/model/modules/retrieval-quality/retrieval-quality.service.ts:280` |
| `RetrievalQualityService.rankExact` | 2 | `RetrievalQualityService.map(…)`, `RetrievalQualityService.byDescendingSimilarity` | `projects/sempientor/sempientor-core/src/modules/model/modules/retrieval-quality/retrieval-quality.service.ts:309` |
| `ProbeExpressionsService.readTerm` | 2 | `ProbeExpressionError.constructor`, `ProbeExpressionsService.readWeight` | `projects/sempientor/sempientor-core/src/modules/similar-senses/modules/survey-semantic/modules/reduce-domain/modules/probe-points/modules/probe-expressions/probe-expressions.service.ts:40` |
| `ProbeExpressionsService.parseProbeExpression` | 2 | `ProbeExpressionsService.readTerm`, `ProbeExpressionError.constructor` | `projects/sempientor/sempientor-core/src/modules/similar-senses/modules/survey-semantic/modules/reduce-domain/modules/probe-points/modules/probe-expressions/probe-expressions.service.ts:74` |
| `ProbeExpressionsService.parseSenseReference` | 2 | `ProbeExpressionsService.isReferenceShape`, `ProbeExpressionError.constructor` | `projects/sempientor/sempientor-core/src/modules/similar-senses/modules/survey-semantic/modules/reduce-domain/modules/probe-points/modules/probe-expressions/probe-expressions.service.ts:101` |
| `PlaceAxesService.axisFrame` | 2 | `PlaceAxesService.map(…)`, `PlaceAxesService.map(…)` | `projects/sempientor/sempientor-core/src/modules/similar-senses/modules/survey-semantic/modules/reduce-domain/modules/place-axes/place-axes.service.ts:37` |
| `PlaceAxesService.parseAxis` | 2 | `ProbeExpressionError.constructor`, `ProbeExpressionsService.parseProbeExpression` | `projects/sempientor/sempientor-core/src/modules/similar-senses/modules/survey-semantic/modules/reduce-domain/modules/place-axes/place-axes.service.ts:76` |
| `PlaceAxesService.summarize` | 2 | `PlaceAxesService.reduce(…)`, `PlaceAxesService.reduce(…)` | `projects/sempientor/sempientor-core/src/modules/similar-senses/modules/survey-semantic/modules/reduce-domain/modules/place-axes/place-axes.service.ts:102` |
| `ProbePointsService.pointOfOperands` | 2 | `ProbePointsService.pointOf`, `ProbePointsService.resolveOperands` | `projects/sempientor/sempientor-core/src/modules/similar-senses/modules/survey-semantic/modules/reduce-domain/modules/probe-points/probe-points.service.ts:175` |
| `ReduceDomainService.map(…)` | 2 | `PlaceAxesService.summarize`, `ReduceDomainService.flatMap(…)` | `projects/sempientor/sempientor-core/src/modules/similar-senses/modules/survey-semantic/modules/reduce-domain/reduce-domain.service.ts:106` |
| `SurveySemanticService.gridOf` | 2 | `SurveySemanticService.map(…)`, `SurveySemanticService.map(…)` | `projects/sempientor/sempientor-core/src/modules/similar-senses/modules/survey-semantic/survey-semantic.service.ts:136` |
| `SurveySemanticService.offsetsOf` | 2 | `SurveySemanticService.from(…)`, `SurveySemanticService.some(…)` | `projects/sempientor/sempientor-core/src/modules/similar-senses/modules/survey-semantic/survey-semantic.service.ts:229` |
| `SurveySemanticService.cellLabel` | 2 | `SurveySemanticService.cellKey`, `SurveySemanticService.boundsOf` | `projects/sempientor/sempientor-core/src/modules/similar-senses/modules/survey-semantic/survey-semantic.service.ts:298` |
| `SurveySemanticService.transaction(…)` | 2 | `SurveySemanticService.onlyRow`, `SurveySemanticService.insertGaps` | `projects/sempientor/sempientor-core/src/modules/similar-senses/modules/survey-semantic/survey-semantic.service.ts:348` |
| `LearnPhonotacticsService.flatMap(…)` | 2 | `LearnPhonotacticsService.reduce(…)`, `LearnPhonotacticsService.map(…)` | `projects/sempientor/sempientor-core/src/modules/survey-phonotactic/modules/learn-phonotactics/learn-phonotactics.service.ts:146` |
| `LearnPhonotacticsService.tally` | 2 | `TranscriptionsService.syllableEvents`, `LearnPhonotacticsService.increment` | `projects/sempientor/sempientor-core/src/modules/survey-phonotactic/modules/learn-phonotactics/learn-phonotactics.service.ts:240` |
| `SurveyPhonotacticService.buildInventory` | 2 | `SurveyPhonotacticService.sort(…)`, `SurveyPhonotacticService.map(…)` | `projects/sempientor/sempientor-core/src/modules/survey-phonotactic/survey-phonotactic.service.ts:190` |
| `SurveyPhonotacticService.memoize(…)` | 2 | `SurveyPhonotacticService.filter(…)`, `SurveyPhonotacticService.runs` | `projects/sempientor/sempientor-core/src/modules/survey-phonotactic/survey-phonotactic.service.ts:242` |
| `SurveyPhonotacticService.groupOccupants` | 2 | `TranscriptionsService.parseTranscription`, `SurveyPhonotacticService.formOf` | `projects/sempientor/sempientor-core/src/modules/survey-phonotactic/survey-phonotactic.service.ts:282` |
| `SurveyPhonotacticService.surveyPhonotactic` | 2 | `ScoreWordlikenessService.loadModel`, `SurveyPhonotacticService.transaction(…)` | `projects/sempientor/sempientor-core/src/modules/survey-phonotactic/survey-phonotactic.service.ts:361` |
| `ComposeReadingsService.stackParts` | 1 | `ComposeReadingsService.map(…)` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/compose-readings/compose-readings.service.ts:49` |
| `ComposeReadingsService.fits` | 1 | `ComposeReadingsService.some(…)` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/compose-readings/compose-readings.service.ts:106` |
| `ComposeReadingsService.filter(…)` | 1 | `ComposeReadingsService.fits` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/compose-readings/compose-readings.service.ts:111` |
| `ComposeReadingsService.filter(…)` | 1 | `ComposeReadingsService.fits` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/compose-readings/compose-readings.service.ts:112` |
| `ComposeReadingsService.map(…)` | 1 | `ComposeReadingsService.partKey` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/compose-readings/compose-readings.service.ts:123` |
| `ComposeCoinagesService.insertReadings` | 1 | `ComposeCoinagesService.insertBatch` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/compose-coinages.service.ts:172` |
| `ComposeCoinagesService.composeCoinages` | 1 | `ComposeCoinagesService.transaction(…)` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/compose-coinages.service.ts:196` |
| `ModelService.embed` | 1 | `InferenceService.embed` | `projects/sempientor/sempientor-core/src/modules/model/model.service.ts:73` |
| `ModelService.generate` | 1 | `InferenceService.generate` | `projects/sempientor/sempientor-core/src/modules/model/model.service.ts:81` |
| `ModelService.generateStructured` | 1 | `InferenceService.generateStructured` | `projects/sempientor/sempientor-core/src/modules/model/model.service.ts:89` |
| `refine(…)` | 1 | `map(…)` | `projects/sempientor/sempientor-core/src/modules/similar-senses/modules/survey-semantic/modules/reduce-domain/reduce-domain.constants.ts:40` |
| `VectorsService.assertVectorWidth` | 1 | `EmbeddingWidthError.constructor` | `projects/sempientor/sempientor-core/src/modules/embed-senses/modules/vectors/vectors.service.ts:25` |
| `AssayPhasesService.readingText` | 1 | `AssayPhasesService.plain` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/assay-survey/modules/assay-phases/assay-phases.service.ts:71` |
| `AssayPhasesService.reply` | 1 | `AssayPhasesService.readingPrompt` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/assay-survey/modules/assay-phases/assay-phases.service.ts:85` |
| `AssayPhasesService.map(…)` | 1 | `VectorsService.vectorLiteral` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/assay-survey/modules/assay-phases/assay-phases.service.ts:154` |
| `AssayPhasesService.nextWave` | 1 | `AssayPhasesService.map(…)` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/assay-survey/modules/assay-phases/assay-phases.service.ts:204` |
| `AssayPhasesService.readingPrompt` | 1 | `AssayPhasesService.map(…)` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/assay-survey/modules/assay-phases/assay-phases.service.ts:255` |
| `AssayPhasesService.map(…)` | 1 | `AssayPhasesService.readingText` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/assay-survey/modules/assay-phases/assay-phases.service.ts:259` |
| `AssaySurveyService.nextBatch` | 1 | `AssaySurveyService.nextBatch` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/assay-survey/assay-survey.service.ts:197` |
| `AssaySurveyService.waveSize` | 1 | `AssaySurveyService.remainingOf` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/assay-survey/assay-survey.service.ts:235` |
| `DescribePartsService.describeParts` | 1 | `DescribePartsService.map(…)` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/define-coinages/modules/describe-parts/describe-parts.service.ts:29` |
| `DescribePartsService.map(…)` | 1 | `DescribePartsService.filter(…)` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/define-coinages/modules/describe-parts/describe-parts.service.ts:31` |
| `DescribePartsService.groupDescriptions` | 1 | `DescribePartsService.map(…)` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/define-coinages/modules/describe-parts/describe-parts.service.ts:43` |
| `DefineCoinagesService.map(…)` | 1 | `DefineCoinagesService.words` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/define-coinages/define-coinages.service.ts:144` |
| `DefineCoinagesService.filter(…)` | 1 | `DefineCoinagesService.words` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/define-coinages/define-coinages.service.ts:145` |
| `DefineCoinagesService.plain` | 1 | `DefineCoinagesService.oneLine` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/define-coinages/define-coinages.service.ts:154` |
| `DefineCoinagesService.recordOne` | 1 | `DefineCoinagesService.checkDefinition` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/define-coinages/define-coinages.service.ts:159` |
| `DefineCoinagesService.reply` | 1 | `DefineCoinagesService.definitionPrompt` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/define-coinages/define-coinages.service.ts:179` |
| `DefineCoinagesService.words` | 1 | `DefineCoinagesService.filter(…)` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/define-coinages/define-coinages.service.ts:200` |
| `DefineCoinagesService.nextBatch` | 1 | `DefineCoinagesService.defineBatch` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/define-coinages/define-coinages.service.ts:235` |
| `DefineCoinagesService.definitionPrompt` | 1 | `DefineCoinagesService.map(…)` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/define-coinages/define-coinages.service.ts:260` |
| `DefineCoinagesService.map(…)` | 1 | `DefineCoinagesService.plain` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/define-coinages/define-coinages.service.ts:264` |
| `DefineCoinagesService.some(…)` | 1 | `DefineCoinagesService.words` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/define-coinages/define-coinages.service.ts:275` |
| `DefineCoinagesService.interpretReply` | 1 | `DefineCoinagesService.from(…)` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/define-coinages/define-coinages.service.ts:282` |
| `ImportReviewService.applyApproval` | 1 | `ImportReviewService.writeDecision` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/import-review/import-review.service.ts:56` |
| `ImportReviewService.applyRejection` | 1 | `ImportReviewService.writeDecision` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/import-review/import-review.service.ts:70` |
| `ImportReviewService.markCutSections` | 1 | `ImportReviewService.map(…)` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/import-review/import-review.service.ts:164` |
| `ImportReviewService.map(…)` | 1 | `ImportReviewService.isRow` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/import-review/import-review.service.ts:167` |
| `ImportReviewService.readDecision` | 1 | `ImportReviewService.isDecision` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/import-review/import-review.service.ts:185` |
| `ImportReviewService.readIdentity` | 1 | `isUuid` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/import-review/import-review.service.ts:201` |
| `ImportReviewService.map(…)` | 1 | `ImportReviewService.readSection` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/import-review/import-review.service.ts:444` |
| `ExportCoinagesService.renderFlags` | 1 | `ExportCoinagesService.filter(…)` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/import-review/modules/export-coinages/export-coinages.service.ts:68` |
| `ExportCoinagesService.renderPart` | 1 | `ExportCoinagesService.oneLine` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/import-review/modules/export-coinages/export-coinages.service.ts:80` |
| `ExportCoinagesService.map(…)` | 1 | `ExportCoinagesService.renderPart` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/import-review/modules/export-coinages/export-coinages.service.ts:132` |
| `ExportCoinagesService.map(…)` | 1 | `ExportCoinagesService.renderCoinage` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/import-review/modules/export-coinages/export-coinages.service.ts:161` |
| `RenderDictionaryService.derivation` | 1 | `RenderDictionaryService.map(…)` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/render-dictionary/render-dictionary.service.ts:52` |
| `RenderDictionaryService.map(…)` | 1 | `RenderDictionaryService.renderPart` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/render-dictionary/render-dictionary.service.ts:53` |
| `RenderDictionaryService.senseKey` | 1 | `RenderDictionaryService.derivation` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/render-dictionary/render-dictionary.service.ts:90` |
| `RenderDictionaryService.dictionaryText` | 1 | `RenderDictionaryService.flatMap(…)` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/render-dictionary/render-dictionary.service.ts:117` |
| `RenderDictionaryService.flatMap(…)` | 1 | `RenderDictionaryService.renderHeadword` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/render-dictionary/render-dictionary.service.ts:138` |
| `RenderDictionaryService.toSorted(…)` | 1 | `RenderDictionaryService.compareBytes` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/render-dictionary/render-dictionary.service.ts:164` |
| `RenderDictionaryService.toSorted(…)` | 1 | `RenderDictionaryService.compareBytes` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/render-dictionary/render-dictionary.service.ts:168` |
| `RenderDictionaryService.flatMap(…)` | 1 | `RenderDictionaryService.renderSense` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/render-dictionary/render-dictionary.service.ts:194` |
| `RenderSummariesService.toSorted(…)` | 1 | `RenderSummariesService.compare` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/render-summaries/render-summaries.service.ts:77` |
| `RenderSummariesService.map(…)` | 1 | `RenderSummariesService.parameterText` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/render-summaries/render-summaries.service.ts:86` |
| `RenderSummariesService.parameterText` | 1 | `RenderSummariesService.canonicalJson` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/render-summaries/render-summaries.service.ts:104` |
| `RenderSummariesService.renderIndex` | 1 | `RenderSummariesService.map(…)` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/render-summaries/render-summaries.service.ts:131` |
| `RenderSummariesService.toSorted(…)` | 1 | `RenderSummariesService.compare` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/render-summaries/render-summaries.service.ts:160` |
| `RenderSummariesService.map(…)` | 1 | `RenderSummariesService.canonicalJson` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/render-summaries/render-summaries.service.ts:193` |
| `RenderSummariesService.toSorted(…)` | 1 | `RenderSummariesService.compare` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/render-summaries/render-summaries.service.ts:198` |
| `RenderSummariesService.map(…)` | 1 | `RenderSummariesService.canonicalJson` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/render-summaries/render-summaries.service.ts:200` |
| `RenderSummariesService.renderSummaries` | 1 | `RenderSummariesService.summaryFiles` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/render-summaries/render-summaries.service.ts:210` |
| `RenderSummariesService.map(…)` | 1 | `RenderSummariesService.fileOf` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/render-summaries/render-summaries.service.ts:253` |
| `RenderSummariesService.toSorted(…)` | 1 | `RenderSummariesService.compare` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/render-summaries/render-summaries.service.ts:254` |
| `RenderSummariesService.surveySlug` | 1 | `RenderSummariesService.canonicalJson` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/render-summaries/render-summaries.service.ts:266` |
| `MorphemizeWordService.restoredBases` | 1 | `MorphemizeWordService.filter(…)` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/semant/modules/morphemize-word/morphemize-word.service.ts:185` |
| `MorphemizeWordService.filter(…)` | 1 | `ComposeReadingsService.adjoin` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/semant/modules/morphemize-word/morphemize-word.service.ts:194` |
| `MorphemizeWordService.flatMap(…)` | 1 | `MorphemizeWordService.splitSequence` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/semant/modules/morphemize-word/morphemize-word.service.ts:215` |
| `MorphemizeWordService.caseVariants` | 1 | `MorphemizeWordService.flatMap(…)` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/semant/modules/morphemize-word/morphemize-word.service.ts:250` |
| `MorphemizeWordService.groupSplitParts` | 1 | `MorphemizeWordService.map(…)` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/semant/modules/morphemize-word/morphemize-word.service.ts:263` |
| `MorphemizeWordService.mergeSequences` | 1 | `MorphemizeWordService.sequenceKey` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/semant/modules/morphemize-word/morphemize-word.service.ts:286` |
| `MorphemizeWordService.morphemizeWord` | 1 | `MorphemizeWordService.transaction(…)` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/semant/modules/morphemize-word/morphemize-word.service.ts:304` |
| `MorphemizeWordService.map(…)` | 1 | `MorphemizeWordService.map(…)` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/semant/modules/morphemize-word/morphemize-word.service.ts:324` |
| `MorphemizeWordService.plainSequence` | 1 | `MorphemizeWordService.reduce(…)` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/semant/modules/morphemize-word/morphemize-word.service.ts:351` |
| `MorphemizeWordService.rankSequences` | 1 | `MorphemizeWordService.toSorted(…)` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/semant/modules/morphemize-word/morphemize-word.service.ts:375` |
| `MorphemizeWordService.sequenceKey` | 1 | `MorphemizeWordService.map(…)` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/semant/modules/morphemize-word/morphemize-word.service.ts:386` |
| `MorphemizeWordService.map(…)` | 1 | `MorphemizeWordService.plainAffix` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/semant/modules/morphemize-word/morphemize-word.service.ts:396` |
| `MorphemizeWordService.map(…)` | 1 | `MorphemizeWordService.plainAffix` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/semant/modules/morphemize-word/morphemize-word.service.ts:403` |
| `SelectReadingsService.dictionaryLines` | 1 | `SelectReadingsService.flatMap(…)` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/semant/modules/select-readings/select-readings.service.ts:45` |
| `SelectReadingsService.map(…)` | 1 | `EscapeMarkdownService.escapeMarkdown` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/semant/modules/select-readings/select-readings.service.ts:54` |
| `SelectReadingsService.map(…)` | 1 | `EscapeMarkdownService.escapeMarkdown` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/semant/modules/select-readings/select-readings.service.ts:75` |
| `SelectReadingsService.inOrder` | 1 | `SelectReadingsService.map(…)` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/semant/modules/select-readings/select-readings.service.ts:90` |
| `SelectReadingsService.modelName` | 1 | `EscapeMarkdownService.escapeMarkdown` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/semant/modules/select-readings/select-readings.service.ts:98` |
| `SelectReadingsService.map(…)` | 1 | `SelectReadingsService.senseLine` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/semant/modules/select-readings/select-readings.service.ts:112` |
| `SelectReadingsService.map(…)` | 1 | `SelectReadingsService.inOrder` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/semant/modules/select-readings/select-readings.service.ts:122` |
| `SelectReadingsService.map(…)` | 1 | `EscapeMarkdownService.escapeMarkdown` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/semant/modules/select-readings/select-readings.service.ts:142` |
| `SelectReadingsService.flatMap(…)` | 1 | `SelectReadingsService.morphemeLines` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/semant/modules/select-readings/select-readings.service.ts:155` |
| `SelectReadingsService.flatMap(…)` | 1 | `SelectReadingsService.readingLines` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/semant/modules/select-readings/select-readings.service.ts:182` |
| `SelectReadingsService.senseLine` | 1 | `EscapeMarkdownService.escapeMarkdown` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/semant/modules/select-readings/select-readings.service.ts:200` |
| `SelectReadingsService.selectReadings` | 1 | `SelectReadingsService.filter(…)` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/semant/modules/select-readings/select-readings.service.ts:267` |
| `SelectReadingsService.filter(…)` | 1 | `SelectReadingsService.isWholeWord` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/semant/modules/select-readings/select-readings.service.ts:274` |
| `SelectReadingsService.toReadings` | 1 | `SelectReadingsService.map(…)` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/semant/modules/select-readings/select-readings.service.ts:286` |
| `SelectReadingsService.verdictsOf` | 1 | `SelectReadingsService.from(…)` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/semant/modules/select-readings/select-readings.service.ts:302` |
| `ModelRepliesService.placeEntries` | 1 | `ModelRepliesService.from(…)` | `projects/sempientor/sempientor-core/src/modules/model/modules/model-replies/model-replies.service.ts:42` |
| `ModelRepliesService.plain` | 1 | `ModelRepliesService.oneLine` | `projects/sempientor/sempientor-core/src/modules/model/modules/model-replies/model-replies.service.ts:61` |
| `SynthesizeDefinitionsService.map(…)` | 1 | `ModelRepliesService.oneLine` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/semant/modules/synthesize-definitions/synthesize-definitions.service.ts:66` |
| `SynthesizeDefinitionsService.map(…)` | 1 | `SynthesizeDefinitionsService.describeSense` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/semant/modules/synthesize-definitions/synthesize-definitions.service.ts:97` |
| `SynthesizeDefinitionsService.placeEntries(…)` | 1 | `SynthesizeDefinitionsService.numberOf` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/semant/modules/synthesize-definitions/synthesize-definitions.service.ts:121` |
| `SynthesizeDefinitionsService.settle` | 1 | `ModelRepliesService.settleEntry` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/semant/modules/synthesize-definitions/synthesize-definitions.service.ts:158` |
| `SynthesizeDefinitionsService.check` | 1 | `SynthesizeDefinitionsService.checkEntry` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/semant/modules/synthesize-definitions/synthesize-definitions.service.ts:163` |
| `SynthesizeDefinitionsService.map(…)` | 1 | `SynthesizeDefinitionsService.map(…)` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/semant/modules/synthesize-definitions/synthesize-definitions.service.ts:179` |
| `SynthesizeDefinitionsService.map(…)` | 1 | `SynthesizeDefinitionsService.describeMorpheme` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/semant/modules/synthesize-definitions/synthesize-definitions.service.ts:181` |
| `SynthesizeDefinitionsService.readModelName(…)` | 1 | `SynthesisConfigurationError.constructor` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/semant/modules/synthesize-definitions/synthesize-definitions.service.ts:208` |
| `SynthesizeDefinitionsService.structuredReply(…)` | 1 | `SynthesisModelError.constructor` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/semant/modules/synthesize-definitions/synthesize-definitions.service.ts:217` |
| `TranscriptionsService.findIndex(…)` | 1 | `TranscriptionsService.isNucleus` | `projects/sempientor/sempientor-core/src/modules/survey-phonotactic/modules/learn-phonotactics/modules/transcriptions/transcriptions.service.ts:59` |
| `TranscriptionsService.findLastIndex(…)` | 1 | `TranscriptionsService.isNucleus` | `projects/sempientor/sempientor-core/src/modules/survey-phonotactic/modules/learn-phonotactics/modules/transcriptions/transcriptions.service.ts:60` |
| `TranscriptionsService.every(…)` | 1 | `TranscriptionsService.isNucleus` | `projects/sempientor/sempientor-core/src/modules/survey-phonotactic/modules/learn-phonotactics/modules/transcriptions/transcriptions.service.ts:63` |
| `TranscriptionsService.syllableEvents` | 1 | `TranscriptionsService.flatMap(…)` | `projects/sempientor/sempientor-core/src/modules/survey-phonotactic/modules/learn-phonotactics/modules/transcriptions/transcriptions.service.ts:113` |
| `TranscriptionsService.flatMap(…)` | 1 | `TranscriptionsService.map(…)` | `projects/sempientor/sempientor-core/src/modules/survey-phonotactic/modules/learn-phonotactics/modules/transcriptions/transcriptions.service.ts:114` |
| `ScoreWordlikenessService.meanLog` | 1 | `ScoreWordlikenessService.reduce(…)` | `projects/sempientor/sempientor-core/src/modules/survey-phonotactic/modules/score-wordlikeness/score-wordlikeness.service.ts:43` |
| `ScoreWordlikenessService.loadModel` | 1 | `ScoreWordlikenessService.buildWordlikenessModel` | `projects/sempientor/sempientor-core/src/modules/survey-phonotactic/modules/score-wordlikeness/score-wordlikeness.service.ts:87` |
| `ScoreWordlikenessService.map(…)` | 1 | `TranscriptionsService.syllableEvents` | `projects/sempientor/sempientor-core/src/modules/survey-phonotactic/modules/score-wordlikeness/score-wordlikeness.service.ts:113` |
| `ScoreWordlikenessService.flatMap(…)` | 1 | `ScoreWordlikenessService.map(…)` | `projects/sempientor/sempientor-core/src/modules/survey-phonotactic/modules/score-wordlikeness/score-wordlikeness.service.ts:116` |
| `ScoreWordlikenessService.flatMap(…)` | 1 | `ScoreWordlikenessService.map(…)` | `projects/sempientor/sempientor-core/src/modules/survey-phonotactic/modules/score-wordlikeness/score-wordlikeness.service.ts:123` |
| `ScreenCandidatesService.toSorted(…)` | 1 | `TranscriptionsService.compareText` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/syntax/modules/compose-candidates-from-matches/modules/screen-candidates/screen-candidates.service.ts:56` |
| `ScreenCandidatesService.chunk` | 1 | `ScreenCandidatesService.from(…)` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/syntax/modules/compose-candidates-from-matches/modules/screen-candidates/screen-candidates.service.ts:120` |
| `ScreenCandidatesService.compareProfiles` | 1 | `TranscriptionsService.compareText` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/syntax/modules/compose-candidates-from-matches/modules/screen-candidates/screen-candidates.service.ts:127` |
| `ScreenCandidatesService.meanFit` | 1 | `ScreenCandidatesService.reduce(…)` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/syntax/modules/compose-candidates-from-matches/modules/screen-candidates/screen-candidates.service.ts:225` |
| `ScreenCandidatesService.partRows` | 1 | `ScreenCandidatesService.map(…)` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/syntax/modules/compose-candidates-from-matches/modules/screen-candidates/screen-candidates.service.ts:232` |
| `ScreenCandidatesService.flatMap(…)` | 1 | `ScreenCandidatesService.describePart` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/syntax/modules/compose-candidates-from-matches/modules/screen-candidates/screen-candidates.service.ts:251` |
| `ScreenCandidatesService.filter(…)` | 1 | `ScreenCandidatesService.some(…)` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/syntax/modules/compose-candidates-from-matches/modules/screen-candidates/screen-candidates.service.ts:255` |
| `ScreenCandidatesService.toSorted(…)` | 1 | `TranscriptionsService.compareText` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/syntax/modules/compose-candidates-from-matches/modules/screen-candidates/screen-candidates.service.ts:268` |
| `ScreenCandidatesService.map(…)` | 1 | `TranscriptionsService.parseTranscription` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/syntax/modules/compose-candidates-from-matches/modules/screen-candidates/screen-candidates.service.ts:305` |
| `ScreenCandidatesService.withoutRootsAndAffixes` | 1 | `ScreenCandidatesService.filter(…)` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/syntax/modules/compose-candidates-from-matches/modules/screen-candidates/screen-candidates.service.ts:325` |
| `ComposeCandidatesFromMatchesService.neighborSenses` | 1 | `ComposeCandidatesFromMatchesService.map(…)` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/syntax/modules/compose-candidates-from-matches/compose-candidates-from-matches.service.ts:137` |
| `ComposeCandidatesFromMatchesService.toSorted(…)` | 1 | `ScreenCandidatesService.compareProfiles` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/syntax/modules/compose-candidates-from-matches/compose-candidates-from-matches.service.ts:209` |
| `ComposeCandidatesFromMatchesService.flatMap(…)` | 1 | `ComposeCandidatesFromMatchesService.map(…)` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/syntax/modules/compose-candidates-from-matches/compose-candidates-from-matches.service.ts:396` |
| `ComposeCandidatesFromMatchesService.map(…)` | 1 | `ComposeCandidatesFromMatchesService.scoreCandidate` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/syntax/modules/compose-candidates-from-matches/compose-candidates-from-matches.service.ts:404` |
| `ComposeCandidatesFromMatchesService.skippedAffixes` | 1 | `ComposeCandidatesFromMatchesService.filter(…)` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/syntax/modules/compose-candidates-from-matches/compose-candidates-from-matches.service.ts:412` |
| `ComposeCandidatesFromMatchesService.filter(…)` | 1 | `ComposeCandidatesFromMatchesService.some(…)` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/syntax/modules/compose-candidates-from-matches/compose-candidates-from-matches.service.ts:417` |
| `RankCandidatesService.map(…)` | 1 | `RankCandidatesService.judgedInput` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/syntax/modules/rank-candidates/rank-candidates.service.ts:86` |
| `RankCandidatesService.readModelName(…)` | 1 | `RankingConfigurationError.constructor` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/syntax/modules/rank-candidates/rank-candidates.service.ts:111` |
| `RankCandidatesService.mean` | 1 | `RankCandidatesService.reduce(…)` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/syntax/modules/rank-candidates/rank-candidates.service.ts:153` |
| `RankCandidatesService.structuredReply(…)` | 1 | `RankingModelError.constructor` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/syntax/modules/rank-candidates/rank-candidates.service.ts:191` |
| `RankCandidatesService.map(…)` | 1 | `RankCandidatesService.describePart` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/syntax/modules/rank-candidates/rank-candidates.service.ts:298` |
| `RankCandidatesService.placeEntries(…)` | 1 | `RankCandidatesService.numberOf` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/syntax/modules/rank-candidates/rank-candidates.service.ts:312` |
| `RankCandidatesService.map(…)` | 1 | `RankCandidatesService.angleFree` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/syntax/modules/rank-candidates/rank-candidates.service.ts:349` |
| `RankCandidatesService.judgmentPrompt` | 1 | `RankCandidatesService.map(…)` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/syntax/modules/rank-candidates/rank-candidates.service.ts:362` |
| `RankCandidatesService.anonymous` | 1 | `RankCandidatesService.judge` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/syntax/modules/rank-candidates/rank-candidates.service.ts:374` |
| `RankCandidatesService.rank` | 1 | `RankCandidatesService.rankComposed` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/syntax/modules/rank-candidates/rank-candidates.service.ts:378` |
| `RankCandidatesService.map(…)` | 1 | `RankCandidatesService.semanticFit` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/syntax/modules/rank-candidates/rank-candidates.service.ts:390` |
| `RankCandidatesService.toSorted(…)` | 1 | `RankCandidatesService.compareText` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/syntax/modules/rank-candidates/rank-candidates.service.ts:398` |
| `RankCandidatesService.settleCommentary` | 1 | `ModelRepliesService.settleEntry` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/syntax/modules/rank-candidates/rank-candidates.service.ts:407` |
| `RankCandidatesService.check` | 1 | `RankCandidatesService.checkCommentary` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/syntax/modules/rank-candidates/rank-candidates.service.ts:412` |
| `RenderSyntaxService.map(…)` | 1 | `RenderSyntaxService.partPhrase` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/syntax/modules/select-shown/modules/render-syntax/render-syntax.service.ts:45` |
| `RenderSyntaxService.inOrder` | 1 | `RenderSyntaxService.map(…)` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/syntax/modules/select-shown/modules/render-syntax/render-syntax.service.ts:91` |
| `RenderSyntaxService.map(…)` | 1 | `RenderSyntaxService.inOrder` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/syntax/modules/select-shown/modules/render-syntax/render-syntax.service.ts:113` |
| `RenderSyntaxService.map(…)` | 1 | `EscapeMarkdownService.escapeMarkdown` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/syntax/modules/select-shown/modules/render-syntax/render-syntax.service.ts:156` |
| `RenderSyntaxService.map(…)` | 1 | `EscapeMarkdownService.escapeMarkdown` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/syntax/modules/select-shown/modules/render-syntax/render-syntax.service.ts:161` |
| `RenderSyntaxService.flatMap(…)` | 1 | `RenderSyntaxService.candidateLines` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/syntax/modules/select-shown/modules/render-syntax/render-syntax.service.ts:164` |
| `MatchMorphemesService.matchAffixes` | 1 | `MatchMorphemesService.transaction(…)` | `projects/sempientor/sempientor-core/src/modules/similar-senses/modules/match-morphemes/match-morphemes.service.ts:85` |
| `MatchMorphemesService.transaction(…)` | 1 | `VectorsService.vectorLiteral` | `projects/sempientor/sempientor-core/src/modules/similar-senses/modules/match-morphemes/match-morphemes.service.ts:90` |
| `SelectShownService.isHidden` | 1 | `SelectShownService.isPlainExistingWord` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/syntax/modules/select-shown/select-shown.service.ts:71` |
| `SelectShownService.diversify` | 1 | `SelectShownService.some(…)` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/syntax/modules/select-shown/select-shown.service.ts:112` |
| `SelectShownService.matchNotes` | 1 | `SelectShownService.short` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/syntax/modules/select-shown/select-shown.service.ts:200` |
| `SelectShownService.map(…)` | 1 | `SelectShownService.morphemeKey` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/syntax/modules/select-shown/select-shown.service.ts:229` |
| `SelectShownService.map(…)` | 1 | `SelectShownService.morphemeKey` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/syntax/modules/select-shown/select-shown.service.ts:233` |
| `SelectShownService.map(…)` | 1 | `SelectShownService.unreadReading` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/syntax/modules/select-shown/select-shown.service.ts:261` |
| `SelectShownService.toSorted(…)` | 1 | `SelectShownService.compareText` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/syntax/modules/select-shown/select-shown.service.ts:271` |
| `SelectShownService.readingsOf` | 1 | `SelectShownService.map(…)` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/syntax/modules/select-shown/select-shown.service.ts:280` |
| `SelectShownService.filter(…)` | 1 | `SelectShownService.isBlocked` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/syntax/modules/select-shown/select-shown.service.ts:323` |
| `SelectShownService.diversify(…)` | 1 | `SelectShownService.map(…)` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/syntax/modules/select-shown/select-shown.service.ts:326` |
| `SelectShownService.map(…)` | 1 | `SelectShownService.diversityKey` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/syntax/modules/select-shown/select-shown.service.ts:327` |
| `SelectShownService.toCandidates` | 1 | `SelectShownService.map(…)` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/syntax/modules/select-shown/select-shown.service.ts:333` |
| `SyntaxService.flatMap(…)` | 1 | `SyntaxService.map(…)` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/syntax/syntax.service.ts:278` |
| `SyntaxService.map(…)` | 1 | `SelectShownService.partsKeyOf` | `projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/syntax/syntax.service.ts:283` |
| `IngestionService.map(…)` | 1 | `IngestionService.parseLexiconLine` | `projects/sempientor/sempientor-core/src/modules/core/modules/ingestion/ingestion.service.ts:74` |
| `IngestionService.count` | 1 | `IngestionService.filter(…)` | `projects/sempientor/sempientor-core/src/modules/core/modules/ingestion/ingestion.service.ts:78` |
| `IngestionService.mapSenses` | 1 | `IngestionService.flatMap(…)` | `projects/sempientor/sempientor-core/src/modules/core/modules/ingestion/ingestion.service.ts:131` |
| `IngestionService.flatMap(…)` | 1 | `IngestionService.flatMap(…)` | `projects/sempientor/sempientor-core/src/modules/core/modules/ingestion/ingestion.service.ts:132` |
| `IngestionService.sum` | 1 | `IngestionService.reduce(…)` | `projects/sempientor/sempientor-core/src/modules/core/modules/ingestion/ingestion.service.ts:158` |
| `IngestionService.map(…)` | 1 | `IngestionService.keyOf` | `projects/sempientor/sempientor-core/src/modules/core/modules/ingestion/ingestion.service.ts:172` |
| `IngestionService.filter(…)` | 1 | `IngestionService.keyOf` | `projects/sempientor/sempientor-core/src/modules/core/modules/ingestion/ingestion.service.ts:190` |
| `IngestionService.writeSenses` | 1 | `IngestionService.map(…)` | `projects/sempientor/sempientor-core/src/modules/core/modules/ingestion/ingestion.service.ts:201` |
| `IngestionService.commit` | 1 | `IngestionService.transaction(…)` | `projects/sempientor/sempientor-core/src/modules/core/modules/ingestion/ingestion.service.ts:261` |
| `IngestionService.transaction(…)` | 1 | `IngestionService.commitBatch` | `projects/sempientor/sempientor-core/src/modules/core/modules/ingestion/ingestion.service.ts:262` |
| `IngestionService.reduce(…)` | 1 | `IngestionService.addSummaries` | `projects/sempientor/sempientor-core/src/modules/core/modules/ingestion/ingestion.service.ts:268` |
| `ReadDecompositionsService.cleanForm` | 1 | `ReadDecompositionsService.unqualified` | `projects/sempientor/sempientor-core/src/modules/core/modules/morphemize/modules/read-decompositions/read-decompositions.service.ts:51` |
| `ReadDecompositionsService.kindOf` | 1 | `ReadDecompositionsService.slotKinds` | `projects/sempientor/sempientor-core/src/modules/core/modules/morphemize/modules/read-decompositions/read-decompositions.service.ts:67` |
| `ReadDecompositionsService.confix` | 1 | `ReadDecompositionsService.confixKind` | `projects/sempientor/sempientor-core/src/modules/core/modules/morphemize/modules/read-decompositions/read-decompositions.service.ts:153` |
| `ReadDecompositionsService.spelling` | 1 | `ReadDecompositionsService.map(…)` | `projects/sempientor/sempientor-core/src/modules/core/modules/morphemize/modules/read-decompositions/read-decompositions.service.ts:161` |
| `ReadDecompositionsService.filter(…)` | 1 | `ReadDecompositionsService.some(…)` | `projects/sempientor/sempientor-core/src/modules/core/modules/morphemize/modules/read-decompositions/read-decompositions.service.ts:222` |
| `ReadDecompositionsService.some(…)` | 1 | `ReadDecompositionsService.some(…)` | `projects/sempientor/sempientor-core/src/modules/core/modules/morphemize/modules/read-decompositions/read-decompositions.service.ts:224` |
| `ReadDecompositionsService.some(…)` | 1 | `ReadDecompositionsService.spelling` | `projects/sempientor/sempientor-core/src/modules/core/modules/morphemize/modules/read-decompositions/read-decompositions.service.ts:227` |
| `MorphemizeService.map(…)` | 1 | `ReadDecompositionsService.parseMorphemizeLine` | `projects/sempientor/sempientor-core/src/modules/core/modules/morphemize/morphemize.service.ts:72` |
| `MorphemizeService.morphemeIdsOf` | 1 | `MorphemizeService.map(…)` | `projects/sempientor/sempientor-core/src/modules/core/modules/morphemize/morphemize.service.ts:140` |
| `MorphemizeService.sum` | 1 | `MorphemizeService.reduce(…)` | `projects/sempientor/sempientor-core/src/modules/core/modules/morphemize/morphemize.service.ts:172` |
| `MorphemizeService.upsertForm` | 1 | `MorphemizeService.lemmaWordId` | `projects/sempientor/sempientor-core/src/modules/core/modules/morphemize/morphemize.service.ts:177` |
| `MorphemizeService.writePieces` | 1 | `MorphemizeService.upsertForm` | `projects/sempientor/sempientor-core/src/modules/core/modules/morphemize/morphemize.service.ts:196` |
| `MorphemizeService.writeSplit` | 1 | `MorphemizeService.map(…)` | `projects/sempientor/sempientor-core/src/modules/core/modules/morphemize/morphemize.service.ts:225` |
| `MorphemizeService.commit` | 1 | `MorphemizeService.transaction(…)` | `projects/sempientor/sempientor-core/src/modules/core/modules/morphemize/morphemize.service.ts:291` |
| `MorphemizeService.transaction(…)` | 1 | `MorphemizeService.commitBatch` | `projects/sempientor/sempientor-core/src/modules/core/modules/morphemize/morphemize.service.ts:292` |
| `MorphemizeService.reduce(…)` | 1 | `MorphemizeService.addMorphemizeSummaries` | `projects/sempientor/sempientor-core/src/modules/core/modules/morphemize/morphemize.service.ts:299` |
| `PronunciationBackfillService.map(…)` | 1 | `PronunciationBackfillService.parseDictionaryLine` | `projects/sempientor/sempientor-core/src/modules/core/modules/pronunciation-backfill/pronunciation-backfill.service.ts:78` |
| `PronunciationBackfillService.findLexiconWordIds` | 1 | `PronunciationBackfillService.map(…)` | `projects/sempientor/sempientor-core/src/modules/core/modules/pronunciation-backfill/pronunciation-backfill.service.ts:93` |
| `PronunciationBackfillService.flatMap(…)` | 1 | `PronunciationBackfillService.isVowel` | `projects/sempientor/sempientor-core/src/modules/core/modules/pronunciation-backfill/pronunciation-backfill.service.ts:206` |
| `PronunciationBackfillService.map(…)` | 1 | `PronunciationBackfillService.phoneIpa` | `projects/sempientor/sempientor-core/src/modules/core/modules/pronunciation-backfill/pronunciation-backfill.service.ts:213` |
| `PronunciationBackfillService.map(…)` | 1 | `PronunciationBackfillService.phoneIpa` | `projects/sempientor/sempientor-core/src/modules/core/modules/pronunciation-backfill/pronunciation-backfill.service.ts:234` |
| `PronunciationBackfillService.map(…)` | 1 | `PronunciationBackfillService.stressOf` | `projects/sempientor/sempientor-core/src/modules/core/modules/pronunciation-backfill/pronunciation-backfill.service.ts:238` |
| `PronunciationBackfillService.commit` | 1 | `PronunciationBackfillService.transaction(…)` | `projects/sempientor/sempientor-core/src/modules/core/modules/pronunciation-backfill/pronunciation-backfill.service.ts:317` |
| `PronunciationBackfillService.transaction(…)` | 1 | `PronunciationBackfillService.commitBatch` | `projects/sempientor/sempientor-core/src/modules/core/modules/pronunciation-backfill/pronunciation-backfill.service.ts:318` |
| `PronunciationBackfillService.reduce(…)` | 1 | `PronunciationBackfillService.addBackfillSummaries` | `projects/sempientor/sempientor-core/src/modules/core/modules/pronunciation-backfill/pronunciation-backfill.service.ts:325` |
| `PronunciationBackfillService.parseDictionaryLine` | 1 | `PronunciationBackfillService.arpabetToIpa` | `projects/sempientor/sempientor-core/src/modules/core/modules/pronunciation-backfill/pronunciation-backfill.service.ts:331` |
| `LoadFrequenciesService.commitFrequencies` | 1 | `LoadFrequenciesService.parseFrequencyLine` | `projects/sempientor/sempientor-core/src/modules/core/modules/ingestion/modules/load-frequencies/load-frequencies.service.ts:40` |
| `LoadFrequenciesService.commit` | 1 | `LoadFrequenciesService.transaction(…)` | `projects/sempientor/sempientor-core/src/modules/core/modules/ingestion/modules/load-frequencies/load-frequencies.service.ts:103` |
| `LoadFrequenciesService.transaction(…)` | 1 | `LoadFrequenciesService.commitFrequencies` | `projects/sempientor/sempientor-core/src/modules/core/modules/ingestion/modules/load-frequencies/load-frequencies.service.ts:104` |
| `LoadFrequenciesService.reduce(…)` | 1 | `LoadFrequenciesService.addLoadSummaries` | `projects/sempientor/sempientor-core/src/modules/core/modules/ingestion/modules/load-frequencies/load-frequencies.service.ts:111` |
| `DiscoverAffixesService.map(…)` | 1 | `DiscoverAffixesService.restoredStems` | `projects/sempientor/sempientor-core/src/modules/discover-affixes/discover-affixes.service.ts:79` |
| `DiscoverAffixesService.flatMap(…)` | 1 | `DiscoverAffixesService.find(…)` | `projects/sempientor/sempientor-core/src/modules/discover-affixes/discover-affixes.service.ts:87` |
| `DiscoverAffixesService.filter(…)` | 1 | `DiscoverAffixesService.some(…)` | `projects/sempientor/sempientor-core/src/modules/discover-affixes/discover-affixes.service.ts:97` |
| `DiscoverAffixesService.countAffixes` | 1 | `DiscoverAffixesService.eachLetter` | `projects/sempientor/sempientor-core/src/modules/discover-affixes/discover-affixes.service.ts:135` |
| `DiscoverAffixesService.restoredStems` | 1 | `DiscoverAffixesService.isConsonant` | `projects/sempientor/sempientor-core/src/modules/discover-affixes/discover-affixes.service.ts:339` |
| `EmbedSensesService.map(…)` | 1 | `VectorsService.senseDocument` | `projects/sempientor/sempientor-core/src/modules/embed-senses/embed-senses.service.ts:87` |
| `EmbedSensesService.map(…)` | 1 | `VectorsService.vectorLiteral` | `projects/sempientor/sempientor-core/src/modules/embed-senses/embed-senses.service.ts:118` |
| `EmbedSensesService.nextBatch` | 1 | `EmbedSensesService.embedNextBatch` | `projects/sempientor/sempientor-core/src/modules/embed-senses/embed-senses.service.ts:143` |
| `CentroidsService.mostSimilar` | 1 | `CentroidsService.pairSimilarity` | `projects/sempientor/sempientor-core/src/modules/induce-definitions/modules/cluster-affix-senses/modules/plan-clusters/modules/centroids/centroids.service.ts:54` |
| `CentroidsService.nearestAbove` | 1 | `CentroidsService.pairSimilarity` | `projects/sempientor/sempientor-core/src/modules/induce-definitions/modules/cluster-affix-senses/modules/plan-clusters/modules/centroids/centroids.service.ts:78` |
| `CentroidsService.setSimilarity` | 1 | `CentroidsService.centroidSimilarity` | `projects/sempientor/sempientor-core/src/modules/induce-definitions/modules/cluster-affix-senses/modules/plan-clusters/modules/centroids/centroids.service.ts:152` |
| `CentroidsService.add` | 1 | `CentroidsService.from(…)` | `projects/sempientor/sempientor-core/src/modules/induce-definitions/modules/cluster-affix-senses/modules/plan-clusters/modules/centroids/centroids.service.ts:185` |
| `CentroidsService.centroidOf` | 1 | `CentroidsService.dot` | `projects/sempientor/sempientor-core/src/modules/induce-definitions/modules/cluster-affix-senses/modules/plan-clusters/modules/centroids/centroids.service.ts:193` |
| `CentroidsService.centroidSimilarity` | 1 | `CentroidsService.dot` | `projects/sempientor/sempientor-core/src/modules/induce-definitions/modules/cluster-affix-senses/modules/plan-clusters/modules/centroids/centroids.service.ts:198` |
| `CentroidsService.map(…)` | 1 | `CentroidsService.centroidOf` | `projects/sempientor/sempientor-core/src/modules/induce-definitions/modules/cluster-affix-senses/modules/plan-clusters/modules/centroids/centroids.service.ts:216` |
| `CentroidsService.dot` | 1 | `CentroidsService.productsFrom` | `projects/sempientor/sempientor-core/src/modules/induce-definitions/modules/cluster-affix-senses/modules/plan-clusters/modules/centroids/centroids.service.ts:220` |
| `CentroidsService.map(…)` | 1 | `CentroidsService.rootOf` | `projects/sempientor/sempientor-core/src/modules/induce-definitions/modules/cluster-affix-senses/modules/plan-clusters/modules/centroids/centroids.service.ts:260` |
| `CentroidsService.nearestCentroid` | 1 | `CentroidsService.dot` | `projects/sempientor/sempientor-core/src/modules/induce-definitions/modules/cluster-affix-senses/modules/plan-clusters/modules/centroids/centroids.service.ts:269` |
| `PlanClustersService.bestCluster` | 1 | `PlanClustersService.toSorted(…)` | `projects/sempientor/sempientor-core/src/modules/induce-definitions/modules/cluster-affix-senses/modules/plan-clusters/plan-clusters.service.ts:74` |
| `PlanClustersService.map(…)` | 1 | `PlanClustersService.flatMap(…)` | `projects/sempientor/sempientor-core/src/modules/induce-definitions/modules/cluster-affix-senses/modules/plan-clusters/plan-clusters.service.ts:108` |
| `PlanClustersService.toSorted(…)` | 1 | `PlanClustersService.compareClusters` | `projects/sempientor/sempientor-core/src/modules/induce-definitions/modules/cluster-affix-senses/modules/plan-clusters/plan-clusters.service.ts:111` |
| `PlanClustersService.flatMap(…)` | 1 | `PlanClustersService.map(…)` | `projects/sempientor/sempientor-core/src/modules/induce-definitions/modules/cluster-affix-senses/modules/plan-clusters/plan-clusters.service.ts:121` |
| `PlanClustersService.leaderItems` | 1 | `PlanClustersService.map(…)` | `projects/sempientor/sempientor-core/src/modules/induce-definitions/modules/cluster-affix-senses/modules/plan-clusters/plan-clusters.service.ts:190` |
| `PlanClustersService.map(…)` | 1 | `CentroidsService.nearestCentroid` | `projects/sempientor/sempientor-core/src/modules/induce-definitions/modules/cluster-affix-senses/modules/plan-clusters/plan-clusters.service.ts:296` |
| `PlanClustersService.totalOf` | 1 | `PlanClustersService.reduce(…)` | `projects/sempientor/sempientor-core/src/modules/induce-definitions/modules/cluster-affix-senses/modules/plan-clusters/plan-clusters.service.ts:326` |
| `PlanClustersService.wordCount` | 1 | `PlanClustersService.map(…)` | `projects/sempientor/sempientor-core/src/modules/induce-definitions/modules/cluster-affix-senses/modules/plan-clusters/plan-clusters.service.ts:331` |
| `PlanClustersService.map(…)` | 1 | `PlanClustersService.unitVector` | `projects/sempientor/sempientor-core/src/modules/induce-definitions/modules/cluster-affix-senses/modules/plan-clusters/plan-clusters.service.ts:346` |
| `PlanClustersService.filter(…)` | 1 | `PlanClustersService.wordCount` | `projects/sempientor/sempientor-core/src/modules/induce-definitions/modules/cluster-affix-senses/modules/plan-clusters/plan-clusters.service.ts:365` |
| `PlanClustersService.map(…)` | 1 | `PlanClustersService.inducedCluster` | `projects/sempientor/sempientor-core/src/modules/induce-definitions/modules/cluster-affix-senses/modules/plan-clusters/plan-clusters.service.ts:373` |
| `PlanClustersService.flatMap(…)` | 1 | `PlanClustersService.map(…)` | `projects/sempientor/sempientor-core/src/modules/induce-definitions/modules/cluster-affix-senses/modules/plan-clusters/plan-clusters.service.ts:406` |
| `PlanClustersService.map(…)` | 1 | `CentroidsService.centroidSimilarity` | `projects/sempientor/sempientor-core/src/modules/induce-definitions/modules/cluster-affix-senses/modules/plan-clusters/plan-clusters.service.ts:407` |
| `PlanClustersService.map(…)` | 1 | `PlanClustersService.partsOfSpeechOf` | `projects/sempientor/sempientor-core/src/modules/induce-definitions/modules/cluster-affix-senses/modules/plan-clusters/plan-clusters.service.ts:467` |
| `ClusterAffixSensesService.readSenses` | 1 | `ClusterAffixSensesService.map(…)` | `projects/sempientor/sempientor-core/src/modules/induce-definitions/modules/cluster-affix-senses/cluster-affix-senses.service.ts:121` |
| `ClusterAffixSensesService.storedSenses` | 1 | `ClusterAffixSensesService.map(…)` | `projects/sempientor/sempientor-core/src/modules/induce-definitions/modules/cluster-affix-senses/cluster-affix-senses.service.ts:204` |
| `ClusterAffixSensesService.flatMap(…)` | 1 | `ClusterAffixSensesService.map(…)` | `projects/sempientor/sempientor-core/src/modules/induce-definitions/modules/cluster-affix-senses/cluster-affix-senses.service.ts:290` |
| `ClusterAffixSensesService.writePlan` | 1 | `ClusterAffixSensesService.transaction(…)` | `projects/sempientor/sempientor-core/src/modules/induce-definitions/modules/cluster-affix-senses/cluster-affix-senses.service.ts:397` |
| `ClusterAffixSensesService.transaction(…)` | 1 | `ClusterAffixSensesService.rewrite` | `projects/sempientor/sempientor-core/src/modules/induce-definitions/modules/cluster-affix-senses/cluster-affix-senses.service.ts:406` |
| `InduceDefinitionsService.ask` | 1 | `InduceDefinitionsService.isTimeout` | `projects/sempientor/sempientor-core/src/modules/induce-definitions/induce-definitions.service.ts:67` |
| `InduceDefinitionsService.map(…)` | 1 | `InduceDefinitionsService.map(…)` | `projects/sempientor/sempientor-core/src/modules/induce-definitions/induce-definitions.service.ts:174` |
| `InduceDefinitionsService.map(…)` | 1 | `InduceDefinitionsService.shortenGloss` | `projects/sempientor/sempientor-core/src/modules/induce-definitions/induce-definitions.service.ts:177` |
| `InduceDefinitionsService.write` | 1 | `ClusterAffixSensesService.writePlan` | `projects/sempientor/sempientor-core/src/modules/induce-definitions/induce-definitions.service.ts:211` |
| `InduceDefinitionsService.nextBatch` | 1 | `InduceDefinitionsService.induceNextBatch` | `projects/sempientor/sempientor-core/src/modules/induce-definitions/induce-definitions.service.ts:346` |
| `DiffAffixSensesService.contentWords` | 1 | `DiffAffixSensesService.filter(…)` | `projects/sempientor/sempientor-core/src/modules/induce-definitions/modules/diff-affix-senses/diff-affix-senses.service.ts:42` |
| `DiffAffixSensesService.flatMap(…)` | 1 | `DiffAffixSensesService.map(…)` | `projects/sempientor/sempientor-core/src/modules/induce-definitions/modules/diff-affix-senses/diff-affix-senses.service.ts:94` |
| `DiffAffixSensesService.map(…)` | 1 | `DiffAffixSensesService.agreement` | `projects/sempientor/sempientor-core/src/modules/induce-definitions/modules/diff-affix-senses/diff-affix-senses.service.ts:95` |
| `DeterministicModelService.captured` | 1 | `MissingCapturedResponseError.constructor` | `projects/sempientor/sempientor-core/src/modules/model/modules/deterministic-model/deterministic-model.service.ts:59` |
| `DeterministicModelService.digestNumbers` | 1 | `DeterministicModelService.from(…)` | `projects/sempientor/sempientor-core/src/modules/model/modules/deterministic-model/deterministic-model.service.ts:70` |
| `DeterministicModelService.result(…)` | 1 | `DeterministicModelService.map(…)` | `projects/sempientor/sempientor-core/src/modules/model/modules/deterministic-model/deterministic-model.service.ts:101` |
| `DeterministicModelService.map(…)` | 1 | `DeterministicModelService.hashVector` | `projects/sempientor/sempientor-core/src/modules/model/modules/deterministic-model/deterministic-model.service.ts:103` |
| `DeterministicModelService.result(…)` | 1 | `DeterministicModelService.captured` | `projects/sempientor/sempientor-core/src/modules/model/modules/deterministic-model/deterministic-model.service.ts:129` |
| `RetrievalQualityService.map(…)` | 1 | `RetrievalQualityService.cosineSimilarity` | `projects/sempientor/sempientor-core/src/modules/model/modules/retrieval-quality/retrieval-quality.service.ts:61` |
| `RetrievalQualityService.candidatesOf` | 1 | `RetrievalQualityService.map(…)` | `projects/sempientor/sempientor-core/src/modules/model/modules/retrieval-quality/retrieval-quality.service.ts:70` |
| `RetrievalQualityService.map(…)` | 1 | `VectorsService.senseDocument` | `projects/sempientor/sempientor-core/src/modules/model/modules/retrieval-quality/retrieval-quality.service.ts:101` |
| `RetrievalQualityService.firstRank` | 1 | `RetrievalQualityService.findIndex(…)` | `projects/sempientor/sempientor-core/src/modules/model/modules/retrieval-quality/retrieval-quality.service.ts:109` |
| `RetrievalQualityService.search` | 1 | `RetrievalQualityService.map(…)` | `projects/sempientor/sempientor-core/src/modules/model/modules/retrieval-quality/retrieval-quality.service.ts:159` |
| `RetrievalQualityService.map(…)` | 1 | `RetrievalQualityService.filter(…)` | `projects/sempientor/sempientor-core/src/modules/model/modules/retrieval-quality/retrieval-quality.service.ts:171` |
| `RetrievalQualityService.flatMap(…)` | 1 | `RetrievalQualityService.parseEntry` | `projects/sempientor/sempientor-core/src/modules/model/modules/retrieval-quality/retrieval-quality.service.ts:190` |
| `RetrievalQualityService.rank` | 1 | `RetrievalQualityService.rankExact` | `projects/sempientor/sempientor-core/src/modules/model/modules/retrieval-quality/retrieval-quality.service.ts:249` |
| `RetrievalQualityService.rank` | 1 | `RetrievalQualityService.rankFunnel` | `projects/sempientor/sempientor-core/src/modules/model/modules/retrieval-quality/retrieval-quality.service.ts:256` |
| `RetrievalQualityService.evaluateFile` | 1 | `RetrievalQualityService.evaluate` | `projects/sempientor/sempientor-core/src/modules/model/modules/retrieval-quality/retrieval-quality.service.ts:273` |
| `RetrievalQualityService.map(…)` | 1 | `RetrievalQualityService.slice` | `projects/sempientor/sempientor-core/src/modules/model/modules/retrieval-quality/retrieval-quality.service.ts:332` |
| `RetrievalQualityService.map(…)` | 1 | `RetrievalQualityService.firstRank` | `projects/sempientor/sempientor-core/src/modules/model/modules/retrieval-quality/retrieval-quality.service.ts:344` |
| `RetrievalQualityService.mean` | 1 | `RetrievalQualityService.reduce(…)` | `projects/sempientor/sempientor-core/src/modules/model/modules/retrieval-quality/retrieval-quality.service.ts:345` |
| `ProbeExpressionsService.isReferenceShape` | 1 | `ProbeExpressionsService.every(…)` | `projects/sempientor/sempientor-core/src/modules/similar-senses/modules/survey-semantic/modules/reduce-domain/modules/probe-points/modules/probe-expressions/probe-expressions.service.ts:27` |
| `ProbeExpressionsService.readWeight` | 1 | `ProbeExpressionError.constructor` | `projects/sempientor/sempientor-core/src/modules/similar-senses/modules/survey-semantic/modules/reduce-domain/modules/probe-points/modules/probe-expressions/probe-expressions.service.ts:59` |
| `PlaceAxesService.coordinateOf` | 1 | `PlaceAxesService.reduce(…)` | `projects/sempientor/sempientor-core/src/modules/similar-senses/modules/survey-semantic/modules/reduce-domain/modules/place-axes/place-axes.service.ts:57` |
| `ProbePointsService.normalize` | 1 | `ProbePointsService.map(…)` | `projects/sempientor/sempientor-core/src/modules/similar-senses/modules/survey-semantic/modules/reduce-domain/modules/probe-points/probe-points.service.ts:55` |
| `ProbePointsService.map(…)` | 1 | `SenseNotEmbeddedError.constructor` | `projects/sempientor/sempientor-core/src/modules/similar-senses/modules/survey-semantic/modules/reduce-domain/modules/probe-points/probe-points.service.ts:78` |
| `ProbePointsService.map(…)` | 1 | `ProbePointsService.describeCandidate` | `projects/sempientor/sempientor-core/src/modules/similar-senses/modules/survey-semantic/modules/reduce-domain/modules/probe-points/probe-points.service.ts:117` |
| `ProbePointsService.resolveOperands` | 1 | `ProbePointsService.map(…)` | `projects/sempientor/sempientor-core/src/modules/similar-senses/modules/survey-semantic/modules/reduce-domain/modules/probe-points/probe-points.service.ts:125` |
| `ProbePointsService.map(…)` | 1 | `ProbePointsService.resolve` | `projects/sempientor/sempientor-core/src/modules/similar-senses/modules/survey-semantic/modules/reduce-domain/modules/probe-points/probe-points.service.ts:129` |
| `ProbePointsService.combineOperands` | 1 | `ProbePointsService.normalize` | `projects/sempientor/sempientor-core/src/modules/similar-senses/modules/survey-semantic/modules/reduce-domain/modules/probe-points/probe-points.service.ts:139` |
| `ReduceDomainService.map(…)` | 1 | `ReduceDomainService.placeAxis` | `projects/sempientor/sempientor-core/src/modules/similar-senses/modules/survey-semantic/modules/reduce-domain/reduce-domain.service.ts:77` |
| `ReduceDomainService.map(…)` | 1 | `ReduceDomainService.map(…)` | `projects/sempientor/sempientor-core/src/modules/similar-senses/modules/survey-semantic/modules/reduce-domain/reduce-domain.service.ts:89` |
| `ReduceDomainService.map(…)` | 1 | `PlaceAxesService.coordinateOf` | `projects/sempientor/sempientor-core/src/modules/similar-senses/modules/survey-semantic/modules/reduce-domain/reduce-domain.service.ts:94` |
| `SurveySemanticService.boundsOf` | 1 | `SurveySemanticService.map(…)` | `projects/sempientor/sempientor-core/src/modules/similar-senses/modules/survey-semantic/survey-semantic.service.ts:58` |
| `SurveySemanticService.cellKey` | 1 | `SurveySemanticService.map(…)` | `projects/sempientor/sempientor-core/src/modules/similar-senses/modules/survey-semantic/survey-semantic.service.ts:77` |
| `SurveySemanticService.map(…)` | 1 | `SurveySemanticService.cellKey` | `projects/sempientor/sempientor-core/src/modules/similar-senses/modules/survey-semantic/survey-semantic.service.ts:168` |
| `SurveySemanticService.map(…)` | 1 | `SurveySemanticService.map(…)` | `projects/sempientor/sempientor-core/src/modules/similar-senses/modules/survey-semantic/survey-semantic.service.ts:196` |
| `SurveySemanticService.occupiedCells` | 1 | `SurveySemanticService.map(…)` | `projects/sempientor/sempientor-core/src/modules/similar-senses/modules/survey-semantic/survey-semantic.service.ts:211` |
| `SurveySemanticService.map(…)` | 1 | `SurveySemanticService.binIndex` | `projects/sempientor/sempientor-core/src/modules/similar-senses/modules/survey-semantic/survey-semantic.service.ts:218` |
| `SurveySemanticService.binAxes` | 1 | `SurveySemanticService.map(…)` | `projects/sempientor/sempientor-core/src/modules/similar-senses/modules/survey-semantic/survey-semantic.service.ts:270` |
| `SurveySemanticService.map(…)` | 1 | `SurveySemanticService.rankedCell` | `projects/sempientor/sempientor-core/src/modules/similar-senses/modules/survey-semantic/survey-semantic.service.ts:330` |
| `LearnPhonotacticsService.toSorted(…)` | 1 | `TranscriptionsService.compareText` | `projects/sempientor/sempientor-core/src/modules/survey-phonotactic/modules/learn-phonotactics/learn-phonotactics.service.ts:127` |
| `LearnPhonotacticsService.withShares` | 1 | `LearnPhonotacticsService.flatMap(…)` | `projects/sempientor/sempientor-core/src/modules/survey-phonotactic/modules/learn-phonotactics/learn-phonotactics.service.ts:134` |
| `LearnPhonotacticsService.learnPhonotactics` | 1 | `LearnPhonotacticsService.transaction(…)` | `projects/sempientor/sempientor-core/src/modules/survey-phonotactic/modules/learn-phonotactics/learn-phonotactics.service.ts:215` |
| `LearnPhonotacticsService.toSorted(…)` | 1 | `TranscriptionsService.compareText` | `projects/sempientor/sempientor-core/src/modules/survey-phonotactic/modules/learn-phonotactics/learn-phonotactics.service.ts:279` |
| `LearnPhonotacticsService.flatMap(…)` | 1 | `LearnPhonotacticsService.segmentRows` | `projects/sempientor/sempientor-core/src/modules/survey-phonotactic/modules/learn-phonotactics/learn-phonotactics.service.ts:283` |
| `SurveyPhonotacticService.readInventory` | 1 | `SurveyPhonotacticService.buildInventory` | `projects/sempientor/sempientor-core/src/modules/survey-phonotactic/survey-phonotactic.service.ts:119` |
| `SurveyPhonotacticService.readOccupants` | 1 | `SurveyPhonotacticService.groupOccupants` | `projects/sempientor/sempientor-core/src/modules/survey-phonotactic/survey-phonotactic.service.ts:134` |
| `SurveyPhonotacticService.runs` | 1 | `SurveyPhonotacticService.grow` | `projects/sempientor/sempientor-core/src/modules/survey-phonotactic/survey-phonotactic.service.ts:156` |
| `SurveyPhonotacticService.sort(…)` | 1 | `TranscriptionsService.compareText` | `projects/sempientor/sempientor-core/src/modules/survey-phonotactic/survey-phonotactic.service.ts:207` |
| `SurveyPhonotacticService.compareGaps` | 1 | `TranscriptionsService.compareText` | `projects/sempientor/sempientor-core/src/modules/survey-phonotactic/survey-phonotactic.service.ts:221` |
| `SurveyPhonotacticService.memoize(…)` | 1 | `SurveyPhonotacticService.runs` | `projects/sempientor/sempientor-core/src/modules/survey-phonotactic/survey-phonotactic.service.ts:252` |
| `SurveyPhonotacticService.toSorted(…)` | 1 | `SurveyPhonotacticService.compareGaps` | `projects/sempientor/sempientor-core/src/modules/survey-phonotactic/survey-phonotactic.service.ts:346` |
| `SurveyPhonotacticService.toSorted(…)` | 1 | `SurveyPhonotacticService.compareGaps` | `projects/sempientor/sempientor-core/src/modules/survey-phonotactic/survey-phonotactic.service.ts:355` |
| `SurveyPhonotacticService.map(…)` | 1 | `SurveyPhonotacticService.wordOf` | `projects/sempientor/sempientor-core/src/modules/survey-phonotactic/survey-phonotactic.service.ts:386` |

</details>
<!-- callidescope:end -->
