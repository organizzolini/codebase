<!-- callidescope:start -->

## 🔬 Callidescope

Call stacks traced through `projects/sempientor/sempientor-cli`, deepest first. Each frame shows what it takes, what it returns, and what its documentation says.

| Measure | Value |
| --- | --- |
| Callables | 133 |
| Files | 71 |
| Calls traced | 70 |
| Call stacks | 26 |
| Deepest stack | 16 |
| Stacks through recursion | 2 |
| Unfollowable calls | 20 |

### Limits

What this project is judged against, as declared in its own `callidescope.config.ts`.

| Limit | Value |
| --- | --- |
| `maximumCallableDepth` | 17 |
| `maximumCallableBreadth` | 8 |

### Call stacks (depth)

**1. `SyntaxCommand.run`** — depth ≥ 16 · decorated-method

```text
🚀 SyntaxCommand.run(…): Promise<void> [projects/sempientor/sempientor-cli/src/modules/morphemize/modules/syntax/syntax.command.ts:100]
   ↳ Reads the description, joined from its words, and prints the answer in the format.
  └─> SyntaxService.syntax(input: SyntaxInput): Promise<SyntaxResult> [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/syntax/syntax.service.ts:303]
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

**2. `BackfillPronunciationsCommand.run`** — depth ≥ 14 · decorated-method

```text
🚀 BackfillPronunciationsCommand.run(…): Promise<void> [projects/sempientor/sempientor-cli/src/modules/backfill-pronunciations/backfill-pronunciations.command.ts:52]
   ↳ Backfills from the dictionary and logs entries read, rows written, matches skipped and the resume point.
  └─> PronunciationBackfillService.backfillFile(…): Promise<PronunciationBackfillSummary> [projects/sempientor/sempientor-core/src/modules/core/modules/pronunciation-backfill/pronunciation-backfill.service.ts:289]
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

**3. `SemantCommand.run`** — depth ≥ 14 · decorated-method

```text
🚀 SemantCommand.run(…): Promise<void> [projects/sempientor/sempientor-cli/src/modules/morphemize/modules/semant/semant.command.ts:121]
   ↳ Reads the word and prints the answer in the format.
  └─> SemantService.semant(input: SemantInput): Promise<SemantResult> [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/semant/semant.service.ts:196]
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

<details>
<summary>23 more call stacks</summary>

**4. `RenderSummariesCommand.run`** — depth 14 · decorated-method

```text
🚀 RenderSummariesCommand.run(…): Promise<void> [projects/sempientor/sempientor-cli/src/modules/review-export/modules/render-summaries/render-summaries.command.ts:82]
   ↳ Renders the summaries to the folder, refusing any existing file unless `--overwrite`, and logs how many surveys it…
  └─> RenderSummariesService.renderSummaries(): Promise<RenderedSummaries> [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/render-summaries/render-summaries.service.ts:210]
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

**5. `LoadFrequenciesCommand.run`** — depth ≥ 14 · decorated-method

```text
🚀 LoadFrequenciesCommand.run(…): Promise<void> [projects/sempientor/sempientor-cli/src/modules/survey/modules/assay/modules/load-frequencies/load-frequencies.command.ts:60]
   ↳ Loads the corpus and logs the lines read, rows written, lines skipped and the resume point.
  └─> LoadFrequenciesService.loadFrequenciesFile(…): Promise<LoadFrequenciesSummary> [projects/sempientor/sempientor-core/src/modules/core/modules/ingestion/modules/load-frequencies/load-frequencies.service.ts:78]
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

**6. `SurveyCommand.run`** — depth ≥ 14 · decorated-method

```text
🚀 SurveyCommand.run(passedParameters: string[], options: SurveyCommandOptions): Promise<void> [projects/sempientor/sempientor-cli/src/modules/survey/survey.command.ts:234]
   ↳ Surveys the kind asked for and logs the summary; rejects any other kind.
  └─> SurveyCommand.surveySemantic(seeds: readonly string[], options: SurveyCommandOptions): Promise<void> [projects/sempientor/sempientor-cli/src/modules/survey/survey.command.ts:81]
     ↳ Surveys the empty cells of a reduced space and logs the counts with the ten best cells.
    └─> SurveySemanticService.surveySemantic(input: SurveySemanticInput): Promise<SurveySemanticSummary> [projects/sempientor/sempientor-core/src/modules/similar-senses/modules/survey-semantic/survey-semantic.service.ts:340]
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

