<!-- callidescope:start -->

## 🔬 Callidescope

Call stacks traced through `projects/sempientor/sempientor-core`, deepest first. Each frame shows what it takes, what it returns, and what its documentation says.

| Measure | Value |
| --- | --- |
| Callables | 1199 |
| Files | 185 |
| Calls traced | 1389 |
| Call stacks | 131 |
| Deepest stack | 15 |
| Stacks through recursion | 8 |
| Unfollowable calls | 44 |

### Limits

What this project is judged against, as declared in its own `callidescope.config.ts`.

| Limit | Value |
| --- | --- |
| `maximumCallableDepth` | 16 |
| `maximumCallableBreadth` | 8 |

### Call stacks (depth)

**1. `SyntaxService.syntax`** — depth ≥ 15 · exported

```text
🚀 SyntaxService.syntax(input: SyntaxInput): Promise<SyntaxResult> [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/syntax/syntax.service.ts:303]
   ↳ Answers with ranked, commented candidates, or why there are none; a failing model costs only its step.
  └─> SyntaxService.compose(matches: MorphemeMatches, language: string): Promise<SyntaxComposition> [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/syntax/syntax.service.ts:146]
     ↳ Composes with the model judge over the best fitting candidates; if a model step fails, once more with no meaning check,…
    └─> ComposeCandidatesFromMatchesService.compose(…): Promise<ComposedCandidates> [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/syntax/modules/compose-candidates-from-matches/compose-candidates-from-matches.service.ts:424]
       ↳ Composes and screens candidates from the matches, writing nothing; a `ZodError` refuses bad input.
      └─> ComposeCandidatesFromMatchesService.screenMeaning(…): Promise<ComposedCandidate[]> [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/syntax/modules/compose-candidates-from-matches/compose-candidates-from-matches.service.ts:328]
         ↳ Meaning: the nearest senses of other words for the best fitting survivors, up to the check limit, and the judge's…
        └─> ComposeCandidatesFromMatchesService.neighborsOf(…): Promise<(CandidateMeaning & { form: string; })[]> [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/syntax/modules/compose-candidates-from-matches/compose-candidates-from-matches.service.ts:146]
           ↳ Embeds the descriptions and finds each one's nearest senses of other words.
          └─> SimilarSensesService.findSimilar(input: SimilarSensesInput): Promise<SimilarSense[]> [projects/sempientor/sempientor-core/src/modules/similar-senses/similar-senses.service.ts:97]
             ↳ The `count` senses nearest the query by cosine, best first, leaving out a queried sense.
            └─> SimilarSensesService.textToPoint(…): Promise<{ count: number; partOfSpeech?: string | undefined; pool: number; senseId: string; } | { count: number; partOfSpeech?: string | undefined; point: number[]; pool: number; }> [projects/sempientor/sempientor-core/src/modules/similar-senses/similar-senses.service.ts:74]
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

**2. `AssaySurveyService.nextBatch`** — depth ≥ 14 · orphan-root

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
          └─> SimilarSensesService.textToPoint(…): Promise<{ count: number; partOfSpeech?: string | undefined; pool: number; senseId: string; } | { count: number; partOfSpeech?: string | undefined; point: number[]; pool: number; }> [projects/sempientor/sempientor-core/src/modules/similar-senses/similar-senses.service.ts:74]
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

**3. `InduceDefinitionsService.nextBatch`** — depth ≥ 14 · orphan-root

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

<details>
<summary>128 more call stacks</summary>

**4. `RenderSummariesService.renderSummaries`** — depth 13 · exported

```text
🚀 RenderSummariesService.renderSummaries(): Promise<RenderedSummaries> [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/render-summaries/render-summaries.service.ts:210]
   ↳ The index and every survey's summary as files; no survey gives an index that says so.
  └─> RenderSummariesService.summaryFiles(surveys: readonly SurveyCounts[]): RenderedSummaries [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/render-summaries/render-summaries.service.ts:251]
     ↳ The index and one summary per survey, surveys in a stable order that follows no id or time.
    └─> RenderSummariesService.map(…)(…): { name: string; order: string; text: string; survey: SurveyCounts; } [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/render-summaries/render-summaries.service.ts:253]
      └─> RenderSummariesService.fileOf(survey: SurveyCounts): { name: string; order: string; text: string; } [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/render-summaries/render-summaries.service.ts:63]
         ↳ A survey's file name, text and the key that orders it.
        └─> RenderSummariesService.renderSurvey(survey: SurveyCounts): string [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/render-summaries/render-summaries.service.ts:217]
           ↳ The summary of one survey: its identity, its readings by flag, and its review.
          └─> RenderSummariesService.renderParameters(parameters: SurveyCounts["parameters"]): string[] [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/render-summaries/render-summaries.service.ts:159]
             ↳ One `key: value` line per parameter, keys in order, or a line saying there are none.
            └─> RenderSummariesService.map(…)([key, value]: [string, unknown]): string [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/render-summaries/render-summaries.service.ts:167]
              └─> RenderSummariesService.parameterText(value: unknown): string [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/render-summaries/render-summaries.service.ts:104]
                 ↳ A parameter's value as text; an empty string shows as two quotes so the line is not blank.
                └─> RenderSummariesService.canonicalJson(value: unknown): string (cycle) [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/render-summaries/render-summaries.service.ts:191]
                   ↳ The value as JSON with every object's keys in order, so equal values give equal text.
                  └─> RenderSummariesService.map(…)(item: unknown): string (cycle) [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/render-summaries/render-summaries.service.ts:193]
                    └─> RenderSummariesService.map(…)([key, item]: [string, unknown]): string (cycle) [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/render-summaries/render-summaries.service.ts:200]
                      └─> RenderSummariesService.toSorted(…)([a]: [string, unknown], [b]: [string, unknown]): number [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/render-summaries/render-summaries.service.ts:198]
                        └─> RenderSummariesService.compare(a: string, b: string): number [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/render-summaries/render-summaries.service.ts:54]
                           ↳ Strings in code unit order, so the result never follows a locale.
```

**5. `SemantService.semant`** — depth ≥ 13 · exported

```text
🚀 SemantService.semant(input: SemantInput): Promise<SemantResult> [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/semant/semant.service.ts:196]
   ↳ Answers from the dictionary if the word is attested and it is wanted, else infers from its morphemes, and records the…
  └─> SemantService.answer(request: SemantRequest): Promise<SemantResult> [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/semant/semant.service.ts:56]
     ↳ The answer to a parsed request: the dictionary's, else an inference from its readings, else none.
    └─> MorphemizeWordService.morphemizeWord(input: MorphemizeWordInput): Promise<MorphemizedWord> [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/semant/modules/morphemize-word/morphemize-word.service.ts:304]
       ↳ Reads the word as its best legal sequences with every morpheme's senses.
      └─> MorphemizeWordService.transaction(…)(…): Promise<{ attested: boolean; attestedSenses: WordSense[]; language: string; sequences: MorphemeSequence[]; sequencesFound: number; truncated: boolean; word: string; }> [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/semant/modules/morphemize-word/morphemize-word.service.ts:307]
        └─> MorphemizeWordService.findSequences(…): Promise<PlainSequence[]> [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/semant/modules/morphemize-word/morphemize-word.service.ts:56]
           ↳ Every sequence the word has: those etymology states and those that spell it.
          └─> MorphemizeWordService.segmentedSequences(…): Promise<PlainSequence[]> [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/semant/modules/morphemize-word/morphemize-word.service.ts:199]
             ↳ The word read as a root with affixes peeled off it, for each root the lexicon holds.
            └─> MorphemizeWordService.splitWord(word: string, affixes: readonly Affix[], maximumAffixes: number): Split[] [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/semant/modules/morphemize-word/morphemize-word.service.ts:410]
               ↳ Every way to peel up to `maximumAffixes` known affixes off the word.
              └─> MorphemizeWordService.peelSuffixes(rest: string, suffixes: readonly Affix[], budget: number): [Affix[], string][] (cycle) [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/semant/modules/morphemize-word/morphemize-word.service.ts:151]
                 ↳ Every chain of suffixes from the right edge, in word order, with the root left.
                └─> MorphemizeWordService.flatMap(…)(this: undefined, suffix: Affix): [Affix[], string][] (cycle) [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/semant/modules/morphemize-word/morphemize-word.service.ts:163]
                  └─> MorphemizeWordService.flatMap(…)(this: undefined, base: string): [Affix[], string][] (cycle) [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/semant/modules/morphemize-word/morphemize-word.service.ts:164]
                    └─> MorphemizeWordService.restoredBases(form: string, suffix: Affix): string[] [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/semant/modules/morphemize-word/morphemize-word.service.ts:185]
                       ↳ The bases that give `form` when the suffix is adjoined, by the same spelling rules.
                      └─> MorphemizeWordService.filter(…)(base: string): boolean [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/semant/modules/morphemize-word/morphemize-word.service.ts:194]
                        └─> ComposeReadingsService.adjoin(base: string, affix: string, kind: "prefix" | "suffix"): string [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/compose-readings/compose-readings.service.ts:71]
                           ↳ Joins an affix to a base, dropping a silent e or turning y to i.
```

**6. `ComposeCandidatesFromMatchesService.compose`** — depth ≥ 13 · exported

```text
🚀 ComposeCandidatesFromMatchesService.compose(…): Promise<ComposedCandidates> [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/syntax/modules/compose-candidates-from-matches/compose-candidates-from-matches.service.ts:424]
   ↳ Composes and screens candidates from the matches, writing nothing; a `ZodError` refuses bad input.
  └─> ComposeCandidatesFromMatchesService.screenMeaning(…): Promise<ComposedCandidate[]> [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/syntax/modules/compose-candidates-from-matches/compose-candidates-from-matches.service.ts:328]
     ↳ Meaning: the nearest senses of other words for the best fitting survivors, up to the check limit, and the judge's…
    └─> ComposeCandidatesFromMatchesService.neighborsOf(…): Promise<(CandidateMeaning & { form: string; })[]> [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/syntax/modules/compose-candidates-from-matches/compose-candidates-from-matches.service.ts:146]
       ↳ Embeds the descriptions and finds each one's nearest senses of other words.
      └─> SimilarSensesService.findSimilar(input: SimilarSensesInput): Promise<SimilarSense[]> [projects/sempientor/sempientor-core/src/modules/similar-senses/similar-senses.service.ts:97]
         ↳ The `count` senses nearest the query by cosine, best first, leaving out a queried sense.
        └─> SimilarSensesService.textToPoint(…): Promise<{ count: number; partOfSpeech?: string | undefined; pool: number; senseId: string; } | { count: number; partOfSpeech?: string | undefined; point: number[]; pool: number; }> [projects/sempientor/sempientor-core/src/modules/similar-senses/similar-senses.service.ts:74]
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

**7. `IngestionService.ingestFile`** — depth ≥ 13 · exported

```text
🚀 IngestionService.ingestFile(file: string, { batchSize }?: IngestionOptions): Promise<IngestionSummary> [projects/sempientor/sempientor-core/src/modules/core/modules/ingestion/ingestion.service.ts:235]
   ↳ Ingests a local snapshot after the lines already saved, skipping blank, malformed and non-English lines.
  └─> FileImportService.importFile(…): Promise<Record<Count, number>> [projects/sempientor/sempientor-core/src/modules/core/modules/file-import/file-import.service.ts:33]
     ↳ Imports a local file after the lines already saved; a changed file starts afresh.
    └─> GraphRunsService.runFile(…): Promise<RunFileOutcome<Result>> [projects/common/inference/src/modules/graph-runs/graph-runs.service.ts:273]
       ↳ Runs a command over a file's lines, a batch per checkpoint, resuming at the last byte offset.
      └─> GraphRunsService.run(…): Promise<GraphRunOutcome<State>> [projects/common/inference/src/modules/graph-runs/graph-runs.service.ts:220]
         ↳ One invocation: resumes or starts the thread with a fresh `budget`, stopping unfinished when the budget or daily quota…
        └─> GraphRunsService.resumeOrStart({ arguments: input, command, }: GraphRunKey): Promise<GraphRun> [projects/common/inference/src/modules/graph-runs/graph-runs.service.ts:195]
           ↳ The newest unfinished thread of this command and arguments, else a new thread.
          └─> ThreadService.listThreads(options: ListThreadsOptions): Promise<ThreadSummary[]> [projects/common/inference/src/modules/thread/thread.service.ts:182]
             ↳ Threads whose metadata contains `metadata`, newest first.
            └─> ThreadService.map(…)(row: ThreadRow): Promise<ThreadSummary> [projects/common/inference/src/modules/thread/thread.service.ts:185]
              └─> ThreadService.summarize(row: ThreadRow): Promise<ThreadSummary> [projects/common/inference/src/modules/thread/thread.service.ts:71]
                 ↳ A row with its newest checkpoint's status and state.
                └─> CheckpointerService.saver(): Promise<PostgresSaver> [projects/common/inference/src/modules/checkpointer/checkpointer.service.ts:202]
                   ↳ The saver, set up on the first call.
                  └─> CheckpointerService.open(): Promise<PostgresSaver> [projects/common/inference/src/modules/checkpointer/checkpointer.service.ts:103]
                     ↳ Connects the saver and creates its tables; a failed setup closes the connection again.
                    └─> CheckpointerService.connection(): PostgresConnection [projects/common/inference/src/modules/checkpointer/checkpointer.service.ts:162]
                       ↳ Where the project's database is, read from its `<PROJECT>_POSTGRES_*` variables.
                      └─> postgresConnection({ environment, project, }: PostgresConnectionSource): PostgresConnection [projects/common/persistence/src/modules/postgresql/modules/postgresql-connection/postgresql-connection.utilities.ts:103]
                         ↳ The connection a project's prefixed variables describe, defaulted the way `postgresEnvironmentSchema` defaults them.
                        └─> postgresEnvironmentKey(project: string, field: PostgresConnectionField): string [projects/common/persistence/src/modules/postgresql/modules/postgresql-connection/postgresql-connection.utilities.ts:166]
                           ↳ The variable a project reads `field` from, such as `LEXICO_POSTGRES_DATABASE`.
```

**8. `MorphemizeService.morphemizeFile`** — depth ≥ 13 · exported

```text
🚀 MorphemizeService.morphemizeFile(file: string, { batchSize }?: MorphemizeOptions): Promise<MorphemizeSummary> [projects/sempientor/sempientor-core/src/modules/core/modules/morphemize/morphemize.service.ts:260]
   ↳ Morphemizes a local snapshot after the lines already saved, skipping blank, malformed and non-English ones.
  └─> FileImportService.importFile(…): Promise<Record<Count, number>> [projects/sempientor/sempientor-core/src/modules/core/modules/file-import/file-import.service.ts:33]
     ↳ Imports a local file after the lines already saved; a changed file starts afresh.
    └─> GraphRunsService.runFile(…): Promise<RunFileOutcome<Result>> [projects/common/inference/src/modules/graph-runs/graph-runs.service.ts:273]
       ↳ Runs a command over a file's lines, a batch per checkpoint, resuming at the last byte offset.
      └─> GraphRunsService.run(…): Promise<GraphRunOutcome<State>> [projects/common/inference/src/modules/graph-runs/graph-runs.service.ts:220]
         ↳ One invocation: resumes or starts the thread with a fresh `budget`, stopping unfinished when the budget or daily quota…
        └─> GraphRunsService.resumeOrStart({ arguments: input, command, }: GraphRunKey): Promise<GraphRun> [projects/common/inference/src/modules/graph-runs/graph-runs.service.ts:195]
           ↳ The newest unfinished thread of this command and arguments, else a new thread.
          └─> ThreadService.listThreads(options: ListThreadsOptions): Promise<ThreadSummary[]> [projects/common/inference/src/modules/thread/thread.service.ts:182]
             ↳ Threads whose metadata contains `metadata`, newest first.
            └─> ThreadService.map(…)(row: ThreadRow): Promise<ThreadSummary> [projects/common/inference/src/modules/thread/thread.service.ts:185]
              └─> ThreadService.summarize(row: ThreadRow): Promise<ThreadSummary> [projects/common/inference/src/modules/thread/thread.service.ts:71]
                 ↳ A row with its newest checkpoint's status and state.
                └─> CheckpointerService.saver(): Promise<PostgresSaver> [projects/common/inference/src/modules/checkpointer/checkpointer.service.ts:202]
                   ↳ The saver, set up on the first call.
                  └─> CheckpointerService.open(): Promise<PostgresSaver> [projects/common/inference/src/modules/checkpointer/checkpointer.service.ts:103]
                     ↳ Connects the saver and creates its tables; a failed setup closes the connection again.
                    └─> CheckpointerService.connection(): PostgresConnection [projects/common/inference/src/modules/checkpointer/checkpointer.service.ts:162]
                       ↳ Where the project's database is, read from its `<PROJECT>_POSTGRES_*` variables.
                      └─> postgresConnection({ environment, project, }: PostgresConnectionSource): PostgresConnection [projects/common/persistence/src/modules/postgresql/modules/postgresql-connection/postgresql-connection.utilities.ts:103]
                         ↳ The connection a project's prefixed variables describe, defaulted the way `postgresEnvironmentSchema` defaults them.
                        └─> postgresEnvironmentKey(project: string, field: PostgresConnectionField): string [projects/common/persistence/src/modules/postgresql/modules/postgresql-connection/postgresql-connection.utilities.ts:166]
                           ↳ The variable a project reads `field` from, such as `LEXICO_POSTGRES_DATABASE`.
```

**9. `PronunciationBackfillService.backfillFile`** — depth ≥ 13 · exported

```text
🚀 PronunciationBackfillService.backfillFile(…): Promise<PronunciationBackfillSummary> [projects/sempientor/sempientor-core/src/modules/core/modules/pronunciation-backfill/pronunciation-backfill.service.ts:289]
   ↳ Backfills from a local dictionary file after the lines already saved, skipping comments and counting malformed lines.
  └─> FileImportService.importFile(…): Promise<Record<Count, number>> [projects/sempientor/sempientor-core/src/modules/core/modules/file-import/file-import.service.ts:33]
     ↳ Imports a local file after the lines already saved; a changed file starts afresh.
    └─> GraphRunsService.runFile(…): Promise<RunFileOutcome<Result>> [projects/common/inference/src/modules/graph-runs/graph-runs.service.ts:273]
       ↳ Runs a command over a file's lines, a batch per checkpoint, resuming at the last byte offset.
      └─> GraphRunsService.run(…): Promise<GraphRunOutcome<State>> [projects/common/inference/src/modules/graph-runs/graph-runs.service.ts:220]
         ↳ One invocation: resumes or starts the thread with a fresh `budget`, stopping unfinished when the budget or daily quota…
        └─> GraphRunsService.resumeOrStart({ arguments: input, command, }: GraphRunKey): Promise<GraphRun> [projects/common/inference/src/modules/graph-runs/graph-runs.service.ts:195]
           ↳ The newest unfinished thread of this command and arguments, else a new thread.
          └─> ThreadService.listThreads(options: ListThreadsOptions): Promise<ThreadSummary[]> [projects/common/inference/src/modules/thread/thread.service.ts:182]
             ↳ Threads whose metadata contains `metadata`, newest first.
            └─> ThreadService.map(…)(row: ThreadRow): Promise<ThreadSummary> [projects/common/inference/src/modules/thread/thread.service.ts:185]
              └─> ThreadService.summarize(row: ThreadRow): Promise<ThreadSummary> [projects/common/inference/src/modules/thread/thread.service.ts:71]
                 ↳ A row with its newest checkpoint's status and state.
                └─> CheckpointerService.saver(): Promise<PostgresSaver> [projects/common/inference/src/modules/checkpointer/checkpointer.service.ts:202]
                   ↳ The saver, set up on the first call.
                  └─> CheckpointerService.open(): Promise<PostgresSaver> [projects/common/inference/src/modules/checkpointer/checkpointer.service.ts:103]
                     ↳ Connects the saver and creates its tables; a failed setup closes the connection again.
                    └─> CheckpointerService.connection(): PostgresConnection [projects/common/inference/src/modules/checkpointer/checkpointer.service.ts:162]
                       ↳ Where the project's database is, read from its `<PROJECT>_POSTGRES_*` variables.
                      └─> postgresConnection({ environment, project, }: PostgresConnectionSource): PostgresConnection [projects/common/persistence/src/modules/postgresql/modules/postgresql-connection/postgresql-connection.utilities.ts:103]
                         ↳ The connection a project's prefixed variables describe, defaulted the way `postgresEnvironmentSchema` defaults them.
                        └─> postgresEnvironmentKey(project: string, field: PostgresConnectionField): string [projects/common/persistence/src/modules/postgresql/modules/postgresql-connection/postgresql-connection.utilities.ts:166]
                           ↳ The variable a project reads `field` from, such as `LEXICO_POSTGRES_DATABASE`.
```

**10. `LoadFrequenciesService.loadFrequenciesFile`** — depth ≥ 13 · exported

```text
🚀 LoadFrequenciesService.loadFrequenciesFile(…): Promise<LoadFrequenciesSummary> [projects/sempientor/sempientor-core/src/modules/core/modules/ingestion/modules/load-frequencies/load-frequencies.service.ts:78]
   ↳ Loads a local corpus file after the lines already saved, skipping blank and malformed ones.
  └─> FileImportService.importFile(…): Promise<Record<Count, number>> [projects/sempientor/sempientor-core/src/modules/core/modules/file-import/file-import.service.ts:33]
     ↳ Imports a local file after the lines already saved; a changed file starts afresh.
    └─> GraphRunsService.runFile(…): Promise<RunFileOutcome<Result>> [projects/common/inference/src/modules/graph-runs/graph-runs.service.ts:273]
       ↳ Runs a command over a file's lines, a batch per checkpoint, resuming at the last byte offset.
      └─> GraphRunsService.run(…): Promise<GraphRunOutcome<State>> [projects/common/inference/src/modules/graph-runs/graph-runs.service.ts:220]
         ↳ One invocation: resumes or starts the thread with a fresh `budget`, stopping unfinished when the budget or daily quota…
        └─> GraphRunsService.resumeOrStart({ arguments: input, command, }: GraphRunKey): Promise<GraphRun> [projects/common/inference/src/modules/graph-runs/graph-runs.service.ts:195]
           ↳ The newest unfinished thread of this command and arguments, else a new thread.
          └─> ThreadService.listThreads(options: ListThreadsOptions): Promise<ThreadSummary[]> [projects/common/inference/src/modules/thread/thread.service.ts:182]
             ↳ Threads whose metadata contains `metadata`, newest first.
            └─> ThreadService.map(…)(row: ThreadRow): Promise<ThreadSummary> [projects/common/inference/src/modules/thread/thread.service.ts:185]
              └─> ThreadService.summarize(row: ThreadRow): Promise<ThreadSummary> [projects/common/inference/src/modules/thread/thread.service.ts:71]
                 ↳ A row with its newest checkpoint's status and state.
                └─> CheckpointerService.saver(): Promise<PostgresSaver> [projects/common/inference/src/modules/checkpointer/checkpointer.service.ts:202]
                   ↳ The saver, set up on the first call.
                  └─> CheckpointerService.open(): Promise<PostgresSaver> [projects/common/inference/src/modules/checkpointer/checkpointer.service.ts:103]
                     ↳ Connects the saver and creates its tables; a failed setup closes the connection again.
                    └─> CheckpointerService.connection(): PostgresConnection [projects/common/inference/src/modules/checkpointer/checkpointer.service.ts:162]
                       ↳ Where the project's database is, read from its `<PROJECT>_POSTGRES_*` variables.
                      └─> postgresConnection({ environment, project, }: PostgresConnectionSource): PostgresConnection [projects/common/persistence/src/modules/postgresql/modules/postgresql-connection/postgresql-connection.utilities.ts:103]
                         ↳ The connection a project's prefixed variables describe, defaulted the way `postgresEnvironmentSchema` defaults them.
                        └─> postgresEnvironmentKey(project: string, field: PostgresConnectionField): string [projects/common/persistence/src/modules/postgresql/modules/postgresql-connection/postgresql-connection.utilities.ts:166]
                           ↳ The variable a project reads `field` from, such as `LEXICO_POSTGRES_DATABASE`.
```

**11. `RenderSummariesService.summaryFiles`** — depth 12 · exported

```text
🚀 RenderSummariesService.summaryFiles(surveys: readonly SurveyCounts[]): RenderedSummaries [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/render-summaries/render-summaries.service.ts:251]
   ↳ The index and one summary per survey, surveys in a stable order that follows no id or time.
  └─> RenderSummariesService.map(…)(…): { name: string; order: string; text: string; survey: SurveyCounts; } [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/render-summaries/render-summaries.service.ts:253]
    └─> RenderSummariesService.fileOf(survey: SurveyCounts): { name: string; order: string; text: string; } [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/render-summaries/render-summaries.service.ts:63]
       ↳ A survey's file name, text and the key that orders it.
      └─> RenderSummariesService.renderSurvey(survey: SurveyCounts): string [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/render-summaries/render-summaries.service.ts:217]
         ↳ The summary of one survey: its identity, its readings by flag, and its review.
        └─> RenderSummariesService.renderParameters(parameters: SurveyCounts["parameters"]): string[] [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/render-summaries/render-summaries.service.ts:159]
           ↳ One `key: value` line per parameter, keys in order, or a line saying there are none.
          └─> RenderSummariesService.map(…)([key, value]: [string, unknown]): string [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/render-summaries/render-summaries.service.ts:167]
            └─> RenderSummariesService.parameterText(value: unknown): string [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/render-summaries/render-summaries.service.ts:104]
               ↳ A parameter's value as text; an empty string shows as two quotes so the line is not blank.
              └─> RenderSummariesService.canonicalJson(value: unknown): string (cycle) [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/render-summaries/render-summaries.service.ts:191]
                 ↳ The value as JSON with every object's keys in order, so equal values give equal text.
                └─> RenderSummariesService.map(…)(item: unknown): string (cycle) [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/render-summaries/render-summaries.service.ts:193]
                  └─> RenderSummariesService.map(…)([key, item]: [string, unknown]): string (cycle) [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/render-summaries/render-summaries.service.ts:200]
                    └─> RenderSummariesService.toSorted(…)([a]: [string, unknown], [b]: [string, unknown]): number [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/render-summaries/render-summaries.service.ts:198]
                      └─> RenderSummariesService.compare(a: string, b: string): number [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/render-summaries/render-summaries.service.ts:54]
                         ↳ Strings in code unit order, so the result never follows a locale.
```

**12. `MatchMorphemesService.matchMorphemes`** — depth ≥ 12 · exported

```text
🚀 MatchMorphemesService.matchMorphemes(input: MatchMorphemesInput): Promise<MorphemeMatches> [projects/sempientor/sempientor-core/src/modules/similar-senses/modules/match-morphemes/match-morphemes.service.ts:141]
   ↳ The root and affix morphemes nearest the description, best first, one best sense each.
  └─> MatchMorphemesService.matchRoots(…): Promise<MatchedRoot[]> [projects/sempientor/sempientor-core/src/modules/similar-senses/modules/match-morphemes/match-morphemes.service.ts:103]
     ↳ The best root morphemes among the senses nearest the point.
    └─> SimilarSensesService.findSimilar(input: SimilarSensesInput): Promise<SimilarSense[]> [projects/sempientor/sempientor-core/src/modules/similar-senses/similar-senses.service.ts:97]
       ↳ The `count` senses nearest the query by cosine, best first, leaving out a queried sense.
      └─> SimilarSensesService.textToPoint(…): Promise<{ count: number; partOfSpeech?: string | undefined; pool: number; senseId: string; } | { count: number; partOfSpeech?: string | undefined; point: number[]; pool: number; }> [projects/sempientor/sempientor-core/src/modules/similar-senses/similar-senses.service.ts:74]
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

**13. `ClusterAffixSensesService.planMorpheme`** — depth 12 · exported

```text
🚀 ClusterAffixSensesService.planMorpheme(morpheme: MorphemeReference, input: Checked): Promise<MorphemePlan> [projects/sempientor/sempientor-core/src/modules/induce-definitions/modules/cluster-affix-senses/cluster-affix-senses.service.ts:346]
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

**14. `RetrievalQualityService.evaluateFile`** — depth ≥ 12 · exported

```text
🚀 RetrievalQualityService.evaluateFile(file: string): Promise<QualityReport> [projects/sempientor/sempientor-core/src/modules/model/modules/retrieval-quality/retrieval-quality.service.ts:273]
   ↳ Reads a frozen sample file and evaluates it.
  └─> RetrievalQualityService.evaluate(sample: QualitySample): Promise<QualityReport> [projects/sempientor/sempientor-core/src/modules/model/modules/retrieval-quality/retrieval-quality.service.ts:243]
     ↳ Embeds the sample and scores exact and funnel search over its queries.
    └─> RetrievalQualityService.embedSample(sample: QualitySample): Promise<number[][]> [projects/sempientor/sempientor-core/src/modules/model/modules/retrieval-quality/retrieval-quality.service.ts:97]
       ↳ Embeds each sense's document, then each query's gloss, in that order.
      └─> RetrievalQualityService.embedAll(texts: string[]): Promise<number[][]> [projects/sempientor/sempientor-core/src/modules/model/modules/retrieval-quality/retrieval-quality.service.ts:81]
         ↳ Embeds the texts in slices of at most 500, in order.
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

**15. `RetrievalQualityService.evaluateLexicon`** — depth ≥ 12 · exported

```text
🚀 RetrievalQualityService.evaluateLexicon(file: string): Promise<QualityReport> [projects/sempientor/sempientor-core/src/modules/model/modules/retrieval-quality/retrieval-quality.service.ts:280]
   ↳ Reads a lexicon file and evaluates the sample it yields.
  └─> RetrievalQualityService.evaluate(sample: QualitySample): Promise<QualityReport> [projects/sempientor/sempientor-core/src/modules/model/modules/retrieval-quality/retrieval-quality.service.ts:243]
     ↳ Embeds the sample and scores exact and funnel search over its queries.
    └─> RetrievalQualityService.embedSample(sample: QualitySample): Promise<number[][]> [projects/sempientor/sempientor-core/src/modules/model/modules/retrieval-quality/retrieval-quality.service.ts:97]
       ↳ Embeds each sense's document, then each query's gloss, in that order.
      └─> RetrievalQualityService.embedAll(texts: string[]): Promise<number[][]> [projects/sempientor/sempientor-core/src/modules/model/modules/retrieval-quality/retrieval-quality.service.ts:81]
         ↳ Embeds the texts in slices of at most 500, in order.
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

**16. `SurveySemanticService.surveySemantic`** — depth ≥ 12 · exported

```text
🚀 SurveySemanticService.surveySemantic(input: SurveySemanticInput): Promise<SurveySemanticSummary> [projects/sempientor/sempientor-core/src/modules/similar-senses/modules/survey-semantic/survey-semantic.service.ts:340]
   ↳ Records the empty cells of the reduced domain, up to the limit, and returns the counts; reruns add only cells not yet…
  └─> ReduceDomainService.reduceDomain(input: ReduceDomainInput): Promise<ReducedSubspace> [projects/sempientor/sempientor-core/src/modules/similar-senses/modules/survey-semantic/modules/reduce-domain/reduce-domain.service.ts:73]
     ↳ The senses nearest the seeds, placed on the named axes, with a summary per axis.
    └─> SimilarSensesService.findSimilar(input: SimilarSensesInput): Promise<SimilarSense[]> [projects/sempientor/sempientor-core/src/modules/similar-senses/similar-senses.service.ts:97]
       ↳ The `count` senses nearest the query by cosine, best first, leaving out a queried sense.
      └─> SimilarSensesService.textToPoint(…): Promise<{ count: number; partOfSpeech?: string | undefined; pool: number; senseId: string; } | { count: number; partOfSpeech?: string | undefined; point: number[]; pool: number; }> [projects/sempientor/sempientor-core/src/modules/similar-senses/similar-senses.service.ts:74]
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

**17. `AssaySurveyService.assaySurvey`** — depth ≥ 11 · exported

```text
🚀 AssaySurveyService.assaySurvey(input: AssaySurveyInput): Promise<AssaySurveySummary> [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/assay-survey/assay-survey.service.ts:182]
   ↳ Runs the survey's assay from where its last run stopped; a quota or budget stop is no error.
  └─> GraphRunsService.run(…): Promise<GraphRunOutcome<State>> [projects/common/inference/src/modules/graph-runs/graph-runs.service.ts:220]
     ↳ One invocation: resumes or starts the thread with a fresh `budget`, stopping unfinished when the budget or daily quota…
    └─> GraphRunsService.resumeOrStart({ arguments: input, command, }: GraphRunKey): Promise<GraphRun> [projects/common/inference/src/modules/graph-runs/graph-runs.service.ts:195]
       ↳ The newest unfinished thread of this command and arguments, else a new thread.
      └─> ThreadService.listThreads(options: ListThreadsOptions): Promise<ThreadSummary[]> [projects/common/inference/src/modules/thread/thread.service.ts:182]
         ↳ Threads whose metadata contains `metadata`, newest first.
        └─> ThreadService.map(…)(row: ThreadRow): Promise<ThreadSummary> [projects/common/inference/src/modules/thread/thread.service.ts:185]
          └─> ThreadService.summarize(row: ThreadRow): Promise<ThreadSummary> [projects/common/inference/src/modules/thread/thread.service.ts:71]
             ↳ A row with its newest checkpoint's status and state.
            └─> CheckpointerService.saver(): Promise<PostgresSaver> [projects/common/inference/src/modules/checkpointer/checkpointer.service.ts:202]
               ↳ The saver, set up on the first call.
              └─> CheckpointerService.open(): Promise<PostgresSaver> [projects/common/inference/src/modules/checkpointer/checkpointer.service.ts:103]
                 ↳ Connects the saver and creates its tables; a failed setup closes the connection again.
                └─> CheckpointerService.connection(): PostgresConnection [projects/common/inference/src/modules/checkpointer/checkpointer.service.ts:162]
                   ↳ Where the project's database is, read from its `<PROJECT>_POSTGRES_*` variables.
                  └─> postgresConnection({ environment, project, }: PostgresConnectionSource): PostgresConnection [projects/common/persistence/src/modules/postgresql/modules/postgresql-connection/postgresql-connection.utilities.ts:103]
                     ↳ The connection a project's prefixed variables describe, defaulted the way `postgresEnvironmentSchema` defaults them.
                    └─> postgresEnvironmentKey(project: string, field: PostgresConnectionField): string [projects/common/persistence/src/modules/postgresql/modules/postgresql-connection/postgresql-connection.utilities.ts:166]
                       ↳ The variable a project reads `field` from, such as `LEXICO_POSTGRES_DATABASE`.
```

**18. `DefineCoinagesService.defineCoinages`** — depth ≥ 11 · exported

```text
🚀 DefineCoinagesService.defineCoinages(input: DefineCoinagesInput): Promise<DefineCoinagesSummary> [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/define-coinages/define-coinages.service.ts:228]
   ↳ Writes definitions for approved readings from where the last run of the same arguments stopped; a quota or budget stop…
  └─> GraphRunsService.run(…): Promise<GraphRunOutcome<State>> [projects/common/inference/src/modules/graph-runs/graph-runs.service.ts:220]
     ↳ One invocation: resumes or starts the thread with a fresh `budget`, stopping unfinished when the budget or daily quota…
    └─> GraphRunsService.resumeOrStart({ arguments: input, command, }: GraphRunKey): Promise<GraphRun> [projects/common/inference/src/modules/graph-runs/graph-runs.service.ts:195]
       ↳ The newest unfinished thread of this command and arguments, else a new thread.
      └─> ThreadService.listThreads(options: ListThreadsOptions): Promise<ThreadSummary[]> [projects/common/inference/src/modules/thread/thread.service.ts:182]
         ↳ Threads whose metadata contains `metadata`, newest first.
        └─> ThreadService.map(…)(row: ThreadRow): Promise<ThreadSummary> [projects/common/inference/src/modules/thread/thread.service.ts:185]
          └─> ThreadService.summarize(row: ThreadRow): Promise<ThreadSummary> [projects/common/inference/src/modules/thread/thread.service.ts:71]
             ↳ A row with its newest checkpoint's status and state.
            └─> CheckpointerService.saver(): Promise<PostgresSaver> [projects/common/inference/src/modules/checkpointer/checkpointer.service.ts:202]
               ↳ The saver, set up on the first call.
              └─> CheckpointerService.open(): Promise<PostgresSaver> [projects/common/inference/src/modules/checkpointer/checkpointer.service.ts:103]
                 ↳ Connects the saver and creates its tables; a failed setup closes the connection again.
                └─> CheckpointerService.connection(): PostgresConnection [projects/common/inference/src/modules/checkpointer/checkpointer.service.ts:162]
                   ↳ Where the project's database is, read from its `<PROJECT>_POSTGRES_*` variables.
                  └─> postgresConnection({ environment, project, }: PostgresConnectionSource): PostgresConnection [projects/common/persistence/src/modules/postgresql/modules/postgresql-connection/postgresql-connection.utilities.ts:103]
                     ↳ The connection a project's prefixed variables describe, defaulted the way `postgresEnvironmentSchema` defaults them.
                    └─> postgresEnvironmentKey(project: string, field: PostgresConnectionField): string [projects/common/persistence/src/modules/postgresql/modules/postgresql-connection/postgresql-connection.utilities.ts:166]
                       ↳ The variable a project reads `field` from, such as `LEXICO_POSTGRES_DATABASE`.
```

**19. `RenderDictionaryService.renderDictionary`** — depth 11 · exported

```text
🚀 RenderDictionaryService.renderDictionary(): Promise<RenderedDictionary> [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/render-dictionary/render-dictionary.service.ts:174]
   ↳ The dictionary text and its counts; an empty dictionary says so.
  └─> RenderDictionaryService.dictionaryText(headwords: readonly DictionaryHeadword[], coinages: number): string [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/render-dictionary/render-dictionary.service.ts:117]
     ↳ The dictionary: a title, a note, the counts, then one section per headword in the order given.
    └─> RenderDictionaryService.flatMap(…)(this: undefined, headword: DictionaryHeadword): string[] [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/render-dictionary/render-dictionary.service.ts:138]
      └─> RenderDictionaryService.renderHeadword({ form, senses }: DictionaryHeadword): string[] [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/render-dictionary/render-dictionary.service.ts:190]
         ↳ One word's section: its heading, then each sense, numbered when there are several.
        └─> RenderDictionaryService.flatMap(…)(this: undefined, sense: DictionarySense, index: number): string[] [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/render-dictionary/render-dictionary.service.ts:194]
          └─> RenderDictionaryService.renderSense({ definition, parts }: DictionarySense, number: number | undefined): string[] [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/render-dictionary/render-dictionary.service.ts:74]
             ↳ A definition, numbered when `number` is given, then its derivation.
            └─> RenderDictionaryService.derivation(parts: readonly PartRow[]): string[] [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/render-dictionary/render-dictionary.service.ts:52]
               ↳ The derivation lines of a sense, one per part.
              └─> RenderDictionaryService.map(…)(part: PartRow): string [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/render-dictionary/render-dictionary.service.ts:53]
                └─> RenderDictionaryService.renderPart({ definition, form, glosses, kind }: PartRow): string [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/render-dictionary/render-dictionary.service.ts:57]
                   ↳ A morpheme as `form (kind): what describes it`, the description only if there is one.
                  └─> RenderDictionaryService.map(…)(gloss: string): string [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/render-dictionary/render-dictionary.service.ts:61]
                    └─> EscapeMarkdownService.escapeMarkdown(text: string): string [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/render-dictionary/modules/escape-markdown/escape-markdown.service.ts:21]
                       ↳ The text on one line with Markdown-significant characters escaped, so it cannot open a heading, list, quote, table,…
```

**20. `MorphemizeWordService.morphemizeWord`** — depth 11 · exported

```text
🚀 MorphemizeWordService.morphemizeWord(input: MorphemizeWordInput): Promise<MorphemizedWord> [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/semant/modules/morphemize-word/morphemize-word.service.ts:304]
   ↳ Reads the word as its best legal sequences with every morpheme's senses.
  └─> MorphemizeWordService.transaction(…)(…): Promise<{ attested: boolean; attestedSenses: WordSense[]; language: string; sequences: MorphemeSequence[]; sequencesFound: number; truncated: boolean; word: string; }> [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/semant/modules/morphemize-word/morphemize-word.service.ts:307]
    └─> MorphemizeWordService.findSequences(…): Promise<PlainSequence[]> [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/semant/modules/morphemize-word/morphemize-word.service.ts:56]
       ↳ Every sequence the word has: those etymology states and those that spell it.
      └─> MorphemizeWordService.segmentedSequences(…): Promise<PlainSequence[]> [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/semant/modules/morphemize-word/morphemize-word.service.ts:199]
         ↳ The word read as a root with affixes peeled off it, for each root the lexicon holds.
        └─> MorphemizeWordService.splitWord(word: string, affixes: readonly Affix[], maximumAffixes: number): Split[] [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/semant/modules/morphemize-word/morphemize-word.service.ts:410]
           ↳ Every way to peel up to `maximumAffixes` known affixes off the word.
          └─> MorphemizeWordService.peelSuffixes(rest: string, suffixes: readonly Affix[], budget: number): [Affix[], string][] (cycle) [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/semant/modules/morphemize-word/morphemize-word.service.ts:151]
             ↳ Every chain of suffixes from the right edge, in word order, with the root left.
            └─> MorphemizeWordService.flatMap(…)(this: undefined, suffix: Affix): [Affix[], string][] (cycle) [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/semant/modules/morphemize-word/morphemize-word.service.ts:163]
              └─> MorphemizeWordService.flatMap(…)(this: undefined, base: string): [Affix[], string][] (cycle) [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/semant/modules/morphemize-word/morphemize-word.service.ts:164]
                └─> MorphemizeWordService.restoredBases(form: string, suffix: Affix): string[] [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/semant/modules/morphemize-word/morphemize-word.service.ts:185]
                   ↳ The bases that give `form` when the suffix is adjoined, by the same spelling rules.
                  └─> MorphemizeWordService.filter(…)(base: string): boolean [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/semant/modules/morphemize-word/morphemize-word.service.ts:194]
                    └─> ComposeReadingsService.adjoin(base: string, affix: string, kind: "prefix" | "suffix"): string [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/compose-readings/compose-readings.service.ts:71]
                       ↳ Joins an affix to a base, dropping a silent e or turning y to i.
```

**21. `EmbedSensesService.embedSenses`** — depth ≥ 11 · exported

```text
🚀 EmbedSensesService.embedSenses(input?: EmbedSensesInput): Promise<EmbedSensesSummary> [projects/sempientor/sempientor-core/src/modules/embed-senses/embed-senses.service.ts:132]
   ↳ Embeds up to `limit` senses per call; a spent quota or budget leaves the run unfinished for the next call to resume.
  └─> GraphRunsService.run(…): Promise<GraphRunOutcome<State>> [projects/common/inference/src/modules/graph-runs/graph-runs.service.ts:220]
     ↳ One invocation: resumes or starts the thread with a fresh `budget`, stopping unfinished when the budget or daily quota…
    └─> GraphRunsService.resumeOrStart({ arguments: input, command, }: GraphRunKey): Promise<GraphRun> [projects/common/inference/src/modules/graph-runs/graph-runs.service.ts:195]
       ↳ The newest unfinished thread of this command and arguments, else a new thread.
      └─> ThreadService.listThreads(options: ListThreadsOptions): Promise<ThreadSummary[]> [projects/common/inference/src/modules/thread/thread.service.ts:182]
         ↳ Threads whose metadata contains `metadata`, newest first.
        └─> ThreadService.map(…)(row: ThreadRow): Promise<ThreadSummary> [projects/common/inference/src/modules/thread/thread.service.ts:185]
          └─> ThreadService.summarize(row: ThreadRow): Promise<ThreadSummary> [projects/common/inference/src/modules/thread/thread.service.ts:71]
             ↳ A row with its newest checkpoint's status and state.
            └─> CheckpointerService.saver(): Promise<PostgresSaver> [projects/common/inference/src/modules/checkpointer/checkpointer.service.ts:202]
               ↳ The saver, set up on the first call.
              └─> CheckpointerService.open(): Promise<PostgresSaver> [projects/common/inference/src/modules/checkpointer/checkpointer.service.ts:103]
                 ↳ Connects the saver and creates its tables; a failed setup closes the connection again.
                └─> CheckpointerService.connection(): PostgresConnection [projects/common/inference/src/modules/checkpointer/checkpointer.service.ts:162]
                   ↳ Where the project's database is, read from its `<PROJECT>_POSTGRES_*` variables.
                  └─> postgresConnection({ environment, project, }: PostgresConnectionSource): PostgresConnection [projects/common/persistence/src/modules/postgresql/modules/postgresql-connection/postgresql-connection.utilities.ts:103]
                     ↳ The connection a project's prefixed variables describe, defaulted the way `postgresEnvironmentSchema` defaults them.
                    └─> postgresEnvironmentKey(project: string, field: PostgresConnectionField): string [projects/common/persistence/src/modules/postgresql/modules/postgresql-connection/postgresql-connection.utilities.ts:166]
                       ↳ The variable a project reads `field` from, such as `LEXICO_POSTGRES_DATABASE`.