**7. `IngestCommand.run`** — depth ≥ 14 · decorated-method

```text
🚀 IngestCommand.run(_passedParameters: string[], options: IngestCommandOptions): Promise<void> [projects/sempientor/sempientor-cli/src/modules/ingest/ingest.command.ts:51]
   ↳ Ingests the snapshot and logs entries read, rows written, lines skipped and the resume point.
  └─> IngestionService.ingestFile(file: string, { batchSize }?: IngestionOptions): Promise<IngestionSummary> [projects/sempientor/sempientor-core/src/modules/core/modules/ingestion/ingestion.service.ts:235]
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

**8. `MorphemizeCommand.run`** — depth ≥ 14 · decorated-method

```text
🚀 MorphemizeCommand.run(_passedParameters: string[], options: MorphemizeCommandOptions): Promise<void> [projects/sempientor/sempientor-cli/src/modules/morphemize/morphemize.command.ts:51]
   ↳ Morphemizes the snapshot and logs entries read, words decomposed or not, lines skipped and the resume point.
  └─> MorphemizeService.morphemizeFile(file: string, { batchSize }?: MorphemizeOptions): Promise<MorphemizeSummary> [projects/sempientor/sempientor-core/src/modules/core/modules/morphemize/morphemize.service.ts:260]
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

**9. `RetrievalQualityCommand.run`** — depth ≥ 13 · decorated-method

```text
🚀 RetrievalQualityCommand.run(…): Promise<void> [projects/sempientor/sempientor-cli/src/modules/embed/modules/retrieval-quality/retrieval-quality.command.ts:60]
   ↳ Runs the check, logs the report and throws when the gate fails.
  └─> RetrievalQualityService.evaluateFile(file: string): Promise<QualityReport> [projects/sempientor/sempientor-core/src/modules/model/modules/retrieval-quality/retrieval-quality.service.ts:273]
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

**10. `EmbedCommand.run`** — depth ≥ 12 · decorated-method

```text
🚀 EmbedCommand.run(_passedParameters: string[], options: EmbedCommandOptions): Promise<void> [projects/sempientor/sempientor-cli/src/modules/embed/embed.command.ts:52]
   ↳ Embeds the pending senses up to `--limit` and logs the summary; a quota stop logs a warning instead.
  └─> EmbedSensesService.embedSenses(input?: EmbedSensesInput): Promise<EmbedSensesSummary> [projects/sempientor/sempientor-core/src/modules/embed-senses/embed-senses.service.ts:132]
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

**11. `ProbeCommand.run`** — depth ≥ 12 · decorated-method

```text
🚀 ProbeCommand.run(…): Promise<void> [projects/sempientor/sempientor-cli/src/modules/embed/modules/probe/probe.command.ts:67]
   ↳ Probes the point the expression names and logs its nearest senses.
  └─> ProbePointsService.probe(input: ProbePointsInput): Promise<ProbeMatch[]> [projects/sempientor/sempientor-core/src/modules/similar-senses/modules/survey-semantic/modules/reduce-domain/modules/probe-points/probe-points.service.ts:182]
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

**12. `ReduceCommand.run`** — depth ≥ 12 · decorated-method

```text
🚀 ReduceCommand.run(…): Promise<void> [projects/sempientor/sempientor-cli/src/modules/embed/modules/reduce/reduce.command.ts:98]
   ↳ Reduces the domain around the seed and logs the axes and the first points.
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

**13. `InduceCommand.run`** — depth ≥ 12 · decorated-method