```

**22. `InduceDefinitionsService.induceDefinitions`** — depth ≥ 11 · exported

```text
🚀 InduceDefinitionsService.induceDefinitions(input?: InduceDefinitionsInput): Promise<InduceDefinitionsSummary> [projects/sempientor/sempientor-core/src/modules/induce-definitions/induce-definitions.service.ts:314]
   ↳ Defines morphemes, most words first, up to `limit` per call.
  └─> GraphRunsService.run(…): Promise<GraphRunOutcome<State>> [projects/common/inference/src/modules/graph-runs/graph-runs.service.ts:220]
     ↳ One invocation: resumes or starts the thread with a fresh `budget`, stopping unfinished when the budget or daily quota…
    └─> GraphRunsService.resumeOrStart({ arguments: input, command, }: GraphRunKey): Promise<GraphRun> [projects/common/inference/src/modules/graph-runs/graph-runs.service.ts:195]
       ↳ The newest unfinished thread of this command and arguments, else a new thread.
      └─> ThreadService.listThreads(options: ListThreadsOptions): Promise<ThreadSummary[]> [projects/common/inference/src/modules/thread/thread.service.ts:182]
         ↳ Threads whose metadata contains `metadata`, newest first.
        └─> ThreadService.map(…)(row: ThreadRow): Promise<ThreadSummary> [projects/common/inference/src/modules/thread/thread.service.ts:185]
          └─> ThreadService.summarize(row: ThreadRow): Promise<ThreadSummary> [projects/common/inference/src/modules/thread/thread.service.ts:71]
             ↳ A row with its newest checkpoint's status and state.
            └─> CheckpointerService.saver(): Promise<PostgresSaver> [projects/common/inference/src/modules/checkpointer/checkpointer.service.ts:202]
               ↳ The saver, set up on the first call.
              └─> CheckpointerService.open(): Promise<PostgresSaver> [projects/common/inference/src/modules/checkpointer/checkpointer.service.ts:103]
                 ↳ Connects the saver and creates its tables; a failed setup closes the connection again.
                └─> CheckpointerService.connection(): PostgresConnection [projects/common/inference/src/modules/checkpointer/checkpointer.service.ts:162]
                   ↳ Where the project's database is, read from its `<PROJECT>_POSTGRES_*` variables.
                  └─> postgresConnection({ environment, project, }: PostgresConnectionSource): PostgresConnection [projects/common/persistence/src/modules/postgresql/modules/postgresql-connection/postgresql-connection.utilities.ts:103]
                     ↳ The connection a project's prefixed variables describe, defaulted the way `postgresEnvironmentSchema` defaults them.
                    └─> postgresEnvironmentKey(project: string, field: PostgresConnectionField): string [projects/common/persistence/src/modules/postgresql/modules/postgresql-connection/postgresql-connection.utilities.ts:166]
                       ↳ The variable a project reads `field` from, such as `LEXICO_POSTGRES_DATABASE`.
```

**23. `RetrievalQualityService.evaluate`** — depth ≥ 11 · exported

```text
🚀 RetrievalQualityService.evaluate(sample: QualitySample): Promise<QualityReport> [projects/sempientor/sempientor-core/src/modules/model/modules/retrieval-quality/retrieval-quality.service.ts:243]
   ↳ Embeds the sample and scores exact and funnel search over its queries.
  └─> RetrievalQualityService.embedSample(sample: QualitySample): Promise<number[][]> [projects/sempientor/sempientor-core/src/modules/model/modules/retrieval-quality/retrieval-quality.service.ts:97]
     ↳ Embeds each sense's document, then each query's gloss, in that order.
    └─> RetrievalQualityService.embedAll(texts: string[]): Promise<number[][]> [projects/sempientor/sempientor-core/src/modules/model/modules/retrieval-quality/retrieval-quality.service.ts:81]
       ↳ Embeds the texts in slices of at most 500, in order.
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

**24. `ProbePointsService.probe`** — depth ≥ 11 · exported

```text
🚀 ProbePointsService.probe(input: ProbePointsInput): Promise<ProbeMatch[]> [projects/sempientor/sempientor-core/src/modules/similar-senses/modules/survey-semantic/modules/reduce-domain/modules/probe-points/probe-points.service.ts:182]
   ↳ The `count` senses nearest the point, closest first, leaving out its operands unless asked.
  └─> SimilarSensesService.findSimilar(input: SimilarSensesInput): Promise<SimilarSense[]> [projects/sempientor/sempientor-core/src/modules/similar-senses/similar-senses.service.ts:97]
     ↳ The `count` senses nearest the query by cosine, best first, leaving out a queried sense.
    └─> SimilarSensesService.textToPoint(…): Promise<{ count: number; partOfSpeech?: string | undefined; pool: number; senseId: string; } | { count: number; partOfSpeech?: string | undefined; point: number[]; pool: number; }> [projects/sempientor/sempientor-core/src/modules/similar-senses/similar-senses.service.ts:74]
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

**25. `ReduceDomainService.reduceDomain`** — depth ≥ 11 · exported

```text
🚀 ReduceDomainService.reduceDomain(input: ReduceDomainInput): Promise<ReducedSubspace> [projects/sempientor/sempientor-core/src/modules/similar-senses/modules/survey-semantic/modules/reduce-domain/reduce-domain.service.ts:73]
   ↳ The senses nearest the seeds, placed on the named axes, with a summary per axis.
  └─> SimilarSensesService.findSimilar(input: SimilarSensesInput): Promise<SimilarSense[]> [projects/sempientor/sempientor-core/src/modules/similar-senses/similar-senses.service.ts:97]
     ↳ The `count` senses nearest the query by cosine, best first, leaving out a queried sense.
    └─> SimilarSensesService.textToPoint(…): Promise<{ count: number; partOfSpeech?: string | undefined; pool: number; senseId: string; } | { count: number; partOfSpeech?: string | undefined; point: number[]; pool: number; }> [projects/sempientor/sempientor-core/src/modules/similar-senses/similar-senses.service.ts:74]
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

**26. `SimilarSensesService.findSimilar`** — depth ≥ 10 · exported

```text
🚀 SimilarSensesService.findSimilar(input: SimilarSensesInput): Promise<SimilarSense[]> [projects/sempientor/sempientor-core/src/modules/similar-senses/similar-senses.service.ts:97]
   ↳ The `count` senses nearest the query by cosine, best first, leaving out a queried sense.
  └─> SimilarSensesService.textToPoint(…): Promise<{ count: number; partOfSpeech?: string | undefined; pool: number; senseId: string; } | { count: number; partOfSpeech?: string | undefined; point: number[]; pool: number; }> [projects/sempientor/sempientor-core/src/modules/similar-senses/similar-senses.service.ts:74]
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

**27. `RenderDictionaryService.dictionaryText`** — depth 10 · exported

```text
🚀 RenderDictionaryService.dictionaryText(headwords: readonly DictionaryHeadword[], coinages: number): string [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/render-dictionary/render-dictionary.service.ts:117]
   ↳ The dictionary: a title, a note, the counts, then one section per headword in the order given.
  └─> RenderDictionaryService.flatMap(…)(this: undefined, headword: DictionaryHeadword): string[] [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/render-dictionary/render-dictionary.service.ts:138]
    └─> RenderDictionaryService.renderHeadword({ form, senses }: DictionaryHeadword): string[] [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/render-dictionary/render-dictionary.service.ts:190]
       ↳ One word's section: its heading, then each sense, numbered when there are several.
      └─> RenderDictionaryService.flatMap(…)(this: undefined, sense: DictionarySense, index: number): string[] [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/render-dictionary/render-dictionary.service.ts:194]
        └─> RenderDictionaryService.renderSense({ definition, parts }: DictionarySense, number: number | undefined): string[] [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/render-dictionary/render-dictionary.service.ts:74]
           ↳ A definition, numbered when `number` is given, then its derivation.
          └─> RenderDictionaryService.derivation(parts: readonly PartRow[]): string[] [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/render-dictionary/render-dictionary.service.ts:52]
             ↳ The derivation lines of a sense, one per part.
            └─> RenderDictionaryService.map(…)(part: PartRow): string [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/render-dictionary/render-dictionary.service.ts:53]
              └─> RenderDictionaryService.renderPart({ definition, form, glosses, kind }: PartRow): string [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/render-dictionary/render-dictionary.service.ts:57]
                 ↳ A morpheme as `form (kind): what describes it`, the description only if there is one.
                └─> RenderDictionaryService.map(…)(gloss: string): string [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/render-dictionary/render-dictionary.service.ts:61]
                  └─> EscapeMarkdownService.escapeMarkdown(text: string): string [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/render-dictionary/modules/escape-markdown/escape-markdown.service.ts:21]
                     ↳ The text on one line with Markdown-significant characters escaped, so it cannot open a heading, list, quote, table,…
```

**28. `DiffAffixSensesService.diffAffixSenses`** — depth 10 · exported

```text
🚀 DiffAffixSensesService.diffAffixSenses(input?: DiffAffixSensesInput): Promise<DiffAffixSensesSummary> [projects/sempientor/sempientor-core/src/modules/induce-definitions/modules/diff-affix-senses/diff-affix-senses.service.ts:128]
   ↳ Diffs the induced senses of each affix against the dictionary's own entries for it.
  └─> DiffAffixSensesService.map(…)(…): AffixDiff [projects/sempientor/sempientor-core/src/modules/induce-definitions/modules/diff-affix-senses/diff-affix-senses.service.ts:157]
    └─> DiffAffixSensesService.diffAffix(…): AffixDiff [projects/sempientor/sempientor-core/src/modules/induce-definitions/modules/diff-affix-senses/diff-affix-senses.service.ts:53]
       ↳ Compares one affix's induced senses with its dictionary glosses.
      └─> DiffAffixSensesService.matchSenses(induced: readonly InducedSense[], glosses: readonly string[]): SenseMatching [projects/sempientor/sempientor-core/src/modules/induce-definitions/modules/diff-affix-senses/diff-affix-senses.service.ts:175]
         ↳ Pairs induced definitions with dictionary glosses, strongest agreement first, each used once; pairs under the threshold…
        └─> DiffAffixSensesService.rankedPairs(…): { gloss: string; glossIndex: number; score: number; sense: InducedSense; }[] [projects/sempientor/sempientor-core/src/modules/induce-definitions/modules/diff-affix-senses/diff-affix-senses.service.ts:84]
           ↳ Every pair that agrees enough, strongest first, ties to the earlier sense and gloss.
          └─> DiffAffixSensesService.flatMap(…)(…): { gloss: string; glossIndex: number; inducedIndex: number; score: number; sense: InducedSense; }[] [projects/sempientor/sempientor-core/src/modules/induce-definitions/modules/diff-affix-senses/diff-affix-senses.service.ts:94]
            └─> DiffAffixSensesService.map(…)(…): { gloss: string; glossIndex: number; inducedIndex: number; score: number; sense: InducedSense; } [projects/sempientor/sempientor-core/src/modules/induce-definitions/modules/diff-affix-senses/diff-affix-senses.service.ts:95]
              └─> DiffAffixSensesService.agreement(first: string, second: string): number [projects/sempientor/sempientor-core/src/modules/induce-definitions/modules/diff-affix-senses/diff-affix-senses.service.ts:115]
                 ↳ The share of all the content words of two texts that both have.
                └─> DiffAffixSensesService.contentWords(text: string): Set<string> [projects/sempientor/sempientor-core/src/modules/induce-definitions/modules/diff-affix-senses/diff-affix-senses.service.ts:42]
                   ↳ The distinct content words of a text, lowercased.
                  └─> DiffAffixSensesService.filter(…)(word: string): boolean [projects/sempientor/sempientor-core/src/modules/induce-definitions/modules/diff-affix-senses/diff-affix-senses.service.ts:47]
```

**29. `DefineCoinagesService.nextBatch`** — depth ≥ 10 · orphan-root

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

**30. `MorphemizeService.commit`** — depth 10 · orphan-root

```text
🚀 MorphemizeService.commit(lines: string[], manager: EntityManager): Promise<MorphemizeSummary> [projects/sempientor/sempientor-core/src/modules/core/modules/morphemize/morphemize.service.ts:267]
  └─> MorphemizeService.commitBatch(lines: string[], manager: EntityManager): Promise<MorphemizeSummary> [projects/sempientor/sempientor-core/src/modules/core/modules/morphemize/morphemize.service.ts:44]
     ↳ Writes one batch, then returns what it did.
    └─> MorphemizeService.map(…)(line: string): ParsedMorphemizeLine [projects/sempientor/sempientor-core/src/modules/core/modules/morphemize/morphemize.service.ts:48]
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

**31. `EmbedSensesService.nextBatch`** — depth ≥ 10 · orphan-root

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

**32. `RenderSummariesService.renderSurvey`** — depth 9 · exported

```text
🚀 RenderSummariesService.renderSurvey(survey: SurveyCounts): string [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/render-summaries/render-summaries.service.ts:217]
   ↳ The summary of one survey: its identity, its readings by flag, and its review.
  └─> RenderSummariesService.renderParameters(parameters: SurveyCounts["parameters"]): string[] [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/render-summaries/render-summaries.service.ts:159]
     ↳ One `key: value` line per parameter, keys in order, or a line saying there are none.
    └─> RenderSummariesService.map(…)([key, value]: [string, unknown]): string [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/render-summaries/render-summaries.service.ts:167]
      └─> RenderSummariesService.parameterText(value: unknown): string [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/render-summaries/render-summaries.service.ts:104]
         ↳ A parameter's value as text; an empty string shows as two quotes so the line is not blank.
        └─> RenderSummariesService.canonicalJson(value: unknown): string (cycle) [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/render-summaries/render-summaries.service.ts:191]
           ↳ The value as JSON with every object's keys in order, so equal values give equal text.
          └─> RenderSummariesService.map(…)(item: unknown): string (cycle) [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/render-summaries/render-summaries.service.ts:193]
            └─> RenderSummariesService.map(…)([key, item]: [string, unknown]): string (cycle) [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/render-summaries/render-summaries.service.ts:200]
              └─> RenderSummariesService.toSorted(…)([a]: [string, unknown], [b]: [string, unknown]): number [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/render-summaries/render-summaries.service.ts:198]
                └─> RenderSummariesService.compare(a: string, b: string): number [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/render-summaries/render-summaries.service.ts:54]
                   ↳ Strings in code unit order, so the result never follows a locale.
```

**33. `SelectReadingsService.renderSemant`** — depth 9 · exported

```text
🚀 SelectReadingsService.renderSemant(result: SemantResult, format: SemantFormat): string [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/semant/modules/select-readings/select-readings.service.ts:260]
   ↳ The result as pretty JSON in one key order for every source, or as Markdown with every dynamic text escaped.
  └─> SelectReadingsService.renderMarkdown(result: SemantResult): string [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/semant/modules/select-readings/select-readings.service.ts:161]
     ↳ What the word means, with its dictionary entries, if they are the answer, and each explored reading.
    └─> SelectReadingsService.flatMap(…)(this: undefined, reading: SemantReading): string[] [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/semant/modules/select-readings/select-readings.service.ts:182]
      └─> SelectReadingsService.readingLines(reading: SemantReading): string[] [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/semant/modules/select-readings/select-readings.service.ts:140]
         ↳ One reading: its morphemes with their senses, then its inference.
        └─> SelectReadingsService.flatMap(…)(this: undefined, morpheme: MorphemeInSequence): string[] [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/semant/modules/select-readings/select-readings.service.ts:155]
          └─> SelectReadingsService.morphemeLines(morpheme: MorphemeInSequence): string[] [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/semant/modules/select-readings/select-readings.service.ts:105]
             ↳ A morpheme with the senses it carries, at most the shown few.
            └─> SelectReadingsService.map(…)(sense: AffixSense | WordSense): string [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/semant/modules/select-readings/select-readings.service.ts:112]
              └─> SelectReadingsService.senseLine(sense: AffixSense | WordSense): string [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/semant/modules/select-readings/select-readings.service.ts:200]
                 ↳ The sense of a morpheme as one list item.
                └─> EscapeMarkdownService.escapeMarkdown(text: string): string [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/render-dictionary/modules/escape-markdown/escape-markdown.service.ts:21]
                   ↳ The text on one line with Markdown-significant characters escaped, so it cannot open a heading, list, quote, table,…
```

**34. `SynthesizeDefinitionsService.synthesizeDefinitions`** — depth ≥ 9 · exported

```text
🚀 SynthesizeDefinitionsService.synthesizeDefinitions(input: SynthesizeDefinitionsInput): Promise<SynthesizedDefinitions> [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/semant/modules/synthesize-definitions/synthesize-definitions.service.ts:188]
   ↳ Infers a synthesis for each of the top sequences with one request; none is sent for a word with no sequence.
  └─> SynthesizeDefinitionsService.synthesisPrompt(word: string, sequences: readonly MorphemeSequence[]): string [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/semant/modules/synthesize-definitions/synthesize-definitions.service.ts:171]
     ↳ The request: the instructions, the word, then each reading in its own numbered tag.
    └─> SynthesizeDefinitionsService.map(…)(sequence: MorphemeSequence, index: number): string [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/semant/modules/synthesize-definitions/synthesize-definitions.service.ts:179]
      └─> SynthesizeDefinitionsService.map(…)(morpheme: MorphemeInSequence, place: number): string [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/semant/modules/synthesize-definitions/synthesize-definitions.service.ts:181]
        └─> SynthesizeDefinitionsService.describeMorpheme(morpheme: MorphemeInSequence, index: number): string [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/semant/modules/synthesize-definitions/synthesize-definitions.service.ts:89]
           ↳ A morpheme with its form, kind and the senses shown, or the statement that none is known.
          └─> SynthesizeDefinitionsService.map(…)(sense: AffixSense | WordSense): string [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/semant/modules/synthesize-definitions/synthesize-definitions.service.ts:97]
            └─> SynthesizeDefinitionsService.describeSense(sense: AffixSense | WordSense): string [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/semant/modules/synthesize-definitions/synthesize-definitions.service.ts:103]
               ↳ One sense as a line: a dictionary gloss with its part of speech, or an induced definition.
              └─> ModelRepliesService.plain(text: string): string [projects/sempientor/sempientor-core/src/modules/model/modules/model-replies/model-replies.service.ts:61]
                 ↳ The text on one line with no angle brackets or quotes, so it cannot open or close a tag or attribute.
                └─> ModelRepliesService.oneLine(text: string): string [projects/sempientor/sempientor-core/src/modules/model/modules/model-replies/model-replies.service.ts:37]
                   ↳ The text on one line with its whitespace collapsed, trimmed.
```

**35. `ClusterAffixSensesService.writePlan`** — depth 9 · exported

```text
🚀 ClusterAffixSensesService.writePlan(plan: MorphemePlan, options?: WriteOptions): Promise<WrittenPlan> [projects/sempientor/sempientor-core/src/modules/induce-definitions/modules/cluster-affix-senses/cluster-affix-senses.service.ts:397]
   ↳ Writes a plan in one locked transaction: senses, members, centroids and parts of speech. A skipped plan writes nothing.
  └─> ClusterAffixSensesService.transaction(…)(manager: EntityManager): Promise<{ definitionsWritten: number; kept: number; }> [projects/sempientor/sempientor-core/src/modules/induce-definitions/modules/cluster-affix-senses/cluster-affix-senses.service.ts:406]
    └─> ClusterAffixSensesService.rewrite(…): Promise<{ definitionsWritten: number; kept: number; }> [projects/sempientor/sempientor-core/src/modules/induce-definitions/modules/cluster-affix-senses/cluster-affix-senses.service.ts:183]
       ↳ Stores the planned clusters in order, keeping rows of identical ones; returns how many it kept.
      └─> ClusterAffixSensesService.plannedClusters(…): Promise<DefinedCluster[]> [projects/sempientor/sempientor-core/src/modules/induce-definitions/modules/cluster-affix-senses/cluster-affix-senses.service.ts:103]
         ↳ The planned clusters of a morpheme, each with the definition its signature was given.
        └─> PlanClustersService.planClusters(…): PlannedCluster[] [projects/sempientor/sempientor-core/src/modules/induce-definitions/modules/cluster-affix-senses/modules/plan-clusters/plan-clusters.service.ts:456]
           ↳ The clusters against a morpheme's stored senses: a stored sense of the same members is kept, at the cluster's new…
          └─> PlanClustersService.map(…)(…): { cluster: InducedCluster; kept: StoredSense | undefined; partsOfSpeech: string[]; position: number; signature: string; } [projects/sempientor/sempientor-core/src/modules/induce-definitions/modules/cluster-affix-senses/modules/plan-clusters/plan-clusters.service.ts:467]
            └─> PlanClustersService.partsOfSpeechOf(cluster: InducedCluster, occurrences: readonly MorphemeOccurrence[]): string[] [projects/sempientor/sempientor-core/src/modules/induce-definitions/modules/cluster-affix-senses/modules/plan-clusters/plan-clusters.service.ts:440]
               ↳ The base parts of speech the members of a cluster select.
              └─> PlanClustersService.selectedPartsOfSpeech(partsOfSpeech: readonly string[], share?: number): string[] [projects/sempientor/sempientor-core/src/modules/induce-definitions/modules/cluster-affix-senses/modules/plan-clusters/plan-clusters.service.ts:481]
                 ↳ The parts of speech making up at least `share` of the list, the commonest first, ties by name.
                └─> PlanClustersService.map(…)([part]: [string, number]): string [projects/sempientor/sempientor-core/src/modules/induce-definitions/modules/cluster-affix-senses/modules/plan-clusters/plan-clusters.service.ts:497]
```

**36. `PronunciationBackfillService.commit`** — depth 9 · orphan-root

```text
🚀 PronunciationBackfillService.commit(lines: string[], manager: EntityManager): Promise<PronunciationBackfillSummary> [projects/sempientor/sempientor-core/src/modules/core/modules/pronunciation-backfill/pronunciation-backfill.service.ts:296]
  └─> PronunciationBackfillService.commitBatch(lines: string[], manager: EntityManager): Promise<PronunciationBackfillSummary> [projects/sempientor/sempientor-core/src/modules/core/modules/pronunciation-backfill/pronunciation-backfill.service.ts:71]
     ↳ Writes one batch, then returns what it did.
    └─> PronunciationBackfillService.map(…)(line: string): ParsedDictionaryLine [projects/sempientor/sempientor-core/src/modules/core/modules/pronunciation-backfill/pronunciation-backfill.service.ts:75]
      └─> PronunciationBackfillService.parseDictionaryLine(line: string): ParsedDictionaryLine [projects/sempientor/sempientor-core/src/modules/core/modules/pronunciation-backfill/pronunciation-backfill.service.ts:303]
         ↳ Reads one `word PH1 PH2 …` line; blank and `;;;` lines are `blank`, other invalid ones `malformed`.
        └─> PronunciationBackfillService.arpabetToIpa(phones: string[]): string [projects/sempientor/sempientor-core/src/modules/core/modules/pronunciation-backfill/pronunciation-backfill.service.ts:270]
           ↳ Converts ARPAbet phones to General American IPA, with stress marks and syllable dots.
          └─> PronunciationBackfillService.syllabify(phones: string[]): Syllable[] [projects/sempientor/sempientor-core/src/modules/core/modules/pronunciation-backfill/pronunciation-backfill.service.ts:202]
             ↳ Splits the phones around their vowels, giving each syllable the longest legal onset.
            └─> PronunciationBackfillService.map(…)(nucleus: number, position: number): { ipa: string; stress: string; } [projects/sempientor/sempientor-core/src/modules/core/modules/pronunciation-backfill/pronunciation-backfill.service.ts:216]
              └─> PronunciationBackfillService.map(…)(phone: string): string [projects/sempientor/sempientor-core/src/modules/core/modules/pronunciation-backfill/pronunciation-backfill.service.ts:231]
                └─> PronunciationBackfillService.phoneIpa(phone: string): string [projects/sempientor/sempientor-core/src/modules/core/modules/pronunciation-backfill/pronunciation-backfill.service.ts:136]
                   ↳ The IPA of one ARPAbet phone, its stress digit read for vowels.
```

**37. `ModelService.embed`** — depth ≥ 8 · exported

```text
🚀 ModelService.embed(texts: string[], options?: EmbedOptions): Promise<ModelResult<EmbeddingResult>> [projects/sempientor/sempientor-core/src/modules/model/model.service.ts:73]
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

**38. `RenderDictionaryService.renderHeadword`** — depth 8 · exported

```text
🚀 RenderDictionaryService.renderHeadword({ form, senses }: DictionaryHeadword): string[] [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/render-dictionary/render-dictionary.service.ts:190]
   ↳ One word's section: its heading, then each sense, numbered when there are several.
  └─> RenderDictionaryService.flatMap(…)(this: undefined, sense: DictionarySense, index: number): string[] [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/render-dictionary/render-dictionary.service.ts:194]
    └─> RenderDictionaryService.renderSense({ definition, parts }: DictionarySense, number: number | undefined): string[] [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/render-dictionary/render-dictionary.service.ts:74]
       ↳ A definition, numbered when `number` is given, then its derivation.
      └─> RenderDictionaryService.derivation(parts: readonly PartRow[]): string[] [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/render-dictionary/render-dictionary.service.ts:52]
         ↳ The derivation lines of a sense, one per part.
        └─> RenderDictionaryService.map(…)(part: PartRow): string [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/render-dictionary/render-dictionary.service.ts:53]
          └─> RenderDictionaryService.renderPart({ definition, form, glosses, kind }: PartRow): string [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/render-dictionary/render-dictionary.service.ts:57]
             ↳ A morpheme as `form (kind): what describes it`, the description only if there is one.
            └─> RenderDictionaryService.map(…)(gloss: string): string [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/render-dictionary/render-dictionary.service.ts:61]
              └─> EscapeMarkdownService.escapeMarkdown(text: string): string [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/render-dictionary/modules/escape-markdown/escape-markdown.service.ts:21]
                 ↳ The text on one line with Markdown-significant characters escaped, so it cannot open a heading, list, quote, table,…
```

**39. `SynthesizeDefinitionsService.synthesisPrompt`** — depth 8 · exported

```text
🚀 SynthesizeDefinitionsService.synthesisPrompt(word: string, sequences: readonly MorphemeSequence[]): string [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/semant/modules/synthesize-definitions/synthesize-definitions.service.ts:171]
   ↳ The request: the instructions, the word, then each reading in its own numbered tag.
  └─> SynthesizeDefinitionsService.map(…)(sequence: MorphemeSequence, index: number): string [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/semant/modules/synthesize-definitions/synthesize-definitions.service.ts:179]
    └─> SynthesizeDefinitionsService.map(…)(morpheme: MorphemeInSequence, place: number): string [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/semant/modules/synthesize-definitions/synthesize-definitions.service.ts:181]
      └─> SynthesizeDefinitionsService.describeMorpheme(morpheme: MorphemeInSequence, index: number): string [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/semant/modules/synthesize-definitions/synthesize-definitions.service.ts:89]
         ↳ A morpheme with its form, kind and the senses shown, or the statement that none is known.
        └─> SynthesizeDefinitionsService.map(…)(sense: AffixSense | WordSense): string [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/semant/modules/synthesize-definitions/synthesize-definitions.service.ts:97]
          └─> SynthesizeDefinitionsService.describeSense(sense: AffixSense | WordSense): string [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/semant/modules/synthesize-definitions/synthesize-definitions.service.ts:103]
             ↳ One sense as a line: a dictionary gloss with its part of speech, or an induced definition.
            └─> ModelRepliesService.plain(text: string): string [projects/sempientor/sempientor-core/src/modules/model/modules/model-replies/model-replies.service.ts:61]
               ↳ The text on one line with no angle brackets or quotes, so it cannot open or close a tag or attribute.
              └─> ModelRepliesService.oneLine(text: string): string [projects/sempientor/sempientor-core/src/modules/model/modules/model-replies/model-replies.service.ts:37]
                 ↳ The text on one line with its whitespace collapsed, trimmed.
```

**40. `LearnPhonotacticsService.learnPhonotactics`** — depth ≥ 8 · exported

```text
🚀 LearnPhonotacticsService.learnPhonotactics(input?: LearnPhonotacticsInput): Promise<LearnPhonotacticsSummary> [projects/sempientor/sempientor-core/src/modules/survey-phonotactic/modules/learn-phonotactics/learn-phonotactics.service.ts:215]
   ↳ Learns segment and biphone probabilities from every phonemic transcription, in one snapshot and one transaction.
  └─> LearnPhonotacticsService.transaction(…)(…): Promise<{ biphones: number; rowsChanged: number; segments: number; wordTranscriptionsLearned: number; wordTranscriptionsSkipped: number; }> [projects/sempientor/sempientor-core/src/modules/survey-phonotactic/modules/learn-phonotactics/learn-phonotactics.service.ts:220]
    └─> LearnPhonotacticsService.toRows(counts: PhonotacticCounts): { biphones: BiphoneRow[]; segments: SegmentRow[]; } [projects/sempientor/sempientor-core/src/modules/survey-phonotactic/modules/learn-phonotactics/learn-phonotactics.service.ts:264]
       ↳ Turns counts into rows, each with its share of its position or preceding segment.
      └─> LearnPhonotacticsService.flatMap(…)(this: undefined, slot: "coda" | "nucleus" | "onset"): SegmentRow[] [projects/sempientor/sempientor-core/src/modules/survey-phonotactic/modules/learn-phonotactics/learn-phonotactics.service.ts:283]
        └─> LearnPhonotacticsService.segmentRows(slot: SyllableSlot, counts: ReadonlyMap<string, number>): SegmentRow[] [projects/sempientor/sempientor-core/src/modules/survey-phonotactic/modules/learn-phonotactics/learn-phonotactics.service.ts:114]
           ↳ One slot's rows, each with its share of its position, in a stable order.
          └─> LearnPhonotacticsService.withShares(…): (Entry & { probability: number; })[] [projects/sempientor/sempientor-core/src/modules/survey-phonotactic/modules/learn-phonotactics/learn-phonotactics.service.ts:134]
             ↳ The entries, each with its share of the occurrences in its group.
            └─> LearnPhonotacticsService.flatMap(…)(this: undefined, members: Entry[]): (Entry & { probability: number; })[] [projects/sempientor/sempientor-core/src/modules/survey-phonotactic/modules/learn-phonotactics/learn-phonotactics.service.ts:146]
              └─> LearnPhonotacticsService.reduce(…)(sum: number, { occurrences }: Entry): number [projects/sempientor/sempientor-core/src/modules/survey-phonotactic/modules/learn-phonotactics/learn-phonotactics.service.ts:148]
```

**41. `SurveyPhonotacticService.surveyPhonotactic`** — depth ≥ 8 · exported

```text
🚀 SurveyPhonotacticService.surveyPhonotactic(input?: SurveyPhonotacticInput): Promise<SurveyPhonotacticSummary> [projects/sempientor/sempientor-core/src/modules/survey-phonotactic/survey-phonotactic.service.ts:361]
   ↳ Records the attested monosyllables with their words and the most English unattested ones, up to the limit; scores are…
  └─> SurveyPhonotacticService.transaction(…)(…): Promise<{ coinagesCreated: number; coinagesExisting: number; coinagesGap: number; coinagesOccupied: number; gaps: RankedGap[]; occupantsSkipped: number; sequencesAttested: number; sequencesEnumerated: number; sequencesUnattested: number; surveyId: string; truncated: boolean; }> [projects/sempientor/sempientor-core/src/modules/survey-phonotactic/survey-phonotactic.service.ts:368]
    └─> SurveyPhonotacticService.readOccupants(…): Promise<{ occupants: Map<string, string[]>; skipped: number; }> [projects/sempientor/sempientor-core/src/modules/survey-phonotactic/survey-phonotactic.service.ts:134]
       ↳ Reads every English transcription a page at a time, keeping the words of the monosyllabic ones by form.
      └─> SurveyPhonotacticService.groupOccupants(rows: readonly OccupantRow[], occupants: Map<string, string[]>): number [projects/sempientor/sempientor-core/src/modules/survey-phonotactic/survey-phonotactic.service.ts:282]
         ↳ Adds the words of each monosyllabic transcription to the entry under its form, and counts the transcriptions the parser…
        └─> TranscriptionsService.parseTranscription(ipa: string): Syllable[] | undefined [projects/sempientor/sempientor-core/src/modules/survey-phonotactic/modules/learn-phonotactics/modules/transcriptions/transcriptions.service.ts:86]
           ↳ Splits a phonemic transcription into syllables, or undefined when its structure is not clean.
          └─> TranscriptionsService.toSyllable(segments: readonly string[]): Syllable | undefined [projects/sempientor/sempientor-core/src/modules/survey-phonotactic/modules/learn-phonotactics/modules/transcriptions/transcriptions.service.ts:58]
             ↳ Splits segments around one run of nucleus segments, undefined unless there is exactly one.
            └─> TranscriptionsService.findIndex(…)(value: string): boolean [projects/sempientor/sempientor-core/src/modules/survey-phonotactic/modules/learn-phonotactics/modules/transcriptions/transcriptions.service.ts:59]
              └─> TranscriptionsService.isNucleus(value: string): boolean [projects/sempientor/sempientor-core/src/modules/survey-phonotactic/modules/learn-phonotactics/modules/transcriptions/transcriptions.service.ts:33]
                 ↳ Whether a segment is a vowel, or a consonant marked syllabic.
```

**42. `IngestionService.commit`** — depth 8 · orphan-root

```text
🚀 IngestionService.commit(lines: string[], manager: EntityManager): Promise<IngestionSummary> [projects/sempientor/sempientor-core/src/modules/core/modules/ingestion/ingestion.service.ts:242]
  └─> IngestionService.commitBatch(lines: string[], manager: EntityManager): Promise<IngestionSummary> [projects/sempientor/sempientor-core/src/modules/core/modules/ingestion/ingestion.service.ts:51]
     ↳ Writes one batch, then returns what it wrote.
    └─> IngestionService.map(…)(line: string): ParsedLine [projects/sempientor/sempientor-core/src/modules/core/modules/ingestion/ingestion.service.ts:55]
      └─> IngestionService.parseLexiconLine(line: string): ParsedLine [projects/sempientor/sempientor-core/src/modules/core/modules/ingestion/ingestion.service.ts:249]
         ↳ Maps one stream line to its kind; invalid lines are `malformed`, never errors.
        └─> IngestionService.mapEntry(entry: LexiconEntry): LexiconWord [projects/sempientor/sempientor-core/src/modules/core/modules/ingestion/ingestion.service.ts:81]
           ↳ The entry as the word it writes.
          └─> IngestionService.mapSenses(entry: LexiconEntry): LexiconSense[] [projects/sempientor/sempientor-core/src/modules/core/modules/ingestion/ingestion.service.ts:112]
             ↳ The sense, with the lexicon's nested glosses joined parent first.
            └─> IngestionService.flatMap(…)(…): { examples: string[]; gloss: string; }[] [projects/sempientor/sempientor-core/src/modules/core/modules/ingestion/ingestion.service.ts:113]
              └─> IngestionService.flatMap(…)(this: undefined, { text }: { text?: string | undefined; }): string[] [projects/sempientor/sempientor-core/src/modules/core/modules/ingestion/ingestion.service.ts:118]
```

**43. `ComposeCoinagesService.composeCoinages`** — depth 7 · exported

```text
🚀 ComposeCoinagesService.composeCoinages(input?: ComposeCoinagesInput): Promise<ComposeCoinagesSummary> [projects/sempientor/sempientor-core/src/modules/compose-coinages/compose-coinages.service.ts:196]
   ↳ Composes a reading of every affix sense on every base, and records them under the survey the parameters name.
  └─> ComposeCoinagesService.transaction(…)(…): Promise<{ coinagesCreated: number; coinagesTotal: number; surveyId: string; }> [projects/sempientor/sempientor-core/src/modules/compose-coinages/compose-coinages.service.ts:208]
    └─> ComposeCoinagesService.insertReadings(…): Promise<void> [projects/sempientor/sempientor-core/src/modules/compose-coinages/compose-coinages.service.ts:172]
       ↳ Writes readings in batches, with their parts; a reading the survey holds keeps its row.
      └─> ComposeCoinagesService.insertBatch(…): Promise<void> [projects/sempientor/sempientor-core/src/modules/compose-coinages/compose-coinages.service.ts:122]
         ↳ Writes one batch of readings, then their parts.
        └─> ComposeCoinagesService.insertParts(…): Promise<void> [projects/sempientor/sempientor-core/src/modules/compose-coinages/compose-coinages.service.ts:147]
           ↳ Writes the parts of a batch of readings, each at its position.
          └─> ComposeCoinagesService.flatMap(…)(…): { morphemeId: string; senseId: null | string; form: string; partsKey: string; position: number; }[] [projects/sempientor/sempientor-core/src/modules/compose-coinages/compose-coinages.service.ts:152]
            └─> ComposeCoinagesService.map(…)(…): { morphemeId: string; senseId: null | string; form: string; partsKey: string; position: number; } [projects/sempientor/sempientor-core/src/modules/compose-coinages/compose-coinages.service.ts:153]
```

**44. `ExportCoinagesService.exportCoinages`** — depth ≥ 7 · exported

```text
🚀 ExportCoinagesService.exportCoinages(input: ExportCoinagesInput): Promise<ExportedCoinages> [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/import-review/modules/export-coinages/export-coinages.service.ts:89]
   ↳ Renders the top surviving coinages of a survey; throws if the survey is missing.
  └─> ExportCoinagesService.renderReview(…): string [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/import-review/modules/export-coinages/export-coinages.service.ts:142]
     ↳ The review file: a header, then one section per reading in rank order.
    └─> ExportCoinagesService.map(…)(coinage: CoinageEvidence, index: number): string [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/import-review/modules/export-coinages/export-coinages.service.ts:161]
      └─> ExportCoinagesService.renderCoinage(coinage: CoinageEvidence, rank: number): string [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/import-review/modules/export-coinages/export-coinages.service.ts:124]
         ↳ One reading's section, ranked `rank`, with its score, flags, decision and definition.
        └─> ExportCoinagesService.map(…)(part: CoinagePartEvidence): string [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/import-review/modules/export-coinages/export-coinages.service.ts:132]
          └─> ExportCoinagesService.renderPart({ definition, form, kind }: CoinagePartEvidence): string [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/import-review/modules/export-coinages/export-coinages.service.ts:80]
             ↳ A morpheme as ` - form (kind): definition`, the definition only if induced.
            └─> ExportCoinagesService.oneLine(text: string): string [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/import-review/modules/export-coinages/export-coinages.service.ts:63]
               ↳ The text on one line, its whitespace collapsed.
```

**45. `RenderDictionaryService.groupHeadwords`** — depth 7 · exported

```text
🚀 RenderDictionaryService.groupHeadwords(…): DictionaryHeadword[] [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/render-dictionary/render-dictionary.service.ts:144]
   ↳ The coinages as headwords in byte order, each with its distinct senses in byte order; coinages equal in definition and…
  └─> RenderDictionaryService.senseKey(definition: string, parts: readonly PartRow[]): string [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/render-dictionary/render-dictionary.service.ts:90]
     ↳ What makes two coinages of one word the same sense: the definition and the derivation text.
    └─> RenderDictionaryService.derivation(parts: readonly PartRow[]): string[] [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/render-dictionary/render-dictionary.service.ts:52]
       ↳ The derivation lines of a sense, one per part.
      └─> RenderDictionaryService.map(…)(part: PartRow): string [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/render-dictionary/render-dictionary.service.ts:53]
        └─> RenderDictionaryService.renderPart({ definition, form, glosses, kind }: PartRow): string [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/render-dictionary/render-dictionary.service.ts:57]
           ↳ A morpheme as `form (kind): what describes it`, the description only if there is one.
          └─> RenderDictionaryService.map(…)(gloss: string): string [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/render-dictionary/render-dictionary.service.ts:61]
            └─> EscapeMarkdownService.escapeMarkdown(text: string): string [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/render-dictionary/modules/escape-markdown/escape-markdown.service.ts:21]
               ↳ The text on one line with Markdown-significant characters escaped, so it cannot open a heading, list, quote, table,…
```

**46. `MorphemizeWordService.splitWord`** — depth 7 · exported

```text
🚀 MorphemizeWordService.splitWord(word: string, affixes: readonly Affix[], maximumAffixes: number): Split[] [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/semant/modules/morphemize-word/morphemize-word.service.ts:410]
   ↳ Every way to peel up to `maximumAffixes` known affixes off the word.
  └─> MorphemizeWordService.peelSuffixes(rest: string, suffixes: readonly Affix[], budget: number): [Affix[], string][] (cycle) [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/semant/modules/morphemize-word/morphemize-word.service.ts:151]
     ↳ Every chain of suffixes from the right edge, in word order, with the root left.
    └─> MorphemizeWordService.flatMap(…)(this: undefined, suffix: Affix): [Affix[], string][] (cycle) [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/semant/modules/morphemize-word/morphemize-word.service.ts:163]
      └─> MorphemizeWordService.flatMap(…)(this: undefined, base: string): [Affix[], string][] (cycle) [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/semant/modules/morphemize-word/morphemize-word.service.ts:164]
        └─> MorphemizeWordService.restoredBases(form: string, suffix: Affix): string[] [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/semant/modules/morphemize-word/morphemize-word.service.ts:185]
           ↳ The bases that give `form` when the suffix is adjoined, by the same spelling rules.
          └─> MorphemizeWordService.filter(…)(base: string): boolean [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/semant/modules/morphemize-word/morphemize-word.service.ts:194]
            └─> ComposeReadingsService.adjoin(base: string, affix: string, kind: "prefix" | "suffix"): string [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/compose-readings/compose-readings.service.ts:71]
               ↳ Joins an affix to a base, dropping a silent e or turning y to i.
```

**47. `RankCandidatesService.comment`** — depth ≥ 7 · exported

```text
🚀 RankCandidatesService.comment(input: CommentInput): Promise<CommentedCandidates> [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/syntax/modules/rank-candidates/rank-candidates.service.ts:235]
   ↳ Writes commentary for each of the first ranked candidates with one request; none is sent for no candidates.
  └─> RankCandidatesService.commentaryPrompt(description: string, ranked: readonly RankedCandidate[]): string [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/syntax/modules/rank-candidates/rank-candidates.service.ts:288]
     ↳ The prompt: the instructions, the description, then each candidate in its own numbered tag.
    └─> RankCandidatesService.map(…)({ candidate }: RankedCandidate, index: number): string [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/syntax/modules/rank-candidates/rank-candidates.service.ts:296]
      └─> RankCandidatesService.map(…)(part: CandidatePart): string [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/syntax/modules/rank-candidates/rank-candidates.service.ts:298]
        └─> RankCandidatesService.describePart(part: CandidatePart): string [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/syntax/modules/rank-candidates/rank-candidates.service.ts:116]
           ↳ A part as a tag: its place, kind, form and how it fit, with the matched sense and the applied definition.
          └─> ModelRepliesService.plain(text: string): string [projects/sempientor/sempientor-core/src/modules/model/modules/model-replies/model-replies.service.ts:61]
             ↳ The text on one line with no angle brackets or quotes, so it cannot open or close a tag or attribute.
            └─> ModelRepliesService.oneLine(text: string): string [projects/sempientor/sempientor-core/src/modules/model/modules/model-replies/model-replies.service.ts:37]
               ↳ The text on one line with its whitespace collapsed, trimmed.
```

**48. `RenderSyntaxService.renderSyntax`** — depth 7 · exported

```text
🚀 RenderSyntaxService.renderSyntax(result: SyntaxResult, format: SyntaxFormat): string [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/syntax/modules/select-shown/modules/render-syntax/render-syntax.service.ts:180]
   ↳ The result as pretty JSON in one key order, or as Markdown with every dynamic text escaped.
  └─> RenderSyntaxService.renderMarkdown(result: SyntaxResult): string [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/syntax/modules/select-shown/modules/render-syntax/render-syntax.service.ts:138]
     ↳ The answer: what was asked, how it went, each candidate, and the caveats.
    └─> RenderSyntaxService.flatMap(…)(this: undefined, candidate: SyntaxCandidate): string[] [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/syntax/modules/select-shown/modules/render-syntax/render-syntax.service.ts:164]
      └─> RenderSyntaxService.candidateLines(candidate: SyntaxCandidate): string[] [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/syntax/modules/select-shown/modules/render-syntax/render-syntax.service.ts:37]
         ↳ One candidate: its parts, scores, flags and the model's words.
        └─> RenderSyntaxService.map(…)(part: SyntaxPart): string [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/syntax/modules/select-shown/modules/render-syntax/render-syntax.service.ts:45]
          └─> RenderSyntaxService.partPhrase(part: SyntaxPart): string [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/syntax/modules/select-shown/modules/render-syntax/render-syntax.service.ts:127]
             ↳ A part as its form, kind, what it means here and how near it is to the description.
            └─> EscapeMarkdownService.escapeMarkdown(text: string): string [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/render-dictionary/modules/escape-markdown/escape-markdown.service.ts:21]
               ↳ The text on one line with Markdown-significant characters escaped, so it cannot open a heading, list, quote, table,…