```text
🚀 InduceCommand.run(_passedParameters: string[], options: InduceCommandOptions): Promise<void> [projects/sempientor/sempientor-cli/src/modules/induce/induce.command.ts:123]
   ↳ Induces, then diffs, logging each step; throws when a sense went undefined.
  └─> InduceDefinitionsService.induceDefinitions(input?: InduceDefinitionsInput): Promise<InduceDefinitionsSummary> [projects/sempientor/sempientor-core/src/modules/induce-definitions/induce-definitions.service.ts:314]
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

**14. `RenderDictionaryCommand.run`** — depth 12 · decorated-method

```text
🚀 RenderDictionaryCommand.run(…): Promise<void> [projects/sempientor/sempientor-cli/src/modules/review-export/modules/render-dictionary/render-dictionary.command.ts:62]
   ↳ Renders the dictionary to the output file and logs how many coinages it lists.
  └─> RenderDictionaryService.renderDictionary(): Promise<RenderedDictionary> [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/render-dictionary/render-dictionary.service.ts:174]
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

**15. `ReviewDefineCommand.run`** — depth ≥ 12 · decorated-method

```text
🚀 ReviewDefineCommand.run(passedParameters: string[], options: ReviewDefineCommandOptions): Promise<void> [projects/sempientor/sempientor-cli/src/modules/review-import/modules/review-define/review-define.command.ts:60]
   ↳ Writes the definitions and logs what it recorded, what failed, and whether the quota ended the run.
  └─> DefineCoinagesService.defineCoinages(input: DefineCoinagesInput): Promise<DefineCoinagesSummary> [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/define-coinages/define-coinages.service.ts:228]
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

**16. `AssayCommand.run`** — depth ≥ 12 · decorated-method

```text
🚀 AssayCommand.run(passedParameters: string[], options: AssayCommandOptions): Promise<void> [projects/sempientor/sempientor-cli/src/modules/survey/modules/assay/assay.command.ts:64]
   ↳ Assays the survey and logs what it did, and whether the quota ended the run.
  └─> AssaySurveyService.assaySurvey(input: AssaySurveyInput): Promise<AssaySurveySummary> [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/assay-survey/assay-survey.service.ts:182]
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

**17. `LearnPhonotacticsCommand.run`** — depth ≥ 9 · decorated-method

```text
🚀 LearnPhonotacticsCommand.run(): Promise<void> [projects/sempientor/sempientor-cli/src/modules/backfill-pronunciations/modules/learn-phonotactics/learn-phonotactics.command.ts:38]
   ↳ Learns from the corpus and logs the rows supported and changed and the transcriptions learned and skipped.
  └─> LearnPhonotacticsService.learnPhonotactics(input?: LearnPhonotacticsInput): Promise<LearnPhonotacticsSummary> [projects/sempientor/sempientor-core/src/modules/survey-phonotactic/modules/learn-phonotactics/learn-phonotactics.service.ts:215]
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

**18. `DiscoverAffixesCommand.run`** — depth ≥ 8 · decorated-method

```text
🚀 DiscoverAffixesCommand.run(…): Promise<void> [projects/sempientor/sempientor-cli/src/modules/morphemize/modules/discover-affixes/discover-affixes.command.ts:80]
   ↳ Discovers the affixes and logs how many, how many are attested, how many splits were written and the ten with most…
  └─> DiscoverAffixesService.discoverAffixes(…): Promise<DiscoverAffixesSummary> [projects/sempientor/sempientor-core/src/modules/discover-affixes/discover-affixes.service.ts:304]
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

**19. `ReviewExportCommand.run`** — depth ≥ 8 · decorated-method

```text
🚀 ReviewExportCommand.run(passedParameters: string[], options: ReviewExportCommandOptions): Promise<void> [projects/sempientor/sempientor-cli/src/modules/review-export/review-export.command.ts:100]
   ↳ Exports the batch to the output file and logs what it holds.
  └─> ExportCoinagesService.exportCoinages(input: ExportCoinagesInput): Promise<ExportedCoinages> [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/import-review/modules/export-coinages/export-coinages.service.ts:89]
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

**20. `ReviewImportCommand.run`** — depth ≥ 7 · decorated-method

```text
🚀 ReviewImportCommand.run(passedParameters: string[]): Promise<void> [projects/sempientor/sempientor-cli/src/modules/review-import/review-import.command.ts:42]
   ↳ Imports the review file and logs what it recorded.
  └─> ImportReviewService.importReview(input: ImportReviewInput): Promise<ImportReviewSummary> [projects/sempientor/sempientor-core/src/modules/compose-coinages/modules/import-review/import-review.service.ts:399]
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