```

**49. `DiscoverAffixesService.discoverAffixes`** — depth ≥ 7 · exported

```text
🚀 DiscoverAffixesService.discoverAffixes(…): Promise<DiscoverAffixesSummary> [projects/sempientor/sempientor-core/src/modules/discover-affixes/discover-affixes.service.ts:304]
   ↳ Discovers the affixes of one language and splits its words on them. `onProgress` hears each committed chunk of splits.
  └─> DiscoverAffixesService.storeSplits(…): Promise<number> [projects/sempientor/sempientor-core/src/modules/discover-affixes/discover-affixes.service.ts:237]
     ↳ Finds every real split of both kinds, keeps the affixes enough words split on, and writes them chunk by chunk.
    └─> DiscoverAffixesService.findSplitsByLetter(runner: QueryRunner, { kind, letter, options }: SplitFind): Promise<void> [projects/sempientor/sempientor-core/src/modules/discover-affixes/discover-affixes.service.ts:174]
       ↳ Finds the real splits of the words with one first or last letter, a page of words at a time.
      └─> DiscoverAffixesService.chooseRealSplits(…): Promise<SplitCandidate[]> [projects/sempientor/sempientor-core/src/modules/discover-affixes/discover-affixes.service.ts:73]
         ↳ Keeps the real splits: a restored stem that is another scanned word, with no shorter real affix on the word.
        └─> DiscoverAffixesService.map(…)({ stem }: SplitCandidate): [string, string[]] [projects/sempientor/sempientor-core/src/modules/discover-affixes/discover-affixes.service.ts:79]
          └─> DiscoverAffixesService.restoredStems(stem: string, kind: "prefix" | "suffix"): string[] [projects/sempientor/sempientor-core/src/modules/discover-affixes/discover-affixes.service.ts:339]
             ↳ Words a stem may stand for, literal first: the stem, an `e` restored, undoubled, or `i` as `y`; prefixes never restore.
            └─> DiscoverAffixesService.isConsonant(letter: string): boolean [projects/sempientor/sempientor-core/src/modules/discover-affixes/discover-affixes.service.ts:232]
               ↳ Whether `letter` is a consonant, the only kind a stem doubles.
```

**50. `DiffAffixSensesService.matchSenses`** — depth 7 · exported

```text
🚀 DiffAffixSensesService.matchSenses(induced: readonly InducedSense[], glosses: readonly string[]): SenseMatching [projects/sempientor/sempientor-core/src/modules/induce-definitions/modules/diff-affix-senses/diff-affix-senses.service.ts:175]
   ↳ Pairs induced definitions with dictionary glosses, strongest agreement first, each used once; pairs under the threshold…
  └─> DiffAffixSensesService.rankedPairs(…): { gloss: string; glossIndex: number; score: number; sense: InducedSense; }[] [projects/sempientor/sempientor-core/src/modules/induce-definitions/modules/diff-affix-senses/diff-affix-senses.service.ts:84]
     ↳ Every pair that agrees enough, strongest first, ties to the earlier sense and gloss.
    └─> DiffAffixSensesService.flatMap(…)(…): { gloss: string; glossIndex: number; inducedIndex: number; score: number; sense: InducedSense; }[] [projects/sempientor/sempientor-core/src/modules/induce-definitions/modules/diff-affix-senses/diff-affix-senses.service.ts:94]
      └─> DiffAffixSensesService.map(…)(…): { gloss: string; glossIndex: number; inducedIndex: number; score: number; sense: InducedSense; } [projects/sempientor/sempientor-core/src/modules/induce-definitions/modules/diff-affix-senses/diff-affix-senses.service.ts:95]
        └─> DiffAffixSensesService.agreement(first: string, second: string): number [projects/sempientor/sempientor-core/src/modules/induce-definitions/modules/diff-affix-senses/diff-affix-senses.service.ts:115]
           ↳ The share of all the content words of two texts that both have.
          └─> DiffAffixSensesService.contentWords(text: string): Set<string> [projects/sempientor/sempientor-core/src/modules/induce-definitions/modules/diff-affix-senses/diff-affix-senses.service.ts:42]
             ↳ The distinct content words of a text, lowercased.
            └─> DiffAffixSensesService.filter(…)(word: string): boolean [projects/sempientor/sempientor-core/src/modules/induce-definitions/modules/diff-affix-senses/diff-affix-senses.service.ts:47]
```

**51. `ProbePointsService.pointOfOperands`** — depth ≥ 7 · exported

```text
🚀 ProbePointsService.pointOfOperands(operands: readonly ProbeOperand[]): Promise<number[]> [projects/sempientor/sempientor-core/src/modules/similar-senses/modules/survey-semantic/modules/reduce-domain/modules/probe-points/probe-points.service.ts:175]
   ↳ The unit point the operands name, with the checks `probe` makes of them.
  └─> ProbePointsService.resolveOperands(…): Promise<{ senseId: string; weight: number; }[]> [projects/sempientor/sempientor-core/src/modules/similar-senses/modules/survey-semantic/modules/reduce-domain/modules/probe-points/probe-points.service.ts:125]
     ↳ The operands with each sense reference resolved to an id.
    └─> ProbePointsService.map(…)(…): Promise<{ senseId: string; weight: number; }> [projects/sempientor/sempientor-core/src/modules/similar-senses/modules/survey-semantic/modules/reduce-domain/modules/probe-points/probe-points.service.ts:129]
      └─> ProbePointsService.resolve(reference: string): Promise<string> [projects/sempientor/sempientor-core/src/modules/similar-senses/modules/survey-semantic/modules/reduce-domain/modules/probe-points/probe-points.service.ts:97]
         ↳ The id of the sense a reference names; ambiguity and absence are errors.
        └─> ProbeExpressionsService.parseSenseReference(reference: string): SenseReference [projects/sempientor/sempientor-core/src/modules/similar-senses/modules/survey-semantic/modules/reduce-domain/modules/probe-points/modules/probe-expressions/probe-expressions.service.ts:101]
           ↳ Reads a sense id, or `lemma`, `lemma#pos` or `lemma#pos#position`.
          └─> ProbeExpressionsService.isReferenceShape(parts: readonly string[]): boolean [projects/sempientor/sempientor-core/src/modules/similar-senses/modules/survey-semantic/modules/reduce-domain/modules/probe-points/modules/probe-expressions/probe-expressions.service.ts:27]
             ↳ One to three non-empty parts, the third a whole number that fits the `int` column.
            └─> ProbeExpressionsService.every(…)(part: string, index: number): boolean [projects/sempientor/sempientor-core/src/modules/similar-senses/modules/survey-semantic/modules/reduce-domain/modules/probe-points/modules/probe-expressions/probe-expressions.service.ts:31]
```

**52. `RankCandidatesService.anonymous`** — depth ≥ 7 · orphan-root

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

**53. `ModelService.generate`** — depth ≥ 6 · exported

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

**54. `ModelService.generateStructured`** — depth ≥ 6 · exported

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

**55. `DefineCoinagesService.checkDefinition`** — depth 6 · exported

```text
🚀 DefineCoinagesService.checkDefinition(text: string): CheckedDefinition [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/define-coinages/define-coinages.service.ts:210]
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

**56. `ImportReviewService.importReview`** — depth ≥ 6 · exported

```text
🚀 ImportReviewService.importReview(input: ImportReviewInput): Promise<ImportReviewSummary> [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/import-review/import-review.service.ts:399]
   ↳ Imports the decisions a review file holds; throws only if the file is not a review file.
  └─> ImportReviewService.parseReview(text: string): ParsedReview [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/import-review/import-review.service.ts:420]
     ↳ Reads a review file into one entry per section; throws if it is not a `sempientor-review 1` file.
    └─> ImportReviewService.map(…)(section: Section, index: number): ReadSection [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/import-review/import-review.service.ts:444]
      └─> ImportReviewService.readSection(section: Section, row: number): ReadSection [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/import-review/import-review.service.ts:264]
         ↳ A section as a row to apply, or an issue saying why it cannot be.
        └─> ImportReviewService.readIdentity(…): Problem | { readonly coinageId: string; readonly form: string; } [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/import-review/import-review.service.ts:201]
           ↳ The form a heading spells and the uuid of the Coinage line, or what is wrong with them.
          └─> isUuid(value: string): boolean [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/import-review/import-review.constants.ts:19]
             ↳ Whether a string is a uuid.
```

**57. `ExportCoinagesService.renderReview`** — depth 6 · exported

```text
🚀 ExportCoinagesService.renderReview(…): string [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/import-review/modules/export-coinages/export-coinages.service.ts:142]
   ↳ The review file: a header, then one section per reading in rank order.
  └─> ExportCoinagesService.map(…)(coinage: CoinageEvidence, index: number): string [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/import-review/modules/export-coinages/export-coinages.service.ts:161]
    └─> ExportCoinagesService.renderCoinage(coinage: CoinageEvidence, rank: number): string [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/import-review/modules/export-coinages/export-coinages.service.ts:124]
       ↳ One reading's section, ranked `rank`, with its score, flags, decision and definition.
      └─> ExportCoinagesService.map(…)(part: CoinagePartEvidence): string [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/import-review/modules/export-coinages/export-coinages.service.ts:132]
        └─> ExportCoinagesService.renderPart({ definition, form, kind }: CoinagePartEvidence): string [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/import-review/modules/export-coinages/export-coinages.service.ts:80]
           ↳ A morpheme as ` - form (kind): definition`, the definition only if induced.
          └─> ExportCoinagesService.oneLine(text: string): string [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/import-review/modules/export-coinages/export-coinages.service.ts:63]
             ↳ The text on one line, its whitespace collapsed.
```

**58. `RenderSummariesService.surveySlug`** — depth 6 · exported

```text
🚀 RenderSummariesService.surveySlug(survey: SurveyCounts): string [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/render-summaries/render-summaries.service.ts:266]
   ↳ A name for the summary file: the survey's kind and a short hash of its parameters, which no database id enters.
  └─> RenderSummariesService.canonicalJson(value: unknown): string (cycle) [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/render-summaries/render-summaries.service.ts:191]
     ↳ The value as JSON with every object's keys in order, so equal values give equal text.
    └─> RenderSummariesService.map(…)(item: unknown): string (cycle) [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/render-summaries/render-summaries.service.ts:193]
      └─> RenderSummariesService.map(…)([key, item]: [string, unknown]): string (cycle) [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/render-summaries/render-summaries.service.ts:200]
        └─> RenderSummariesService.toSorted(…)([a]: [string, unknown], [b]: [string, unknown]): number [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/render-summaries/render-summaries.service.ts:198]
          └─> RenderSummariesService.compare(a: string, b: string): number [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/render-summaries/render-summaries.service.ts:54]
             ↳ Strings in code unit order, so the result never follows a locale.
```

**59. `RankCandidatesService.commentaryPrompt`** — depth 6 · exported

```text
🚀 RankCandidatesService.commentaryPrompt(description: string, ranked: readonly RankedCandidate[]): string [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/syntax/modules/rank-candidates/rank-candidates.service.ts:288]
   ↳ The prompt: the instructions, the description, then each candidate in its own numbered tag.
  └─> RankCandidatesService.map(…)({ candidate }: RankedCandidate, index: number): string [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/syntax/modules/rank-candidates/rank-candidates.service.ts:296]
    └─> RankCandidatesService.map(…)(part: CandidatePart): string [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/syntax/modules/rank-candidates/rank-candidates.service.ts:298]
      └─> RankCandidatesService.describePart(part: CandidatePart): string [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/syntax/modules/rank-candidates/rank-candidates.service.ts:116]
         ↳ A part as a tag: its place, kind, form and how it fit, with the matched sense and the applied definition.
        └─> ModelRepliesService.plain(text: string): string [projects/sempientor/sempientor-core/src/modules/model/modules/model-replies/model-replies.service.ts:61]
           ↳ The text on one line with no angle brackets or quotes, so it cannot open or close a tag or attribute.
          └─> ModelRepliesService.oneLine(text: string): string [projects/sempientor/sempientor-core/src/modules/model/modules/model-replies/model-replies.service.ts:37]
             ↳ The text on one line with its whitespace collapsed, trimmed.
```

**60. `RankCandidatesService.rank`** — depth 6 · exported

```text
🚀 RankCandidatesService.rank(…): RankedCandidate[] [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/syntax/modules/rank-candidates/rank-candidates.service.ts:378]
   ↳ The candidates ordered best fitting first; none is dropped.
  └─> RankCandidatesService.rankComposed(…): RankedCandidate[] [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/syntax/modules/rank-candidates/rank-candidates.service.ts:386]
     ↳ Orders candidates by how well their parts fit the description, best first, ties by spelling then fewer parts; none is…
    └─> RankCandidatesService.map(…)(…): { candidate: ComposedCandidate; components: { semantic: number; }; score: number; } [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/syntax/modules/rank-candidates/rank-candidates.service.ts:390]
      └─> RankCandidatesService.semanticFit(parts: readonly CandidatePart[], affixShare: number): number [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/syntax/modules/rank-candidates/rank-candidates.service.ts:196]
         ↳ The parts' similarities as one: roots and affixes averaged apart, the affixes weighed by their share, whichever is…
        └─> RankCandidatesService.mean(values: readonly number[]): number [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/syntax/modules/rank-candidates/rank-candidates.service.ts:153]
           ↳ The mean of the values, 0 for none.
          └─> RankCandidatesService.reduce(…)(sum: number, value: number): number [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/syntax/modules/rank-candidates/rank-candidates.service.ts:156]
```

**61. `PronunciationBackfillService.parseDictionaryLine`** — depth 6 · exported

```text
🚀 PronunciationBackfillService.parseDictionaryLine(line: string): ParsedDictionaryLine [projects/sempientor/sempientor-core/src/modules/core/modules/pronunciation-backfill/pronunciation-backfill.service.ts:303]
   ↳ Reads one `word PH1 PH2 …` line; blank and `;;;` lines are `blank`, other invalid ones `malformed`.
  └─> PronunciationBackfillService.arpabetToIpa(phones: string[]): string [projects/sempientor/sempientor-core/src/modules/core/modules/pronunciation-backfill/pronunciation-backfill.service.ts:270]
     ↳ Converts ARPAbet phones to General American IPA, with stress marks and syllable dots.
    └─> PronunciationBackfillService.syllabify(phones: string[]): Syllable[] [projects/sempientor/sempientor-core/src/modules/core/modules/pronunciation-backfill/pronunciation-backfill.service.ts:202]
       ↳ Splits the phones around their vowels, giving each syllable the longest legal onset.
      └─> PronunciationBackfillService.map(…)(nucleus: number, position: number): { ipa: string; stress: string; } [projects/sempientor/sempientor-core/src/modules/core/modules/pronunciation-backfill/pronunciation-backfill.service.ts:216]
        └─> PronunciationBackfillService.map(…)(phone: string): string [projects/sempientor/sempientor-core/src/modules/core/modules/pronunciation-backfill/pronunciation-backfill.service.ts:231]
          └─> PronunciationBackfillService.phoneIpa(phone: string): string [projects/sempientor/sempientor-core/src/modules/core/modules/pronunciation-backfill/pronunciation-backfill.service.ts:136]
             ↳ The IPA of one ARPAbet phone, its stress digit read for vowels.
```

**62. `DeterministicModelService.embed`** — depth 6 · exported

```text
🚀 DeterministicModelService.embed(texts: string[], options?: EmbedOptions): Promise<ModelResult<EmbeddingResult>> [projects/sempientor/sempientor-core/src/modules/model/modules/deterministic-model/deterministic-model.service.ts:92]
   ↳ Embeds each text as a unit vector fixed by its hash.
  └─> DeterministicModelService.result(…)(): { model: string; vectors: number[][]; } [projects/sempientor/sempientor-core/src/modules/model/modules/deterministic-model/deterministic-model.service.ts:101]
    └─> DeterministicModelService.map(…)(text: string): number[] [projects/sempientor/sempientor-core/src/modules/model/modules/deterministic-model/deterministic-model.service.ts:103]
      └─> DeterministicModelService.hashVector(text: string, dimensions: number): number[] [projects/sempientor/sempientor-core/src/modules/model/modules/deterministic-model/deterministic-model.service.ts:133]
         ↳ A unit-length vector of `dimensions` numbers fixed by the text's hash.
        └─> DeterministicModelService.digestNumbers(text: string, counter: number): number[] [projects/sempientor/sempientor-core/src/modules/model/modules/deterministic-model/deterministic-model.service.ts:70]
           ↳ The numbers in [-1, 1) that one digest of the text and a counter yields.
          └─> DeterministicModelService.from(…)(_: unknown, word: number): number [projects/sempientor/sempientor-core/src/modules/model/modules/deterministic-model/deterministic-model.service.ts:75]
```

**63. `SurveySemanticService.rankEmptyCells`** — depth 6 · exported

```text
🚀 SurveySemanticService.rankEmptyCells({ axes, points }: ReducedSubspace, bins: number, limit: number): CellRanking [projects/sempientor/sempientor-core/src/modules/similar-senses/modules/survey-semantic/survey-semantic.service.ts:312]
   ↳ Every empty cell of the grid the domain leaves, the best `limit` ranked by how many occupied cells touch them.
  └─> SurveySemanticService.map(…)(…): RankedCell [projects/sempientor/sempientor-core/src/modules/similar-senses/modules/survey-semantic/survey-semantic.service.ts:330]
    └─> SurveySemanticService.rankedCell(…): RankedCell [projects/sempientor/sempientor-core/src/modules/similar-senses/modules/survey-semantic/survey-semantic.service.ts:245]
       ↳ One ranked empty cell: its bounds, its nearest points and its label.
      └─> SurveySemanticService.nearestPoints(…): CellNeighbor[] [projects/sempientor/sempientor-core/src/modules/similar-senses/modules/survey-semantic/survey-semantic.service.ts:186]
         ↳ The domain senses nearest the cell's centre, nearest first, ties by sense id.
        └─> SurveySemanticService.boundsOf(axes: readonly BinnedAxis[], indices: readonly number[]): CellBound[] [projects/sempientor/sempientor-core/src/modules/similar-senses/modules/survey-semantic/survey-semantic.service.ts:58]
           ↳ One bound per axis: the bin's edges, the last bin ending at the maximum.
          └─> SurveySemanticService.map(…)(…): { axis: string; bin: number; bins: number; from: number; to: number; } [projects/sempientor/sempientor-core/src/modules/similar-senses/modules/survey-semantic/survey-semantic.service.ts:62]
```

**64. `LearnPhonotacticsService.toRows`** — depth ≥ 6 · exported

```text
🚀 LearnPhonotacticsService.toRows(counts: PhonotacticCounts): { biphones: BiphoneRow[]; segments: SegmentRow[]; } [projects/sempientor/sempientor-core/src/modules/survey-phonotactic/modules/learn-phonotactics/learn-phonotactics.service.ts:264]
   ↳ Turns counts into rows, each with its share of its position or preceding segment.
  └─> LearnPhonotacticsService.flatMap(…)(this: undefined, slot: "coda" | "nucleus" | "onset"): SegmentRow[] [projects/sempientor/sempientor-core/src/modules/survey-phonotactic/modules/learn-phonotactics/learn-phonotactics.service.ts:283]
    └─> LearnPhonotacticsService.segmentRows(slot: SyllableSlot, counts: ReadonlyMap<string, number>): SegmentRow[] [projects/sempientor/sempientor-core/src/modules/survey-phonotactic/modules/learn-phonotactics/learn-phonotactics.service.ts:114]
       ↳ One slot's rows, each with its share of its position, in a stable order.
      └─> LearnPhonotacticsService.withShares(…): (Entry & { probability: number; })[] [projects/sempientor/sempientor-core/src/modules/survey-phonotactic/modules/learn-phonotactics/learn-phonotactics.service.ts:134]
         ↳ The entries, each with its share of the occurrences in its group.
        └─> LearnPhonotacticsService.flatMap(…)(this: undefined, members: Entry[]): (Entry & { probability: number; })[] [projects/sempientor/sempientor-core/src/modules/survey-phonotactic/modules/learn-phonotactics/learn-phonotactics.service.ts:146]
          └─> LearnPhonotacticsService.reduce(…)(sum: number, { occurrences }: Entry): number [projects/sempientor/sempientor-core/src/modules/survey-phonotactic/modules/learn-phonotactics/learn-phonotactics.service.ts:148]
```

**65. `SurveyPhonotacticService.rankSequences`** — depth ≥ 6 · exported

```text
🚀 SurveyPhonotacticService.rankSequences(…): SequenceRanking [projects/sempientor/sempientor-core/src/modules/survey-phonotactic/survey-phonotactic.service.ts:316]
   ↳ Scores every enumerated sequence, and keeps the `limit` unattested ones that sound most English.
  └─> ScoreWordlikenessService.scoreSyllables(model: WordlikenessModel, syllables: readonly Syllable[]): WordlikenessScore [projects/sempientor/sempientor-core/src/modules/survey-phonotactic/modules/score-wordlikeness/score-wordlikeness.service.ts:105]
     ↳ Scores syllables: the mean log probability of their positioned segments averaged with that of their pairs.
    └─> ScoreWordlikenessService.map(…)(syllable: Syllable): SyllableEvents [projects/sempientor/sempientor-core/src/modules/survey-phonotactic/modules/score-wordlikeness/score-wordlikeness.service.ts:113]
      └─> TranscriptionsService.syllableEvents(syllable: Syllable): SyllableEvents [projects/sempientor/sempientor-core/src/modules/survey-phonotactic/modules/learn-phonotactics/modules/transcriptions/transcriptions.service.ts:113]
         ↳ One syllable's positioned segments and its adjacent pairs, edge markers included.
        └─> TranscriptionsService.flatMap(…)(…): { segment: string; slot: "coda" | "nucleus" | "onset"; slotIndex: number; }[] [projects/sempientor/sempientor-core/src/modules/survey-phonotactic/modules/learn-phonotactics/modules/transcriptions/transcriptions.service.ts:114]
          └─> TranscriptionsService.map(…)(…): { segment: string; slot: "coda" | "nucleus" | "onset"; slotIndex: number; } [projects/sempientor/sempientor-core/src/modules/survey-phonotactic/modules/learn-phonotactics/modules/transcriptions/transcriptions.service.ts:115]
```

**66. `RetrievalQualityService.rank`** — depth 6 · orphan-root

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

**67. `DefineCoinagesService.echoesInstructions`** — depth 5 · exported

```text
🚀 DefineCoinagesService.echoesInstructions(text: string): boolean [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/define-coinages/define-coinages.service.ts:271]
   ↳ Whether the text repeats a stretch of the instructions, or is one.
  └─> DefineCoinagesService.instructionSentences(): string[] [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/define-coinages/define-coinages.service.ts:142]
     ↳ The sentences of the instructions as lower-case words, those long enough to be recognised.
    └─> DefineCoinagesService.filter(…)(sentence: string): boolean [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/define-coinages/define-coinages.service.ts:145]
      └─> DefineCoinagesService.words(text: string): string[] [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/define-coinages/define-coinages.service.ts:200]
         ↳ The lower-case words of a text, without punctuation.
        └─> DefineCoinagesService.filter(…)(word: string): boolean [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/define-coinages/define-coinages.service.ts:204]
```