**21. `ReduceCommand.parseLimit`** — depth 2 · decorated-method

```text
🚀 ReduceCommand.parseLimit(value: string): number [projects/sempientor/sempientor-cli/src/modules/embed/modules/reduce/reduce.command.ts:71]
   ↳ Parses `--limit`, the number of points to list.
  └─> ReduceCommand.wholeNumber(flag: string, value: string): number [projects/sempientor/sempientor-cli/src/modules/embed/modules/reduce/reduce.command.ts:50]
     ↳ A whole number option, or an error naming the flag.
```

**22. `ReduceCommand.parseSize`** — depth 2 · decorated-method

```text
🚀 ReduceCommand.parseSize(value: string): number [projects/sempientor/sempientor-cli/src/modules/embed/modules/reduce/reduce.command.ts:89]
   ↳ Parses `--size`, the most senses in the domain.
  └─> ReduceCommand.wholeNumber(flag: string, value: string): number [projects/sempientor/sempientor-cli/src/modules/embed/modules/reduce/reduce.command.ts:50]
     ↳ A whole number option, or an error naming the flag.
```

**23. `InduceCommand.parseKind`** — depth 2 · decorated-method

```text
🚀 InduceCommand.parseKind(value: string): InduceCommandOptions["kind"] [projects/sempientor/sempientor-cli/src/modules/induce/induce.command.ts:77]
   ↳ Parses `--kind`, which must be an affix kind.
  └─> InduceCommand.find(…)(known: "prefix" | "suffix"): boolean [projects/sempientor/sempientor-cli/src/modules/induce/induce.command.ts:82]
```

**24. `SemantCommand.parseFormat`** — depth 2 · decorated-method

```text
🚀 SemantCommand.parseFormat(value: string): SemantCommandOptions["format"] [projects/sempientor/sempientor-cli/src/modules/morphemize/modules/semant/semant.command.ts:49]
   ↳ Parses `--format`, which must be one of the formats.
  └─> SemantCommand.find(…)(known: "json" | "markdown"): boolean [projects/sempientor/sempientor-cli/src/modules/morphemize/modules/semant/semant.command.ts:54]
```

**25. `SyntaxCommand.parseFormat`** — depth 2 · decorated-method

```text
🚀 SyntaxCommand.parseFormat(value: string): SyntaxCommandOptions["format"] [projects/sempientor/sempientor-cli/src/modules/morphemize/modules/syntax/syntax.command.ts:47]
   ↳ Parses `--format`, which must be one of the formats.
  └─> SyntaxCommand.find(…)(known: "json" | "markdown"): boolean [projects/sempientor/sempientor-cli/src/modules/morphemize/modules/syntax/syntax.command.ts:52]
```

**26. `main`** — depth 2 · module-bootstrap

```text
🚀 main(): Promise<void> [projects/sempientor/sempientor-cli/src/sempientor-cli.main.ts:9]
   ↳ Logs to standard error, so standard output holds only a command's result; a failed command sets a non-zero exit code.
  └─> createCommandFactoryOptions(options?: CommandLoggingOptions): CommandFactoryOptions [projects/common/observability/src/modules/logger/logger.utilities.ts:15]
     ↳ Builds the options a command line's main file gives `CommandFactory.run`.
```

</details>

### Breadth

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `SurveyCommand.surveySemantic` | 6 | `SurveyCommand.rejectStrayOptions`, `SurveySemanticService.surveySemantic`, `SurveyCommand.map(…)`, `ProbeExpressionsService.parseProbeExpression`, `SurveyCommand.map(…)`, `SurveyCommand.map(…)` | `projects/sempientor/sempientor-cli/src/modules/survey/survey.command.ts:81` |
| `ReduceCommand.run` | 5 | `ReduceDomainService.reduceDomain`, `ReduceCommand.map(…)`, `ProbeExpressionsService.parseProbeExpression`, `ReduceCommand.map(…)`, `ReduceCommand.map(…)` | `projects/sempientor/sempientor-cli/src/modules/embed/modules/reduce/reduce.command.ts:98` |
| `RenderSummariesCommand.run` | 5 | `RenderSummariesService.renderSummaries`, `RenderSummariesCommand.map(…)`, `RenderSummariesCommand.map(…)`, `RenderSummariesCommand.map(…)`, `RenderSummariesCommand.filter(…)` | `projects/sempientor/sempientor-cli/src/modules/review-export/modules/render-summaries/render-summaries.command.ts:82` |