**68. `ImportReviewService.parseReview`** — depth ≥ 5 · exported

```text
🚀 ImportReviewService.parseReview(text: string): ParsedReview [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/import-review/import-review.service.ts:420]
   ↳ Reads a review file into one entry per section; throws if it is not a `sempientor-review 1` file.
  └─> ImportReviewService.map(…)(section: Section, index: number): ReadSection [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/import-review/import-review.service.ts:444]
    └─> ImportReviewService.readSection(section: Section, row: number): ReadSection [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/import-review/import-review.service.ts:264]
       ↳ A section as a row to apply, or an issue saying why it cannot be.
      └─> ImportReviewService.readIdentity(…): Problem | { readonly coinageId: string; readonly form: string; } [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/import-review/import-review.service.ts:201]
         ↳ The form a heading spells and the uuid of the Coinage line, or what is wrong with them.
        └─> isUuid(value: string): boolean [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/import-review/import-review.constants.ts:19]
           ↳ Whether a string is a uuid.
```

**69. `RenderSummariesService.canonicalJson`** — depth 5 · exported

```text
🚀 RenderSummariesService.canonicalJson(value: unknown): string (cycle) [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/render-summaries/render-summaries.service.ts:191]
   ↳ The value as JSON with every object's keys in order, so equal values give equal text.
  └─> RenderSummariesService.map(…)(item: unknown): string (cycle) [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/render-summaries/render-summaries.service.ts:193]
    └─> RenderSummariesService.map(…)([key, item]: [string, unknown]): string (cycle) [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/render-summaries/render-summaries.service.ts:200]
      └─> RenderSummariesService.toSorted(…)([a]: [string, unknown], [b]: [string, unknown]): number [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/render-summaries/render-summaries.service.ts:198]
        └─> RenderSummariesService.compare(a: string, b: string): number [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/render-summaries/render-summaries.service.ts:54]
           ↳ Strings in code unit order, so the result never follows a locale.
```

**70. `ScoreWordlikenessService.scoreSyllables`** — depth 5 · exported

```text
🚀 ScoreWordlikenessService.scoreSyllables(model: WordlikenessModel, syllables: readonly Syllable[]): WordlikenessScore [projects/sempientor/sempientor-core/src/modules/survey-phonotactic/modules/score-wordlikeness/score-wordlikeness.service.ts:105]
   ↳ Scores syllables: the mean log probability of their positioned segments averaged with that of their pairs.
  └─> ScoreWordlikenessService.map(…)(syllable: Syllable): SyllableEvents [projects/sempientor/sempientor-core/src/modules/survey-phonotactic/modules/score-wordlikeness/score-wordlikeness.service.ts:113]
    └─> TranscriptionsService.syllableEvents(syllable: Syllable): SyllableEvents [projects/sempientor/sempientor-core/src/modules/survey-phonotactic/modules/learn-phonotactics/modules/transcriptions/transcriptions.service.ts:113]
       ↳ One syllable's positioned segments and its adjacent pairs, edge markers included.
      └─> TranscriptionsService.flatMap(…)(…): { segment: string; slot: "coda" | "nucleus" | "onset"; slotIndex: number; }[] [projects/sempientor/sempientor-core/src/modules/survey-phonotactic/modules/learn-phonotactics/modules/transcriptions/transcriptions.service.ts:114]
        └─> TranscriptionsService.map(…)(…): { segment: string; slot: "coda" | "nucleus" | "onset"; slotIndex: number; } [projects/sempientor/sempientor-core/src/modules/survey-phonotactic/modules/learn-phonotactics/modules/transcriptions/transcriptions.service.ts:115]
```

**71. `RankCandidatesService.rankComposed`** — depth 5 · exported

```text
🚀 RankCandidatesService.rankComposed(…): RankedCandidate[] [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/syntax/modules/rank-candidates/rank-candidates.service.ts:386]
   ↳ Orders candidates by how well their parts fit the description, best first, ties by spelling then fewer parts; none is…
  └─> RankCandidatesService.map(…)(…): { candidate: ComposedCandidate; components: { semantic: number; }; score: number; } [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/syntax/modules/rank-candidates/rank-candidates.service.ts:390]
    └─> RankCandidatesService.semanticFit(parts: readonly CandidatePart[], affixShare: number): number [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/syntax/modules/rank-candidates/rank-candidates.service.ts:196]
       ↳ The parts' similarities as one: roots and affixes averaged apart, the affixes weighed by their share, whichever is…
      └─> RankCandidatesService.mean(values: readonly number[]): number [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/syntax/modules/rank-candidates/rank-candidates.service.ts:153]
         ↳ The mean of the values, 0 for none.
        └─> RankCandidatesService.reduce(…)(sum: number, value: number): number [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/syntax/modules/rank-candidates/rank-candidates.service.ts:156]
```

**72. `IngestionService.parseLexiconLine`** — depth 5 · exported

```text
🚀 IngestionService.parseLexiconLine(line: string): ParsedLine [projects/sempientor/sempientor-core/src/modules/core/modules/ingestion/ingestion.service.ts:249]
   ↳ Maps one stream line to its kind; invalid lines are `malformed`, never errors.
  └─> IngestionService.mapEntry(entry: LexiconEntry): LexiconWord [projects/sempientor/sempientor-core/src/modules/core/modules/ingestion/ingestion.service.ts:81]
     ↳ The entry as the word it writes.
    └─> IngestionService.mapSenses(entry: LexiconEntry): LexiconSense[] [projects/sempientor/sempientor-core/src/modules/core/modules/ingestion/ingestion.service.ts:112]
       ↳ The sense, with the lexicon's nested glosses joined parent first.
      └─> IngestionService.flatMap(…)(…): { examples: string[]; gloss: string; }[] [projects/sempientor/sempientor-core/src/modules/core/modules/ingestion/ingestion.service.ts:113]
        └─> IngestionService.flatMap(…)(this: undefined, { text }: { text?: string | undefined; }): string[] [projects/sempientor/sempientor-core/src/modules/core/modules/ingestion/ingestion.service.ts:118]
```

**73. `PronunciationBackfillService.arpabetToIpa`** — depth 5 · exported

```text
🚀 PronunciationBackfillService.arpabetToIpa(phones: string[]): string [projects/sempientor/sempientor-core/src/modules/core/modules/pronunciation-backfill/pronunciation-backfill.service.ts:270]
   ↳ Converts ARPAbet phones to General American IPA, with stress marks and syllable dots.
  └─> PronunciationBackfillService.syllabify(phones: string[]): Syllable[] [projects/sempientor/sempientor-core/src/modules/core/modules/pronunciation-backfill/pronunciation-backfill.service.ts:202]
     ↳ Splits the phones around their vowels, giving each syllable the longest legal onset.
    └─> PronunciationBackfillService.map(…)(nucleus: number, position: number): { ipa: string; stress: string; } [projects/sempientor/sempientor-core/src/modules/core/modules/pronunciation-backfill/pronunciation-backfill.service.ts:216]
      └─> PronunciationBackfillService.map(…)(phone: string): string [projects/sempientor/sempientor-core/src/modules/core/modules/pronunciation-backfill/pronunciation-backfill.service.ts:231]
        └─> PronunciationBackfillService.phoneIpa(phone: string): string [projects/sempientor/sempientor-core/src/modules/core/modules/pronunciation-backfill/pronunciation-backfill.service.ts:136]
           ↳ The IPA of one ARPAbet phone, its stress digit read for vowels.
```

**74. `RetrievalQualityService.rankFunnel`** — depth 5 · exported

```text
🚀 RetrievalQualityService.rankFunnel(…): string[] [projects/sempientor/sempientor-core/src/modules/model/modules/retrieval-quality/retrieval-quality.service.ts:320]
   ↳ Candidate ids as the production funnel returns them: the closest few by the leading slice, then re-ranked by cosine on…
  └─> RetrievalQualityService.rankExact(query: readonly number[], candidates: readonly Candidate[]): string[] [projects/sempientor/sempientor-core/src/modules/model/modules/retrieval-quality/retrieval-quality.service.ts:309]
     ↳ Candidate ids by cosine similarity to the query on the full vector, best first.
    └─> RetrievalQualityService.byDescendingSimilarity(query: readonly number[], candidates: readonly Candidate[]): Candidate[] [projects/sempientor/sempientor-core/src/modules/model/modules/retrieval-quality/retrieval-quality.service.ts:56]
       ↳ Candidates ordered by cosine similarity to `query`, best first.
      └─> RetrievalQualityService.map(…)(candidate: Candidate): { candidate: Candidate; similarity: number; } [projects/sempientor/sempientor-core/src/modules/model/modules/retrieval-quality/retrieval-quality.service.ts:61]
        └─> RetrievalQualityService.cosineSimilarity(left: readonly number[], right: readonly number[]): number [projects/sempientor/sempientor-core/src/modules/model/modules/retrieval-quality/retrieval-quality.service.ts:218]
           ↳ Cosine similarity of two vectors, zero when either has no length.
```

**75. `PlaceAxesService.parseAxis`** — depth ≥ 5 · exported

```text
🚀 PlaceAxesService.parseAxis(text: string): AxisInput [projects/sempientor/sempientor-core/src/modules/similar-senses/modules/survey-semantic/modules/reduce-domain/modules/place-axes/place-axes.service.ts:77]
   ↳ Reads `name=positive vs negative`, each pole a probe expression.
  └─> ProbeExpressionsService.parseProbeExpression(tokens: readonly string[]): ProbeOperand[] [projects/sempientor/sempientor-core/src/modules/similar-senses/modules/survey-semantic/modules/reduce-domain/modules/probe-points/modules/probe-expressions/probe-expressions.service.ts:74]
     ↳ Reads `id`, `0.5*id` and `a + b - c` tokens into signed operands.
    └─> ProbeExpressionsService.readTerm(token: string, sign: number): ProbeOperand [projects/sempientor/sempientor-core/src/modules/similar-senses/modules/survey-semantic/modules/reduce-domain/modules/probe-points/modules/probe-expressions/probe-expressions.service.ts:40]
       ↳ One `[weight*]id` term carrying the sign of the operator before it.
      └─> ProbeExpressionsService.readWeight(token: string, text: string): number [projects/sempientor/sempientor-core/src/modules/similar-senses/modules/survey-semantic/modules/reduce-domain/modules/probe-points/modules/probe-expressions/probe-expressions.service.ts:59]
         ↳ The positive weight written before a `*`.
        └─> ProbeExpressionError.constructor(reason: string): ProbeExpressionError [projects/sempientor/sempientor-core/src/modules/similar-senses/modules/survey-semantic/modules/reduce-domain/modules/probe-points/probe-points.constants.ts:82]
```

**76. `SurveyPhonotacticService.groupOccupants`** — depth 5 · exported

```text
🚀 SurveyPhonotacticService.groupOccupants(rows: readonly OccupantRow[], occupants: Map<string, string[]>): number [projects/sempientor/sempientor-core/src/modules/survey-phonotactic/survey-phonotactic.service.ts:282]
   ↳ Adds the words of each monosyllabic transcription to the entry under its form, and counts the transcriptions the parser…
  └─> TranscriptionsService.parseTranscription(ipa: string): Syllable[] | undefined [projects/sempientor/sempientor-core/src/modules/survey-phonotactic/modules/learn-phonotactics/modules/transcriptions/transcriptions.service.ts:86]
     ↳ Splits a phonemic transcription into syllables, or undefined when its structure is not clean.
    └─> TranscriptionsService.toSyllable(segments: readonly string[]): Syllable | undefined [projects/sempientor/sempientor-core/src/modules/survey-phonotactic/modules/learn-phonotactics/modules/transcriptions/transcriptions.service.ts:58]
       ↳ Splits segments around one run of nucleus segments, undefined unless there is exactly one.
      └─> TranscriptionsService.findIndex(…)(value: string): boolean [projects/sempientor/sempientor-core/src/modules/survey-phonotactic/modules/learn-phonotactics/modules/transcriptions/transcriptions.service.ts:59]
        └─> TranscriptionsService.isNucleus(value: string): boolean [projects/sempientor/sempientor-core/src/modules/survey-phonotactic/modules/learn-phonotactics/modules/transcriptions/transcriptions.service.ts:33]
           ↳ Whether a segment is a vowel, or a consonant marked syllabic.
```

**77. `RetrievalQualityService.rank`** — depth 5 · orphan-root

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

**78. `DefineCoinagesService.definitionPrompt`** — depth 4 · exported

```text
🚀 DefineCoinagesService.definitionPrompt(group: readonly Described[]): string [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/define-coinages/define-coinages.service.ts:260]
   ↳ The request for one group: the instructions, then each candidate in its own numbered tag.
  └─> DefineCoinagesService.map(…)({ description, form }: Described, index: number): string [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/define-coinages/define-coinages.service.ts:264]
    └─> DefineCoinagesService.plain(text: string): string [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/define-coinages/define-coinages.service.ts:154]
       ↳ The text on one line with no angle brackets, so it cannot open or close a tag.
      └─> DefineCoinagesService.oneLine(text: string): string [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/define-coinages/define-coinages.service.ts:149]
         ↳ The text on one line with its whitespace collapsed, trimmed.
```

**79. `ExportCoinagesService.renderCoinage`** — depth 4 · exported

```text
🚀 ExportCoinagesService.renderCoinage(coinage: CoinageEvidence, rank: number): string [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/import-review/modules/export-coinages/export-coinages.service.ts:124]
   ↳ One reading's section, ranked `rank`, with its score, flags, decision and definition.
  └─> ExportCoinagesService.map(…)(part: CoinagePartEvidence): string [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/import-review/modules/export-coinages/export-coinages.service.ts:132]
    └─> ExportCoinagesService.renderPart({ definition, form, kind }: CoinagePartEvidence): string [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/import-review/modules/export-coinages/export-coinages.service.ts:80]
       ↳ A morpheme as ` - form (kind): definition`, the definition only if induced.
      └─> ExportCoinagesService.oneLine(text: string): string [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/import-review/modules/export-coinages/export-coinages.service.ts:63]
         ↳ The text on one line, its whitespace collapsed.
```

**80. `MorphemizeWordService.groupSplitParts`** — depth 4 · exported

```text
🚀 MorphemizeWordService.groupSplitParts(rows: readonly SplitPartRow[]): PlainSequence[] [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/semant/modules/morphemize-word/morphemize-word.service.ts:263]
   ↳ Reads each split of the word as one sequence, stated when Wiktionary lists it.
  └─> MorphemizeWordService.map(…)(parts: SplitPartRow[]): PlainSequence [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/semant/modules/morphemize-word/morphemize-word.service.ts:270]
    └─> MorphemizeWordService.plainSequence(morphemes: PlainSequence["morphemes"], stated: boolean): PlainSequence [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/semant/modules/morphemize-word/morphemize-word.service.ts:351]
       ↳ Builds a sequence, its affixUsage the usage of its non-root pieces.
      └─> MorphemizeWordService.reduce(…)(total: number, { kind, usage }: PlainMorpheme): number [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/semant/modules/morphemize-word/morphemize-word.service.ts:357]
```

**81. `MorphemizeWordService.rankSequences`** — depth 4 · exported

```text
🚀 MorphemizeWordService.rankSequences(sequences: readonly PlainSequence[]): PlainSequence[] [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/semant/modules/morphemize-word/morphemize-word.service.ts:375]
   ↳ Orders sequences: stated first, then fewest morphemes, most used affixes, key.
  └─> MorphemizeWordService.toSorted(…)(a: PlainSequence, b: PlainSequence): number [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/semant/modules/morphemize-word/morphemize-word.service.ts:377]
    └─> MorphemizeWordService.sequenceKey(sequence: PlainSequence): string [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/semant/modules/morphemize-word/morphemize-word.service.ts:386]
       ↳ The pieces of a sequence as one string, which names it.
      └─> MorphemizeWordService.map(…)({ form, kind }: PlainMorpheme): string [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/semant/modules/morphemize-word/morphemize-word.service.ts:388]
```

**82. `DeterministicModelService.generate`** — depth ≥ 4 · exported

```text
🚀 DeterministicModelService.generate(_tier: InferenceTier, prompt: string): Promise<ModelResult<string>> [projects/sempientor/sempientor-core/src/modules/model/modules/deterministic-model/deterministic-model.service.ts:108]
   ↳ Replays the text captured for the prompt.
  └─> DeterministicModelService.result(…)(): string [projects/sempientor/sempientor-core/src/modules/model/modules/deterministic-model/deterministic-model.service.ts:112]
    └─> DeterministicModelService.captured(prompt: string): unknown [projects/sempientor/sempientor-core/src/modules/model/modules/deterministic-model/deterministic-model.service.ts:59]
       ↳ The captured response to a prompt, or an error when none was captured.
      └─> MissingCapturedResponseError.constructor(prompt: string): MissingCapturedResponseError [projects/sempientor/sempientor-core/src/modules/model/modules/deterministic-model/deterministic-model.constants.ts:44]
```

**83. `DeterministicModelService.generateStructured`** — depth ≥ 4 · exported

```text
🚀 DeterministicModelService.generateStructured(…): Promise<ModelResult<Output>> [projects/sempientor/sempientor-core/src/modules/model/modules/deterministic-model/deterministic-model.service.ts:124]
   ↳ Replays the structure captured for the prompt, validated by the schema.
  └─> DeterministicModelService.result(…)(): Output [projects/sempientor/sempientor-core/src/modules/model/modules/deterministic-model/deterministic-model.service.ts:129]
    └─> DeterministicModelService.captured(prompt: string): unknown [projects/sempientor/sempientor-core/src/modules/model/modules/deterministic-model/deterministic-model.service.ts:59]
       ↳ The captured response to a prompt, or an error when none was captured.
      └─> MissingCapturedResponseError.constructor(prompt: string): MissingCapturedResponseError [projects/sempientor/sempientor-core/src/modules/model/modules/deterministic-model/deterministic-model.constants.ts:44]
```

**84. `RetrievalQualityService.buildSample`** — depth 4 · exported

```text
🚀 RetrievalQualityService.buildSample(lines: readonly string[], source: string): QualitySample [projects/sempientor/sempientor-core/src/modules/model/modules/retrieval-quality/retrieval-quality.service.ts:186]
   ↳ Builds the corpus and queries from lexicon lines: four senses per English entry, minus short glosses, forms and repeats.
  └─> RetrievalQualityService.queriesOf(records: readonly SampleRecord[]): QualitySample["queries"] [projects/sempientor/sempientor-core/src/modules/model/modules/retrieval-quality/retrieval-quality.service.ts:140]
     ↳ A query for each sense that lists synonyms headed by other senses of the corpus.
    └─> RetrievalQualityService.flatMap(…)(…): { expected: string[]; senseId: string; }[] [projects/sempientor/sempientor-core/src/modules/model/modules/retrieval-quality/retrieval-quality.service.ts:144]
      └─> RetrievalQualityService.map(…)(word: string): string [projects/sempientor/sempientor-core/src/modules/model/modules/retrieval-quality/retrieval-quality.service.ts:145]
```

**85. `RetrievalQualityService.rankExact`** — depth 4 · exported

```text
🚀 RetrievalQualityService.rankExact(query: readonly number[], candidates: readonly Candidate[]): string[] [projects/sempientor/sempientor-core/src/modules/model/modules/retrieval-quality/retrieval-quality.service.ts:309]
   ↳ Candidate ids by cosine similarity to the query on the full vector, best first.
  └─> RetrievalQualityService.byDescendingSimilarity(query: readonly number[], candidates: readonly Candidate[]): Candidate[] [projects/sempientor/sempientor-core/src/modules/model/modules/retrieval-quality/retrieval-quality.service.ts:56]
     ↳ Candidates ordered by cosine similarity to `query`, best first.
    └─> RetrievalQualityService.map(…)(candidate: Candidate): { candidate: Candidate; similarity: number; } [projects/sempientor/sempientor-core/src/modules/model/modules/retrieval-quality/retrieval-quality.service.ts:61]
      └─> RetrievalQualityService.cosineSimilarity(left: readonly number[], right: readonly number[]): number [projects/sempientor/sempientor-core/src/modules/model/modules/retrieval-quality/retrieval-quality.service.ts:218]
         ↳ Cosine similarity of two vectors, zero when either has no length.
```

**86. `RetrievalQualityService.scoreRankings`** — depth ≥ 4 · exported

```text
🚀 RetrievalQualityService.scoreRankings(queries: readonly RankedQuery[]): RetrievalMetrics [projects/sempientor/sempientor-core/src/modules/model/modules/retrieval-quality/retrieval-quality.service.ts:343]
   ↳ Recall at one, recall at ten and MRR over the queries' rankings.
  └─> RetrievalQualityService.map(…)(query: RankedQuery): number [projects/sempientor/sempientor-core/src/modules/model/modules/retrieval-quality/retrieval-quality.service.ts:344]
    └─> RetrievalQualityService.firstRank({ expected, ranking }: RankedQuery): number [projects/sempientor/sempientor-core/src/modules/model/modules/retrieval-quality/retrieval-quality.service.ts:109]
       ↳ The place of the first expected id in the ranking, counted from 1; 0 when absent.
      └─> RetrievalQualityService.findIndex(…)(id: string): boolean [projects/sempientor/sempientor-core/src/modules/model/modules/retrieval-quality/retrieval-quality.service.ts:110]
```

**87. `ProbeExpressionsService.parseProbeExpression`** — depth ≥ 4 · exported

```text
🚀 ProbeExpressionsService.parseProbeExpression(tokens: readonly string[]): ProbeOperand[] [projects/sempientor/sempientor-core/src/modules/similar-senses/modules/survey-semantic/modules/reduce-domain/modules/probe-points/modules/probe-expressions/probe-expressions.service.ts:74]
   ↳ Reads `id`, `0.5*id` and `a + b - c` tokens into signed operands.
  └─> ProbeExpressionsService.readTerm(token: string, sign: number): ProbeOperand [projects/sempientor/sempientor-core/src/modules/similar-senses/modules/survey-semantic/modules/reduce-domain/modules/probe-points/modules/probe-expressions/probe-expressions.service.ts:40]
     ↳ One `[weight*]id` term carrying the sign of the operator before it.
    └─> ProbeExpressionsService.readWeight(token: string, text: string): number [projects/sempientor/sempientor-core/src/modules/similar-senses/modules/survey-semantic/modules/reduce-domain/modules/probe-points/modules/probe-expressions/probe-expressions.service.ts:59]
       ↳ The positive weight written before a `*`.
      └─> ProbeExpressionError.constructor(reason: string): ProbeExpressionError [projects/sempientor/sempientor-core/src/modules/similar-senses/modules/survey-semantic/modules/reduce-domain/modules/probe-points/probe-points.constants.ts:82]
```