<details>
<summary>35 more callables</summary>

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `SurveyCommand.run` | 5 | `SurveyCommand.surveySemantic`, `SurveyCommand.rejectStrayOptions`, `SurveyPhonotacticService.surveyPhonotactic`, `ComposeCoinagesService.composeCoinages`, `ScoreCoinagesService.rescore` | `projects/sempientor/sempientor-cli/src/modules/survey/survey.command.ts:234` |
| `SurveyCommand.rejectStrayOptions` | 4 | `SurveyCommand.map(…)`, `SurveyCommand.filter(…)`, `SurveyCommand.map(…)`, `SurveyCommand.map(…)` | `projects/sempientor/sempientor-cli/src/modules/survey/survey.command.ts:63` |
| `ProbeCommand.run` | 3 | `ProbePointsService.probe`, `ProbeExpressionsService.parseProbeExpression`, `ProbeCommand.map(…)` | `projects/sempientor/sempientor-cli/src/modules/embed/modules/probe/probe.command.ts:67` |
| `RetrievalQualityCommand.run` | 2 | `RetrievalQualityService.evaluateFile`, `RetrievalQualityService.evaluateLexicon` | `projects/sempientor/sempientor-cli/src/modules/embed/modules/retrieval-quality/retrieval-quality.command.ts:60` |
| `InduceCommand.run` | 2 | `InduceDefinitionsService.induceDefinitions`, `DiffAffixSensesService.diffAffixSenses` | `projects/sempientor/sempientor-cli/src/modules/induce/induce.command.ts:123` |
| `DiscoverAffixesCommand.run` | 2 | `DiscoverAffixesCommand.discoverAffixes(…)`, `DiscoverAffixesService.discoverAffixes` | `projects/sempientor/sempientor-cli/src/modules/morphemize/modules/discover-affixes/discover-affixes.command.ts:80` |
| `SemantCommand.run` | 2 | `SemantService.semant`, `SelectReadingsService.renderSemant` | `projects/sempientor/sempientor-cli/src/modules/morphemize/modules/semant/semant.command.ts:121` |
| `SyntaxCommand.run` | 2 | `SyntaxService.syntax`, `RenderSyntaxService.renderSyntax` | `projects/sempientor/sempientor-cli/src/modules/morphemize/modules/syntax/syntax.command.ts:100` |
| `BackfillPronunciationsCommand.run` | 1 | `PronunciationBackfillService.backfillFile` | `projects/sempientor/sempientor-cli/src/modules/backfill-pronunciations/backfill-pronunciations.command.ts:52` |
| `LearnPhonotacticsCommand.run` | 1 | `LearnPhonotacticsService.learnPhonotactics` | `projects/sempientor/sempientor-cli/src/modules/backfill-pronunciations/modules/learn-phonotactics/learn-phonotactics.command.ts:38` |
| `EmbedCommand.run` | 1 | `EmbedSensesService.embedSenses` | `projects/sempientor/sempientor-cli/src/modules/embed/embed.command.ts:52` |
| `ReduceCommand.parseLimit` | 1 | `ReduceCommand.wholeNumber` | `projects/sempientor/sempientor-cli/src/modules/embed/modules/reduce/reduce.command.ts:71` |
| `ReduceCommand.parseSize` | 1 | `ReduceCommand.wholeNumber` | `projects/sempientor/sempientor-cli/src/modules/embed/modules/reduce/reduce.command.ts:89` |
| `ReduceCommand.map(…)` | 1 | `PlaceAxesService.parseAxis` | `projects/sempientor/sempientor-cli/src/modules/embed/modules/reduce/reduce.command.ts:103` |
| `ReduceCommand.map(…)` | 1 | `ReduceCommand.round` | `projects/sempientor/sempientor-cli/src/modules/embed/modules/reduce/reduce.command.ts:111` |
| `ReduceCommand.map(…)` | 1 | `ReduceCommand.map(…)` | `projects/sempientor/sempientor-cli/src/modules/embed/modules/reduce/reduce.command.ts:120` |
| `ReduceCommand.map(…)` | 1 | `ReduceCommand.round` | `projects/sempientor/sempientor-cli/src/modules/embed/modules/reduce/reduce.command.ts:122` |
| `InduceCommand.parseKind` | 1 | `InduceCommand.find(…)` | `projects/sempientor/sempientor-cli/src/modules/induce/induce.command.ts:77` |
| `SemantCommand.parseFormat` | 1 | `SemantCommand.find(…)` | `projects/sempientor/sempientor-cli/src/modules/morphemize/modules/semant/semant.command.ts:49` |
| `SyntaxCommand.parseFormat` | 1 | `SyntaxCommand.find(…)` | `projects/sempientor/sempientor-cli/src/modules/morphemize/modules/syntax/syntax.command.ts:47` |
| `RenderDictionaryCommand.run` | 1 | `RenderDictionaryService.renderDictionary` | `projects/sempientor/sempientor-cli/src/modules/review-export/modules/render-dictionary/render-dictionary.command.ts:62` |
| `RenderSummariesCommand.map(…)` | 1 | `RenderSummariesCommand.exists` | `projects/sempientor/sempientor-cli/src/modules/review-export/modules/render-summaries/render-summaries.command.ts:96` |
| `ReviewExportCommand.run` | 1 | `ExportCoinagesService.exportCoinages` | `projects/sempientor/sempientor-cli/src/modules/review-export/review-export.command.ts:100` |
| `ReviewDefineCommand.run` | 1 | `DefineCoinagesService.defineCoinages` | `projects/sempientor/sempientor-cli/src/modules/review-import/modules/review-define/review-define.command.ts:60` |
| `ReviewImportCommand.run` | 1 | `ImportReviewService.importReview` | `projects/sempientor/sempientor-cli/src/modules/review-import/review-import.command.ts:42` |
| `AssayCommand.run` | 1 | `AssaySurveyService.assaySurvey` | `projects/sempientor/sempientor-cli/src/modules/survey/modules/assay/assay.command.ts:64` |
| `LoadFrequenciesCommand.run` | 1 | `LoadFrequenciesService.loadFrequenciesFile` | `projects/sempientor/sempientor-cli/src/modules/survey/modules/assay/modules/load-frequencies/load-frequencies.command.ts:60` |
| `toFlag` | 1 | `replaceAll(…)` | `projects/sempientor/sempientor-cli/src/modules/survey/survey.constants.ts:26` |
| `SurveyCommand.map(…)` | 1 | `toFlag` | `projects/sempientor/sempientor-cli/src/modules/survey/survey.command.ts:71` |
| `SurveyCommand.map(…)` | 1 | `toFlag` | `projects/sempientor/sempientor-cli/src/modules/survey/survey.command.ts:75` |
| `SurveyCommand.map(…)` | 1 | `PlaceAxesService.parseAxis` | `projects/sempientor/sempientor-cli/src/modules/survey/survey.command.ts:90` |
| `SurveyCommand.map(…)` | 1 | `SurveyCommand.map(…)` | `projects/sempientor/sempientor-cli/src/modules/survey/survey.command.ts:101` |
| `IngestCommand.run` | 1 | `IngestionService.ingestFile` | `projects/sempientor/sempientor-cli/src/modules/ingest/ingest.command.ts:51` |
| `MorphemizeCommand.run` | 1 | `MorphemizeService.morphemizeFile` | `projects/sempientor/sempientor-cli/src/modules/morphemize/morphemize.command.ts:51` |
| `main` | 1 | `createCommandFactoryOptions` | `projects/sempientor/sempientor-cli/src/sempientor-cli.main.ts:9` |

</details>
<!-- callidescope:end -->