**88. `LearnPhonotacticsService.tally`** — depth 4 · exported

```text
🚀 LearnPhonotacticsService.tally(…): void [projects/sempientor/sempientor-core/src/modules/survey-phonotactic/modules/learn-phonotactics/learn-phonotactics.service.ts:240]
   ↳ Adds each syllable's positions and adjacent pairs to `counts`, `weight` times.
  └─> TranscriptionsService.syllableEvents(syllable: Syllable): SyllableEvents [projects/sempientor/sempientor-core/src/modules/survey-phonotactic/modules/learn-phonotactics/modules/transcriptions/transcriptions.service.ts:113]
     ↳ One syllable's positioned segments and its adjacent pairs, edge markers included.
    └─> TranscriptionsService.flatMap(…)(…): { segment: string; slot: "coda" | "nucleus" | "onset"; slotIndex: number; }[] [projects/sempientor/sempientor-core/src/modules/survey-phonotactic/modules/learn-phonotactics/modules/transcriptions/transcriptions.service.ts:114]
      └─> TranscriptionsService.map(…)(…): { segment: string; slot: "coda" | "nucleus" | "onset"; slotIndex: number; } [projects/sempientor/sempientor-core/src/modules/survey-phonotactic/modules/learn-phonotactics/modules/transcriptions/transcriptions.service.ts:115]
```

**89. `SurveyPhonotacticService.enumerateSyllables`** — depth ≥ 4 · exported

```text
🚀 SurveyPhonotacticService.enumerateSyllables(inventory: Inventory, bounds: SlotBounds): Generator<Syllable> [projects/sempientor/sempientor-core/src/modules/survey-phonotactic/survey-phonotactic.service.ts:229]
   ↳ Every monosyllable the inventory allows: each position holds a shown segment, and each adjacent pair, edges included,…
  └─> SurveyPhonotacticService.memoize(…)(): PhonotacticRun[] [projects/sempientor/sempientor-core/src/modules/survey-phonotactic/survey-phonotactic.service.ts:242]
    └─> SurveyPhonotacticService.runs(…): PhonotacticRun[] [projects/sempientor/sempientor-core/src/modules/survey-phonotactic/survey-phonotactic.service.ts:156]
       ↳ Every run of shown segments, up to `maximum` long, that may follow `previous`, the empty run first.
      └─> SurveyPhonotacticService.grow(run: PhonotacticRun): void [projects/sempientor/sempientor-core/src/modules/survey-phonotactic/survey-phonotactic.service.ts:166]
         ↳ Records the run, then extends it by each shown segment that may follow its last.
```

**90. `SynthesizeDefinitionsService.check`** — depth 4 · orphan-root

```text
🚀 SynthesizeDefinitionsService.check(entry: unknown): CheckedSynthesis [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/semant/modules/synthesize-definitions/synthesize-definitions.service.ts:163]
  └─> SynthesizeDefinitionsService.checkEntry(entry: unknown): CheckedSynthesis [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/semant/modules/synthesize-definitions/synthesize-definitions.service.ts:58]
     ↳ One entry of a reply as a synthesis within the caps, or the reason it is not one.
    └─> SynthesizeDefinitionsService.map(…)(alternative: string): string [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/semant/modules/synthesize-definitions/synthesize-definitions.service.ts:66]
      └─> ModelRepliesService.oneLine(text: string): string [projects/sempientor/sempientor-core/src/modules/model/modules/model-replies/model-replies.service.ts:37]
         ↳ The text on one line with its whitespace collapsed, trimmed.
```

**91. `MorphemizeWordService.mergeSequences`** — depth 3 · exported

```text
🚀 MorphemizeWordService.mergeSequences(sequences: readonly PlainSequence[]): PlainSequence[] [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/semant/modules/morphemize-word/morphemize-word.service.ts:286]
   ↳ Merges sequences by their pieces, the first of each kept; stated come first.
  └─> MorphemizeWordService.sequenceKey(sequence: PlainSequence): string [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/semant/modules/morphemize-word/morphemize-word.service.ts:386]
     ↳ The pieces of a sequence as one string, which names it.
    └─> MorphemizeWordService.map(…)({ form, kind }: PlainMorpheme): string [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/semant/modules/morphemize-word/morphemize-word.service.ts:388]
```

**92. `MorphemizeWordService.splitSequence`** — depth 3 · exported

```text
🚀 MorphemizeWordService.splitSequence(split: Split, root: RootForm): PlainSequence [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/semant/modules/morphemize-word/morphemize-word.service.ts:393]
   ↳ Reads a split as a sequence, prefixes then root then suffixes.
  └─> MorphemizeWordService.plainSequence(morphemes: PlainSequence["morphemes"], stated: boolean): PlainSequence [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/semant/modules/morphemize-word/morphemize-word.service.ts:351]
     ↳ Builds a sequence, its affixUsage the usage of its non-root pieces.
    └─> MorphemizeWordService.reduce(…)(total: number, { kind, usage }: PlainMorpheme): number [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/semant/modules/morphemize-word/morphemize-word.service.ts:357]
```

**93. `SelectReadingsService.selectReadings`** — depth 3 · exported

```text
🚀 SelectReadingsService.selectReadings(…): { found: number; note: null | string; sequences: MorphemeSequence[]; } [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/semant/modules/select-readings/select-readings.service.ts:267]
   ↳ The readings to answer with, after skipping `offset` and limited, without an attested word's own unless the dictionary…
  └─> SelectReadingsService.filter(…)(sequence: MorphemeSequence): boolean [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/semant/modules/select-readings/select-readings.service.ts:274]
    └─> SelectReadingsService.isWholeWord(sequence: MorphemeSequence): boolean [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/semant/modules/select-readings/select-readings.service.ts:253]
       ↳ Whether a reading is a single root, which for a word of the lexicon is the word itself.
```

**94. `ScoreWordlikenessService.loadModel`** — depth 3 · exported

```text
🚀 ScoreWordlikenessService.loadModel(): Promise<WordlikenessModel> [projects/sempientor/sempientor-core/src/modules/survey-phonotactic/modules/score-wordlikeness/score-wordlikeness.service.ts:87]
   ↳ Reads every learned row into a model, failing when either table is empty.
  └─> ScoreWordlikenessService.buildWordlikenessModel(…): WordlikenessModel [projects/sempientor/sempientor-core/src/modules/survey-phonotactic/modules/score-wordlikeness/score-wordlikeness.service.ts:58]
     ↳ Indexes the learned rows, and sets the floor to the lesser of the option and half the rarest seen probability.
    └─> ScoreWordlikenessService.map(…)({ probability }: SegmentProbability): number [projects/sempientor/sempientor-core/src/modules/survey-phonotactic/modules/score-wordlikeness/score-wordlikeness.service.ts:65]
```

**95. `RankCandidatesService.interpretCommentary`** — depth ≥ 3 · exported

```text
🚀 RankCandidatesService.interpretCommentary(output: z.output<typeof commentaryReplySchema>, size: number): unknown[] [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/syntax/modules/rank-candidates/rank-candidates.service.ts:305]
   ↳ Each candidate's first entry in the reply, by index; one it does not name stays undefined.
  └─> RankCandidatesService.placeEntries(…)(entry: unknown): number [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/syntax/modules/rank-candidates/rank-candidates.service.ts:312]
    └─> RankCandidatesService.numberOf(entry: unknown): number [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/syntax/modules/rank-candidates/rank-candidates.service.ts:160]
       ↳ The number an entry names, or 0 when it names none.
```

**96. `RankCandidatesService.judgedInput`** — depth 3 · exported

```text
🚀 RankCandidatesService.judgedInput(candidate: MeaningJudgeInput): string [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/syntax/modules/rank-candidates/rank-candidates.service.ts:347]
   ↳ What the judge is shown of a candidate, and with the instructions what is hashed as its input.
  └─> RankCandidatesService.map(…)({ gloss, lemma, partOfSpeech }: SimilarWordSense, index: number): string [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/syntax/modules/rank-candidates/rank-candidates.service.ts:349]
    └─> RankCandidatesService.angleFree(text: string): string [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/syntax/modules/rank-candidates/rank-candidates.service.ts:64]
       ↳ The text on one line with no angle brackets, so it cannot open or close a tag.
```

**97. `DiffAffixSensesService.agreement`** — depth 3 · exported

```text
🚀 DiffAffixSensesService.agreement(first: string, second: string): number [projects/sempientor/sempientor-core/src/modules/induce-definitions/modules/diff-affix-senses/diff-affix-senses.service.ts:115]
   ↳ The share of all the content words of two texts that both have.
  └─> DiffAffixSensesService.contentWords(text: string): Set<string> [projects/sempientor/sempientor-core/src/modules/induce-definitions/modules/diff-affix-senses/diff-affix-senses.service.ts:42]
     ↳ The distinct content words of a text, lowercased.
    └─> DiffAffixSensesService.filter(…)(word: string): boolean [projects/sempientor/sempientor-core/src/modules/induce-definitions/modules/diff-affix-senses/diff-affix-senses.service.ts:47]
```

**98. `DeterministicModelService.hashVector`** — depth 3 · exported

```text
🚀 DeterministicModelService.hashVector(text: string, dimensions: number): number[] [projects/sempientor/sempientor-core/src/modules/model/modules/deterministic-model/deterministic-model.service.ts:133]
   ↳ A unit-length vector of `dimensions` numbers fixed by the text's hash.
  └─> DeterministicModelService.digestNumbers(text: string, counter: number): number[] [projects/sempientor/sempientor-core/src/modules/model/modules/deterministic-model/deterministic-model.service.ts:70]
     ↳ The numbers in [-1, 1) that one digest of the text and a counter yields.
    └─> DeterministicModelService.from(…)(_: unknown, word: number): number [projects/sempientor/sempientor-core/src/modules/model/modules/deterministic-model/deterministic-model.service.ts:75]
```

**99. `ProbeExpressionsService.parseSenseReference`** — depth ≥ 3 · exported

```text
🚀 ProbeExpressionsService.parseSenseReference(reference: string): SenseReference [projects/sempientor/sempientor-core/src/modules/similar-senses/modules/survey-semantic/modules/reduce-domain/modules/probe-points/modules/probe-expressions/probe-expressions.service.ts:101]
   ↳ Reads a sense id, or `lemma`, `lemma#pos` or `lemma#pos#position`.
  └─> ProbeExpressionsService.isReferenceShape(parts: readonly string[]): boolean [projects/sempientor/sempientor-core/src/modules/similar-senses/modules/survey-semantic/modules/reduce-domain/modules/probe-points/modules/probe-expressions/probe-expressions.service.ts:27]
     ↳ One to three non-empty parts, the third a whole number that fits the `int` column.
    └─> ProbeExpressionsService.every(…)(part: string, index: number): boolean [projects/sempientor/sempientor-core/src/modules/similar-senses/modules/survey-semantic/modules/reduce-domain/modules/probe-points/modules/probe-expressions/probe-expressions.service.ts:31]
```

**100. `ProbePointsService.combineOperands`** — depth 3 · exported

```text
🚀 ProbePointsService.combineOperands(…): number[] | null [projects/sempientor/sempientor-core/src/modules/similar-senses/modules/survey-semantic/modules/reduce-domain/modules/probe-points/probe-points.service.ts:139]
   ↳ The weighted sum of the operands' unit vectors, scaled to unit length.
  └─> ProbePointsService.normalize(vector: readonly number[]): null | number[] [projects/sempientor/sempientor-core/src/modules/similar-senses/modules/survey-semantic/modules/reduce-domain/modules/probe-points/probe-points.service.ts:55]
     ↳ The vector scaled to unit length, or null when it has none.
    └─> ProbePointsService.map(…)(value: number): number [projects/sempientor/sempientor-core/src/modules/similar-senses/modules/survey-semantic/modules/reduce-domain/modules/probe-points/probe-points.service.ts:62]
```

**101. `SurveySemanticService.cellLabel`** — depth 3 · exported

```text
🚀 SurveySemanticService.cellLabel(axes: readonly BinnedAxis[], indices: readonly number[]): string [projects/sempientor/sempientor-core/src/modules/similar-senses/modules/survey-semantic/survey-semantic.service.ts:298]
   ↳ The label of a cell: each axis with its one-based bin out of the axis's bins.
  └─> SurveySemanticService.cellKey(bounds: readonly Pick<CellBound, "axis" | "bin" | "bins">[]): string [projects/sempientor/sempientor-core/src/modules/similar-senses/modules/survey-semantic/survey-semantic.service.ts:77]
     ↳ The cell's identity: each axis with its one-based bin out of the axis's bins.
    └─> SurveySemanticService.map(…)({ axis, bin, bins }: Pick<CellBound, "axis" | "bin" | "bins">): string [projects/sempientor/sempientor-core/src/modules/similar-senses/modules/survey-semantic/survey-semantic.service.ts:81]
```

**102. `SurveyPhonotacticService.buildInventory`** — depth 3 · exported

```text
🚀 SurveyPhonotacticService.buildInventory(…): Inventory [projects/sempientor/sempientor-core/src/modules/survey-phonotactic/survey-phonotactic.service.ts:190]
   ↳ Indexes the rows the corpus shows often enough: the segments at each position and the pairs.
  └─> SurveyPhonotacticService.sort(…)(a: string, b: string): number [projects/sempientor/sempientor-core/src/modules/survey-phonotactic/survey-phonotactic.service.ts:207]
    └─> TranscriptionsService.compareText(a: string, b: string): number [projects/sempientor/sempientor-core/src/modules/survey-phonotactic/modules/learn-phonotactics/modules/transcriptions/transcriptions.service.ts:77]
       ↳ Orders segments and forms by code unit, so row order never depends on the locale.
```

**103. `RankCandidatesService.check`** — depth 3 · orphan-root

```text
🚀 RankCandidatesService.check(entry: unknown): CheckedCommentary [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/syntax/modules/rank-candidates/rank-candidates.service.ts:412]
  └─> RankCandidatesService.checkCommentary(entry: unknown): CheckedCommentary [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/syntax/modules/rank-candidates/rank-candidates.service.ts:220]
     ↳ One entry of a reply as commentary within the caps, or the reason it is not.
    └─> ModelRepliesService.oneLine(text: string): string [projects/sempientor/sempientor-core/src/modules/model/modules/model-replies/model-replies.service.ts:37]
       ↳ The text on one line with its whitespace collapsed, trimmed.
```

**104. `LoadFrequenciesService.commit`** — depth 3 · orphan-root

```text
🚀 LoadFrequenciesService.commit(lines: string[], manager: EntityManager): Promise<LoadFrequenciesSummary> [projects/sempientor/sempientor-core/src/modules/core/modules/ingestion/modules/load-frequencies/load-frequencies.service.ts:88]
  └─> LoadFrequenciesService.commitFrequencies(…): Promise<LoadFrequenciesSummary> [projects/sempientor/sempientor-core/src/modules/core/modules/ingestion/modules/load-frequencies/load-frequencies.service.ts:38]
     ↳ Upserts one corpus batch, then reports it.
    └─> LoadFrequenciesService.parseFrequencyLine(line: string): ParsedFrequencyLine [projects/sempientor/sempientor-core/src/modules/core/modules/ingestion/modules/load-frequencies/load-frequencies.service.ts:96]
       ↳ Reads one line as a word and its count; anything else is `malformed`, never an error.
```

**105. `AssaySurveyService.waveSize`** — depth 2 · exported

```text
🚀 AssaySurveyService.waveSize(state: AssayState): number [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/assay-survey/assay-survey.service.ts:235]
   ↳ Coinages in the next wave: one embedding request's worth, or what the budget can carry through every phase.
  └─> AssaySurveyService.remainingOf(state: AssayState): number [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/assay-survey/assay-survey.service.ts:230]
     ↳ The readings the invocation may still process, unlimited when it has no budget.
```

**106. `DefineCoinagesService.interpretReply`** — depth 2 · exported

```text
🚀 DefineCoinagesService.interpretReply(…): (string | undefined)[] [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/define-coinages/define-coinages.service.ts:282]
   ↳ Each position's first definition in the reply; a position it does not name stays undefined.
  └─> DefineCoinagesService.from(…)(): string | undefined [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/define-coinages/define-coinages.service.ts:288]
```

**107. `ImportReviewService.renderSummary`** — depth 2 · exported

```text
🚀 ImportReviewService.renderSummary(summary: Omit<ImportReviewSummary, "text">): string [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/import-review/import-review.service.ts:451]
   ↳ The summary's text: counts per decision, what awaits a definition, and each error.
  └─> ImportReviewService.tallyLine(name: string, counts: DecisionTally): string [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/import-review/import-review.service.ts:373]
     ↳ One line of the summary: a decision's counts.
```

**108. `MorphemizeWordService.caseVariants`** — depth 2 · exported

```text
🚀 MorphemizeWordService.caseVariants(forms: readonly string[]): string[] [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/semant/modules/morphemize-word/morphemize-word.service.ts:250]
   ↳ The spellings a lemma may take: lowercase, capitalized and upper case.
  └─> MorphemizeWordService.flatMap(…)(this: undefined, form: string): string[] [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/semant/modules/morphemize-word/morphemize-word.service.ts:253]
```

**109. `MorphemizeWordService.plainSequence`** — depth 2 · exported

```text
🚀 MorphemizeWordService.plainSequence(morphemes: PlainSequence["morphemes"], stated: boolean): PlainSequence [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/semant/modules/morphemize-word/morphemize-word.service.ts:351]
   ↳ Builds a sequence, its affixUsage the usage of its non-root pieces.
  └─> MorphemizeWordService.reduce(…)(total: number, { kind, usage }: PlainMorpheme): number [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/semant/modules/morphemize-word/morphemize-word.service.ts:357]
```

**110. `MorphemizeWordService.preferDecomposed`** — depth 2 · exported

```text
🚀 MorphemizeWordService.preferDecomposed(sequences: readonly PlainSequence[]): PlainSequence[] [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/semant/modules/morphemize-word/morphemize-word.service.ts:366]
   ↳ Drops the whole word as one root only when an etymology states a breakdown.
  └─> MorphemizeWordService.some(…)({ morphemes, stated }: PlainSequence): boolean [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/semant/modules/morphemize-word/morphemize-word.service.ts:368]
```

**111. `MorphemizeWordService.sequenceKey`** — depth 2 · exported

```text
🚀 MorphemizeWordService.sequenceKey(sequence: PlainSequence): string [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/semant/modules/morphemize-word/morphemize-word.service.ts:386]
   ↳ The pieces of a sequence as one string, which names it.
  └─> MorphemizeWordService.map(…)({ form, kind }: PlainMorpheme): string [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/semant/modules/morphemize-word/morphemize-word.service.ts:388]
```

**112. `SelectReadingsService.groupDictionary`** — depth 2 · exported

```text
🚀 SelectReadingsService.groupDictionary(senses: readonly WordSense[]): SemantDictionaryEntry[] [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/semant/modules/select-readings/select-readings.service.ts:223]
   ↳ The attested senses grouped by entry, in the order given; an entry is a part of speech and etymology number.
  └─> SelectReadingsService.find(…)(candidate: { entry: SemantDictionaryEntry; key: string; }): boolean [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/semant/modules/select-readings/select-readings.service.ts:228]
```

**113. `SelectReadingsService.toReadings`** — depth 2 · exported

```text
🚀 SelectReadingsService.toReadings(…): SemantReading[] [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/semant/modules/select-readings/select-readings.service.ts:286]
   ↳ The sequences as readings numbered from `offset` + 1, each with the verdict at its index; a sequence with no verdict…
  └─> SelectReadingsService.map(…)(…): { affixUsage: number; failure: string | null; morphemes: MorphemeInSequence[]; sequence: number; stated: boolean; synthesis: Synthesis | null; } [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/semant/modules/select-readings/select-readings.service.ts:291]
```

**114. `SelectReadingsService.verdictsOf`** — depth 2 · exported

```text
🚀 SelectReadingsService.verdictsOf(definitions: SynthesizedDefinitions, size: number): SemantVerdict[] [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/semant/modules/select-readings/select-readings.service.ts:302]
   ↳ One verdict per sequence given to the synthesizer, by its 0-based index; an index outside them is ignored.
  └─> SelectReadingsService.from(…)(): { failure: string; synthesis: null; } [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/semant/modules/select-readings/select-readings.service.ts:306]
```

**115. `ScoreWordlikenessService.buildWordlikenessModel`** — depth 2 · exported

```text
🚀 ScoreWordlikenessService.buildWordlikenessModel(…): WordlikenessModel [projects/sempientor/sempientor-core/src/modules/survey-phonotactic/modules/score-wordlikeness/score-wordlikeness.service.ts:58]
   ↳ Indexes the learned rows, and sets the floor to the lesser of the option and half the rarest seen probability.
  └─> ScoreWordlikenessService.map(…)({ probability }: SegmentProbability): number [projects/sempientor/sempientor-core/src/modules/survey-phonotactic/modules/score-wordlikeness/score-wordlikeness.service.ts:65]
```

**116. `RankCandidatesService.checkCommentary`** — depth 2 · exported

```text
🚀 RankCandidatesService.checkCommentary(entry: unknown): CheckedCommentary [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/syntax/modules/rank-candidates/rank-candidates.service.ts:220]
   ↳ One entry of a reply as commentary within the caps, or the reason it is not.
  └─> ModelRepliesService.oneLine(text: string): string [projects/sempientor/sempientor-core/src/modules/model/modules/model-replies/model-replies.service.ts:37]
     ↳ The text on one line with its whitespace collapsed, trimmed.
```

**117. `RankCandidatesService.interpretJudgments`** — depth 2 · exported

```text
🚀 RankCandidatesService.interpretJudgments(…): (string[] | undefined)[] [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/syntax/modules/rank-candidates/rank-candidates.service.ts:317]
   ↳ The reply as the sense ids each candidate's judgment names, by position; one missing, repeated or naming no listed…
  └─> RankCandidatesService.from(…)(): string[] | undefined [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/syntax/modules/rank-candidates/rank-candidates.service.ts:323]
```

**118. `RankCandidatesService.judgmentPrompt`** — depth 2 · exported

```text
🚀 RankCandidatesService.judgmentPrompt(inputs: readonly string[]): string [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/syntax/modules/rank-candidates/rank-candidates.service.ts:362]
   ↳ The request for one group: the instructions, then each candidate in its own numbered tag.
  └─> RankCandidatesService.map(…)(input: string, index: number): string [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/syntax/modules/rank-candidates/rank-candidates.service.ts:366]
```

**119. `RankCandidatesService.settleCommentary`** — depth ≥ 2 · exported

```text
🚀 RankCandidatesService.settleCommentary(named: readonly unknown[] | undefined, candidate: number): CheckedCommentary [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/syntax/modules/rank-candidates/rank-candidates.service.ts:407]
   ↳ A candidate's entry as commentary, or the reason it has none: no usable reply, no entry, or one that fails its checks.
  └─> ModelRepliesService.settleEntry(…): Checked | { readonly reason: string; } [projects/sempientor/sempientor-core/src/modules/model/modules/model-replies/model-replies.service.ts:80]
     ↳ An entry's checked result, or the reason it has none: no usable reply, no entry at its place, or what its check says.
```

**120. `DiscoverAffixesService.restoredStems`** — depth 2 · exported

```text
🚀 DiscoverAffixesService.restoredStems(stem: string, kind: "prefix" | "suffix"): string[] [projects/sempientor/sempientor-core/src/modules/discover-affixes/discover-affixes.service.ts:339]
   ↳ Words a stem may stand for, literal first: the stem, an `e` restored, undoubled, or `i` as `y`; prefixes never restore.
  └─> DiscoverAffixesService.isConsonant(letter: string): boolean [projects/sempientor/sempientor-core/src/modules/discover-affixes/discover-affixes.service.ts:232]
     ↳ Whether `letter` is a consonant, the only kind a stem doubles.
```

**121. `InduceDefinitionsService.definitionPrompt`** — depth 2 · exported

```text
🚀 InduceDefinitionsService.definitionPrompt(evidence: AffixEvidence): string [projects/sempientor/sempientor-core/src/modules/induce-definitions/induce-definitions.service.ts:293]
   ↳ The prompt that asks for one sense's definition; the same evidence gives the same text.
  └─> InduceDefinitionsService.affixLabel(form: string, kind: string): string [projects/sempientor/sempientor-core/src/modules/induce-definitions/induce-definitions.service.ts:278]
     ↳ The affix as a dictionary writes it: `un-`, `-er`, or the bare form.
```

**122. `PlaceAxesService.axisFrame`** — depth 2 · exported

```text
🚀 PlaceAxesService.axisFrame(positive: readonly number[], negative: readonly number[]): AxisFrame | null [projects/sempientor/sempientor-core/src/modules/similar-senses/modules/survey-semantic/modules/reduce-domain/modules/place-axes/place-axes.service.ts:38]
   ↳ The direction between two unit points, or null when they coincide.
  └─> PlaceAxesService.map(…)(value: number, index: number): number [projects/sempientor/sempientor-core/src/modules/similar-senses/modules/survey-semantic/modules/reduce-domain/modules/place-axes/place-axes.service.ts:43]
```

**123. `PlaceAxesService.coordinateOf`** — depth 2 · exported

```text
🚀 PlaceAxesService.coordinateOf(vector: readonly number[], { direction, separation }: AxisFrame): number [projects/sempientor/sempientor-core/src/modules/similar-senses/modules/survey-semantic/modules/reduce-domain/modules/place-axes/place-axes.service.ts:58]
   ↳ A vector's cosine along the axis over half the pole separation: poles at -1 and +1.
  └─> PlaceAxesService.reduce(…)(sum: number, value: number, index: number): number [projects/sempientor/sempientor-core/src/modules/similar-senses/modules/survey-semantic/modules/reduce-domain/modules/place-axes/place-axes.service.ts:69]
```

**124. `PlaceAxesService.summarize`** — depth 2 · exported

```text
🚀 PlaceAxesService.summarize(values: readonly number[]): AxisSummary [projects/sempientor/sempientor-core/src/modules/similar-senses/modules/survey-semantic/modules/reduce-domain/modules/place-axes/place-axes.service.ts:103]
   ↳ The extremes, mean and standard deviation of the values.
  └─> PlaceAxesService.reduce(…)(sum: number, value: number): number [projects/sempientor/sempientor-core/src/modules/similar-senses/modules/survey-semantic/modules/reduce-domain/modules/place-axes/place-axes.service.ts:104]
```

**125. `SurveySemanticService.binAxes`** — depth 2 · exported

```text
🚀 SurveySemanticService.binAxes(axes: readonly ReducedAxis[], bins: number): BinnedAxis[] [projects/sempientor/sempientor-core/src/modules/similar-senses/modules/survey-semantic/survey-semantic.service.ts:270]
   ↳ Cuts each axis into `bins` equal bins between its extremes; an axis with no width is one bin.
  └─> SurveySemanticService.map(…)(…): { bins: number; maximum: number; minimum: number; name: string; } [projects/sempientor/sempientor-core/src/modules/similar-senses/modules/survey-semantic/survey-semantic.service.ts:271]
```

**126. `SurveyPhonotacticService.compareGaps`** — depth 2 · exported

```text
🚀 SurveyPhonotacticService.compareGaps(a: RankedGap, b: RankedGap): number [projects/sempientor/sempientor-core/src/modules/survey-phonotactic/survey-phonotactic.service.ts:221]
   ↳ Highest score first, then by form, so ties never depend on arrival order.
  └─> TranscriptionsService.compareText(a: string, b: string): number [projects/sempientor/sempientor-core/src/modules/survey-phonotactic/modules/learn-phonotactics/modules/transcriptions/transcriptions.service.ts:77]
     ↳ Orders segments and forms by code unit, so row order never depends on the locale.
```

**127. `refine(…)`** — depth 2 · orphan-root

```text
🚀 refine(…)(…): boolean [projects/sempientor/sempientor-core/src/modules/similar-senses/modules/survey-semantic/modules/reduce-domain/reduce-domain.constants.ts:40]
  └─> map(…)(…): string [projects/sempientor/sempientor-core/src/modules/similar-senses/modules/survey-semantic/modules/reduce-domain/reduce-domain.constants.ts:41]
```

**128. `FileImportService.commit`** — depth ≥ 2 · orphan-root

```text
🚀 FileImportService.commit(lines: string[]): Promise<Readonly<Record<Count, number>>> [projects/sempientor/sempientor-core/src/modules/core/modules/file-import/file-import.service.ts:40]
  └─> FileImportService.transaction(…)(manager: EntityManager): Promise<Readonly<Record<Count, number>>> [projects/sempientor/sempientor-core/src/modules/core/modules/file-import/file-import.service.ts:41]
```

**129. `ReadDecompositionsService.affix`** — depth 2 · orphan-root

```text
🚀 ReadDecompositionsService.affix({ argument }: Slot): MorphemeKind [projects/sempientor/sempientor-core/src/modules/core/modules/morphemize/modules/read-decompositions/read-decompositions.service.ts:149]
  └─> ReadDecompositionsService.affixKind(argument: string): Piece["kind"] [projects/sempientor/sempientor-core/src/modules/core/modules/morphemize/modules/read-decompositions/read-decompositions.service.ts:35]
     ↳ The kind an `affix` template's hyphens give a piece of `argument`.
```

**130. `ReadDecompositionsService.compound`** — depth 2 · orphan-root

```text
🚀 ReadDecompositionsService.compound({ argument }: Slot): MorphemeKind [projects/sempientor/sempientor-core/src/modules/core/modules/morphemize/modules/read-decompositions/read-decompositions.service.ts:152]
  └─> ReadDecompositionsService.affixKind(argument: string): Piece["kind"] [projects/sempientor/sempientor-core/src/modules/core/modules/morphemize/modules/read-decompositions/read-decompositions.service.ts:35]
     ↳ The kind an `affix` template's hyphens give a piece of `argument`.
```

**131. `ReadDecompositionsService.confix`** — depth 2 · orphan-root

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
<summary>596 more callables</summary>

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
| `IngestionService.commitBatch` | 7 | `IngestionService.map(…)`, `IngestionService.flatMap(…)`, `IngestionService.writeWord`, `IngestionService.count`, `IngestionService.sum`, `IngestionService.map(…)`, `IngestionService.map(…)` | `projects/sempientor/sempientor-core/src/modules/core/modules/ingestion/ingestion.service.ts:51` |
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
| `MorphemizeService.commitBatch` | 6 | `MorphemizeService.map(…)`, `MorphemizeService.flatMap(…)`, `MorphemizeService.findWordId`, `MorphemizeService.writeWord`, `MorphemizeService.filter(…)`, `MorphemizeService.filter(…)` | `projects/sempientor/sempientor-core/src/modules/core/modules/morphemize/morphemize.service.ts:44` |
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
| `IngestionService.writePronunciations` | 4 | `IngestionService.map(…)`, `IngestionService.map(…)`, `IngestionService.filter(…)`, `IngestionService.map(…)` | `projects/sempientor/sempientor-core/src/modules/core/modules/ingestion/ingestion.service.ts:144` |
| `MorphemizeService.writeWord` | 4 | `MorphemizeService.morphemeIdsOf`, `MorphemizeService.writeReading`, `MorphemizeService.removeUnused`, `MorphemizeService.sum` | `projects/sempientor/sempientor-core/src/modules/core/modules/morphemize/morphemize.service.ts:225` |
| `PronunciationBackfillService.commitBatch` | 4 | `PronunciationBackfillService.map(…)`, `PronunciationBackfillService.flatMap(…)`, `PronunciationBackfillService.writeEntries`, `PronunciationBackfillService.filter(…)` | `projects/sempientor/sempientor-core/src/modules/core/modules/pronunciation-backfill/pronunciation-backfill.service.ts:71` |
| `PronunciationBackfillService.writeEntries` | 4 | `PronunciationBackfillService.findWordIds`, `PronunciationBackfillService.map(…)`, `PronunciationBackfillService.findLexiconWordIds`, `PronunciationBackfillService.planBackfill` | `projects/sempientor/sempientor-core/src/modules/core/modules/pronunciation-backfill/pronunciation-backfill.service.ts:242` |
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
| `PronunciationBackfillService.syllabify` | 3 | `PronunciationBackfillService.flatMap(…)`, `PronunciationBackfillService.map(…)`, `PronunciationBackfillService.map(…)` | `projects/sempientor/sempientor-core/src/modules/core/modules/pronunciation-backfill/pronunciation-backfill.service.ts:202` |
| `PronunciationBackfillService.map(…)` | 3 | `PronunciationBackfillService.codaLength`, `PronunciationBackfillService.map(…)`, `PronunciationBackfillService.map(…)` | `projects/sempientor/sempientor-core/src/modules/core/modules/pronunciation-backfill/pronunciation-backfill.service.ts:216` |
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
| `IngestionService.mapEntry` | 2 | `IngestionService.mapPronunciations`, `IngestionService.mapSenses` | `projects/sempientor/sempientor-core/src/modules/core/modules/ingestion/ingestion.service.ts:81` |
| `IngestionService.writeWord` | 2 | `IngestionService.writeSenses`, `IngestionService.writePronunciations` | `projects/sempientor/sempientor-core/src/modules/core/modules/ingestion/ingestion.service.ts:207` |
| `IngestionService.parseLexiconLine` | 2 | `IngestionService.readEntry`, `IngestionService.mapEntry` | `projects/sempientor/sempientor-core/src/modules/core/modules/ingestion/ingestion.service.ts:249` |
| `ReadDecompositionsService.piecesOf` | 2 | `ReadDecompositionsService.map(…)`, `ReadDecompositionsService.some(…)` | `projects/sempientor/sempientor-core/src/modules/core/modules/morphemize/modules/read-decompositions/read-decompositions.service.ts:74` |
| `ReadDecompositionsService.map(…)` | 2 | `ReadDecompositionsService.cleanForm`, `ReadDecompositionsService.kindOf` | `projects/sempientor/sempientor-core/src/modules/core/modules/morphemize/modules/read-decompositions/read-decompositions.service.ts:75` |
| `ReadDecompositionsService.resolveTemplate` | 2 | `ReadDecompositionsService.shapeOf`, `ReadDecompositionsService.positionalFrom` | `projects/sempientor/sempientor-core/src/modules/core/modules/morphemize/modules/read-decompositions/read-decompositions.service.ts:116` |
| `ReadDecompositionsService.affix` | 2 | `ReadDecompositionsService.affixKind`, `ReadDecompositionsService.unqualified` | `projects/sempientor/sempientor-core/src/modules/core/modules/morphemize/modules/read-decompositions/read-decompositions.service.ts:149` |
| `ReadDecompositionsService.compound` | 2 | `ReadDecompositionsService.affixKind`, `ReadDecompositionsService.unqualified` | `projects/sempientor/sempientor-core/src/modules/core/modules/morphemize/modules/read-decompositions/read-decompositions.service.ts:152` |
| `ReadDecompositionsService.parseMorphemizeLine` | 2 | `ReadDecompositionsService.readEntry`, `ReadDecompositionsService.readDecompositions` | `projects/sempientor/sempientor-core/src/modules/core/modules/morphemize/modules/read-decompositions/read-decompositions.service.ts:173` |
| `MorphemizeService.writeReading` | 2 | `MorphemizeService.writeSplit`, `MorphemizeService.writePieces` | `projects/sempientor/sempientor-core/src/modules/core/modules/morphemize/morphemize.service.ts:187` |
| `PronunciationBackfillService.arpabetToIpa` | 2 | `PronunciationBackfillService.syllabify`, `PronunciationBackfillService.map(…)` | `projects/sempientor/sempientor-core/src/modules/core/modules/pronunciation-backfill/pronunciation-backfill.service.ts:270` |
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
| `PlaceAxesService.axisFrame` | 2 | `PlaceAxesService.map(…)`, `PlaceAxesService.map(…)` | `projects/sempientor/sempientor-core/src/modules/similar-senses/modules/survey-semantic/modules/reduce-domain/modules/place-axes/place-axes.service.ts:38` |
| `PlaceAxesService.parseAxis` | 2 | `ProbeExpressionError.constructor`, `ProbeExpressionsService.parseProbeExpression` | `projects/sempientor/sempientor-core/src/modules/similar-senses/modules/survey-semantic/modules/reduce-domain/modules/place-axes/place-axes.service.ts:77` |
| `PlaceAxesService.summarize` | 2 | `PlaceAxesService.reduce(…)`, `PlaceAxesService.reduce(…)` | `projects/sempientor/sempientor-core/src/modules/similar-senses/modules/survey-semantic/modules/reduce-domain/modules/place-axes/place-axes.service.ts:103` |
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
| `FileImportService.importFile` | 1 | `GraphRunsService.runFile` | `projects/sempientor/sempientor-core/src/modules/core/modules/file-import/file-import.service.ts:33` |
| `FileImportService.commit` | 1 | `FileImportService.transaction(…)` | `projects/sempientor/sempientor-core/src/modules/core/modules/file-import/file-import.service.ts:40` |
| `IngestionService.map(…)` | 1 | `IngestionService.parseLexiconLine` | `projects/sempientor/sempientor-core/src/modules/core/modules/ingestion/ingestion.service.ts:55` |
| `IngestionService.count` | 1 | `IngestionService.filter(…)` | `projects/sempientor/sempientor-core/src/modules/core/modules/ingestion/ingestion.service.ts:59` |
| `IngestionService.mapSenses` | 1 | `IngestionService.flatMap(…)` | `projects/sempientor/sempientor-core/src/modules/core/modules/ingestion/ingestion.service.ts:112` |
| `IngestionService.flatMap(…)` | 1 | `IngestionService.flatMap(…)` | `projects/sempientor/sempientor-core/src/modules/core/modules/ingestion/ingestion.service.ts:113` |
| `IngestionService.sum` | 1 | `IngestionService.reduce(…)` | `projects/sempientor/sempientor-core/src/modules/core/modules/ingestion/ingestion.service.ts:139` |
| `IngestionService.map(…)` | 1 | `IngestionService.keyOf` | `projects/sempientor/sempientor-core/src/modules/core/modules/ingestion/ingestion.service.ts:153` |
| `IngestionService.filter(…)` | 1 | `IngestionService.keyOf` | `projects/sempientor/sempientor-core/src/modules/core/modules/ingestion/ingestion.service.ts:171` |
| `IngestionService.writeSenses` | 1 | `IngestionService.map(…)` | `projects/sempientor/sempientor-core/src/modules/core/modules/ingestion/ingestion.service.ts:182` |
| `IngestionService.ingestFile` | 1 | `FileImportService.importFile` | `projects/sempientor/sempientor-core/src/modules/core/modules/ingestion/ingestion.service.ts:235` |
| `IngestionService.commit` | 1 | `IngestionService.commitBatch` | `projects/sempientor/sempientor-core/src/modules/core/modules/ingestion/ingestion.service.ts:242` |
| `ReadDecompositionsService.cleanForm` | 1 | `ReadDecompositionsService.unqualified` | `projects/sempientor/sempientor-core/src/modules/core/modules/morphemize/modules/read-decompositions/read-decompositions.service.ts:51` |
| `ReadDecompositionsService.kindOf` | 1 | `ReadDecompositionsService.slotKinds` | `projects/sempientor/sempientor-core/src/modules/core/modules/morphemize/modules/read-decompositions/read-decompositions.service.ts:67` |
| `ReadDecompositionsService.confix` | 1 | `ReadDecompositionsService.confixKind` | `projects/sempientor/sempientor-core/src/modules/core/modules/morphemize/modules/read-decompositions/read-decompositions.service.ts:153` |
| `ReadDecompositionsService.spelling` | 1 | `ReadDecompositionsService.map(…)` | `projects/sempientor/sempientor-core/src/modules/core/modules/morphemize/modules/read-decompositions/read-decompositions.service.ts:161` |
| `ReadDecompositionsService.filter(…)` | 1 | `ReadDecompositionsService.some(…)` | `projects/sempientor/sempientor-core/src/modules/core/modules/morphemize/modules/read-decompositions/read-decompositions.service.ts:222` |
| `ReadDecompositionsService.some(…)` | 1 | `ReadDecompositionsService.some(…)` | `projects/sempientor/sempientor-core/src/modules/core/modules/morphemize/modules/read-decompositions/read-decompositions.service.ts:224` |
| `ReadDecompositionsService.some(…)` | 1 | `ReadDecompositionsService.spelling` | `projects/sempientor/sempientor-core/src/modules/core/modules/morphemize/modules/read-decompositions/read-decompositions.service.ts:227` |
| `MorphemizeService.map(…)` | 1 | `ReadDecompositionsService.parseMorphemizeLine` | `projects/sempientor/sempientor-core/src/modules/core/modules/morphemize/morphemize.service.ts:48` |
| `MorphemizeService.morphemeIdsOf` | 1 | `MorphemizeService.map(…)` | `projects/sempientor/sempientor-core/src/modules/core/modules/morphemize/morphemize.service.ts:116` |
| `MorphemizeService.sum` | 1 | `MorphemizeService.reduce(…)` | `projects/sempientor/sempientor-core/src/modules/core/modules/morphemize/morphemize.service.ts:148` |
| `MorphemizeService.upsertForm` | 1 | `MorphemizeService.lemmaWordId` | `projects/sempientor/sempientor-core/src/modules/core/modules/morphemize/morphemize.service.ts:153` |
| `MorphemizeService.writePieces` | 1 | `MorphemizeService.upsertForm` | `projects/sempientor/sempientor-core/src/modules/core/modules/morphemize/morphemize.service.ts:172` |
| `MorphemizeService.writeSplit` | 1 | `MorphemizeService.map(…)` | `projects/sempientor/sempientor-core/src/modules/core/modules/morphemize/morphemize.service.ts:201` |
| `MorphemizeService.morphemizeFile` | 1 | `FileImportService.importFile` | `projects/sempientor/sempientor-core/src/modules/core/modules/morphemize/morphemize.service.ts:260` |
| `MorphemizeService.commit` | 1 | `MorphemizeService.commitBatch` | `projects/sempientor/sempientor-core/src/modules/core/modules/morphemize/morphemize.service.ts:267` |
| `PronunciationBackfillService.map(…)` | 1 | `PronunciationBackfillService.parseDictionaryLine` | `projects/sempientor/sempientor-core/src/modules/core/modules/pronunciation-backfill/pronunciation-backfill.service.ts:75` |
| `PronunciationBackfillService.findLexiconWordIds` | 1 | `PronunciationBackfillService.map(…)` | `projects/sempientor/sempientor-core/src/modules/core/modules/pronunciation-backfill/pronunciation-backfill.service.ts:90` |
| `PronunciationBackfillService.flatMap(…)` | 1 | `PronunciationBackfillService.isVowel` | `projects/sempientor/sempientor-core/src/modules/core/modules/pronunciation-backfill/pronunciation-backfill.service.ts:203` |
| `PronunciationBackfillService.map(…)` | 1 | `PronunciationBackfillService.phoneIpa` | `projects/sempientor/sempientor-core/src/modules/core/modules/pronunciation-backfill/pronunciation-backfill.service.ts:210` |
| `PronunciationBackfillService.map(…)` | 1 | `PronunciationBackfillService.phoneIpa` | `projects/sempientor/sempientor-core/src/modules/core/modules/pronunciation-backfill/pronunciation-backfill.service.ts:231` |
| `PronunciationBackfillService.map(…)` | 1 | `PronunciationBackfillService.stressOf` | `projects/sempientor/sempientor-core/src/modules/core/modules/pronunciation-backfill/pronunciation-backfill.service.ts:235` |
| `PronunciationBackfillService.backfillFile` | 1 | `FileImportService.importFile` | `projects/sempientor/sempientor-core/src/modules/core/modules/pronunciation-backfill/pronunciation-backfill.service.ts:289` |
| `PronunciationBackfillService.commit` | 1 | `PronunciationBackfillService.commitBatch` | `projects/sempientor/sempientor-core/src/modules/core/modules/pronunciation-backfill/pronunciation-backfill.service.ts:296` |
| `PronunciationBackfillService.parseDictionaryLine` | 1 | `PronunciationBackfillService.arpabetToIpa` | `projects/sempientor/sempientor-core/src/modules/core/modules/pronunciation-backfill/pronunciation-backfill.service.ts:303` |
| `LoadFrequenciesService.commitFrequencies` | 1 | `LoadFrequenciesService.parseFrequencyLine` | `projects/sempientor/sempientor-core/src/modules/core/modules/ingestion/modules/load-frequencies/load-frequencies.service.ts:38` |
| `LoadFrequenciesService.loadFrequenciesFile` | 1 | `FileImportService.importFile` | `projects/sempientor/sempientor-core/src/modules/core/modules/ingestion/modules/load-frequencies/load-frequencies.service.ts:78` |
| `LoadFrequenciesService.commit` | 1 | `LoadFrequenciesService.commitFrequencies` | `projects/sempientor/sempientor-core/src/modules/core/modules/ingestion/modules/load-frequencies/load-frequencies.service.ts:88` |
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
| `PlaceAxesService.coordinateOf` | 1 | `PlaceAxesService.reduce(…)` | `projects/sempientor/sempientor-core/src/modules/similar-senses/modules/survey-semantic/modules/reduce-domain/modules/place-axes/place-axes.service.ts:58` |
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
