<!-- callidescope:start -->

## 🔬 Callidescope

Call stacks traced through `projects/affirmancy/affirmancy-core`, deepest first. Each frame shows what it takes, what it returns, and what its documentation says.

| Measure | Value |
| --- | --- |
| Callables | 425 |
| Files | 59 |
| Calls traced | 469 |
| Call stacks | 43 |
| Deepest stack | 15 |
| Stacks through recursion | 2 |
| Unfollowable calls | 21 |

### Limits

What this project is judged against, as declared in its own `callidescope.config.ts`.

| Limit | Value |
| --- | --- |
| `maximumCallableDepth` | 17 |
| `maximumCallableBreadth` | 8 |

### Call stacks (depth)

**1. `AffirmationGraphService.run`** — depth ≥ 15 · exported

```text
🚀 AffirmationGraphService.run(…): Promise<AffirmationGraphRun> [projects/affirmancy/affirmancy-core/src/modules/affirmation-graph/affirmation-graph.service.ts:431]
   ↳ Writes affirmations for each grammar as a new thread; a failure throws a `ThreadFailedError` carrying the thread id.
  └─> AffirmationGraphService.compileGraph(checkpointer: ResearchThreadStart["checkpointer"]): CompiledAffirmationGraph [projects/affirmancy/affirmancy-core/src/modules/affirmation-graph/affirmation-graph.service.ts:116]
     ↳ Wires the nodes: facets feed one branch a grammar, then clashing affirmations are rewritten and rechecked.
    └─> AffirmationGraphService.addNode(…)(…): Promise<ClashRewriteUpdate> [projects/affirmancy/affirmancy-core/src/modules/affirmation-graph/affirmation-graph.service.ts:149]
      └─> AffirmationGraphService.takeTurn(…)(affirmations: readonly StoredAffirmation[]): Promise<ClashRewriteUpdate> [projects/affirmancy/affirmancy-core/src/modules/affirmation-graph/affirmation-graph.service.ts:155]
        └─> GrammarBranchService.rewriteAffirmation(input: ClashRewriteInput): Promise<ClashRewriteUpdate> [projects/affirmancy/affirmancy-core/src/modules/affirmation-graph/modules/grammar-branch/grammar-branch.service.ts:426]
           ↳ Rewrites one clashing affirmation until a rewrite passes both validators, then updates its row.
          └─> GrammarBranchService.writeUntilDone(loop: WriteLoop): Promise<WriteLoopResult> [projects/affirmancy/affirmancy-core/src/modules/affirmation-graph/modules/grammar-branch/grammar-branch.service.ts:388]
             ↳ Attempts until nothing is wanted, attempts run out or the run aborts; a throw becomes the failure the loop describes,…
            └─> GrammarBranchService.writeAttempt(…): Promise<GrammarBranchAttempt> [projects/affirmancy/affirmancy-core/src/modules/affirmation-graph/modules/grammar-branch/grammar-branch.service.ts:361]
               ↳ One attempt, given the ones before it: generate, then have both validators judge what was kept of it.
              └─> GrammarBranchService.reviewCandidates(…): Promise<CandidateReview[]> [projects/affirmancy/affirmancy-core/src/modules/affirmation-graph/modules/grammar-branch/grammar-branch.service.ts:206]
                 ↳ Has both validators judge each candidate, in order.
                └─> CandidateReviewService.reviewCandidate(request: CandidateReviewRequest): Promise<CandidateReview> [projects/affirmancy/affirmancy-core/src/modules/affirmation-graph/modules/candidate-review/candidate-review.service.ts:81]
                   ↳ Has both validators judge one written affirmation.
                  └─> CandidateReviewService.validate(…): Promise<Verdict> [projects/affirmancy/affirmancy-core/src/modules/affirmation-graph/modules/candidate-review/candidate-review.service.ts:42]
                     ↳ Asks the validator tier whether one affirmation meets one criterion.
                    └─> PromptService.affirmationsValidateAffirmation(input: PromptValidateGrammarInput): PromptMessage[] [projects/affirmancy/affirmancy-core/src/modules/prompt/prompt.service.ts:275]
                       ↳ Asks whether an affirmation matches its grammar.
                      └─> PromptService.grammarValues(grammar: PromptGrammar): Record<string, string> [projects/affirmancy/affirmancy-core/src/modules/prompt/prompt.service.ts:123]
                         ↳ The placeholders a grammar fills, as the Python prompts named them.
                        └─> PromptService.describeGrammar(grammar: PromptGrammar): GrammarDescription [projects/affirmancy/affirmancy-core/src/modules/prompt/prompt.service.ts:312]
                           ↳ Builds the name, specifiers and rules a grammar prompt quotes; the name is the emoji and the stored grammar name.
                          └─> PromptService.grammarRules(grammar: PromptGrammar): string[] [projects/affirmancy/affirmancy-core/src/modules/prompt/prompt.service.ts:115]
                             ↳ The rules a grammar sets, then its person's: the Python `specifier_descriptions`.
                            └─> PromptService.filter(…)(rule: string | undefined): rule is string [projects/affirmancy/affirmancy-core/src/modules/prompt/prompt.service.ts:119]
```

**2. `ResearchGraphService.searchSources`** — depth ≥ 11 · exported

```text
🚀 ResearchGraphService.searchSources(state: ResearchState): Promise<ResearchUpdate> [projects/affirmancy/affirmancy-core/src/modules/research-graph/research-graph.service.ts:105]
   ↳ Searches for the subject and returns the query and the rendered pages; fails with `NoSourcesError` if none could be…
  └─> ResearchService.gatherSources(query: string): Promise<ResearchSource[]> [projects/affirmancy/affirmancy-core/src/modules/research/research.service.ts:184]
     ↳ Returns the readable pages among the first twelve results, each cut to 32,000 characters; fails when none are left.
    └─> ResearchService.map(…)(result: SearxngResult): Promise<ExtractedSource | undefined> [projects/affirmancy/affirmancy-core/src/modules/research/research.service.ts:187]
      └─> ResearchService.extractResult(result: SearxngResult): Promise<ExtractedSource | undefined> [projects/affirmancy/affirmancy-core/src/modules/research/research.service.ts:48]
         ↳ Downloads a result and extracts its text; `undefined` when either step gave nothing, the download having logged why.
        └─> SourceDownloadService.download(url: string): Promise<string | undefined> [projects/affirmancy/affirmancy-core/src/modules/research/modules/source-download/source-download.service.ts:314]
           ↳ Returns the page's markup, or `undefined` after logging why the page was skipped.
          └─> SourceDownloadService.fetchMarkup(url: string): Promise<string> [projects/affirmancy/affirmancy-core/src/modules/research/modules/source-download/source-download.service.ts:133]
             ↳ Returns the page's markup, or throws the reason it is not worth keeping.
            └─> SourceDownloadService.fetchPage(url: string, signal: AbortSignal): Promise<Response> [projects/affirmancy/affirmancy-core/src/modules/research/modules/source-download/source-download.service.ts:159]
               ↳ Requests the address and follows redirects by hand, checking each hop before requesting it; one timeout covers all.
              └─> SourceDownloadService.assertPublicAddress(address: string, signal: AbortSignal): Promise<void> [projects/affirmancy/affirmancy-core/src/modules/research/modules/source-download/source-download.service.ts:48]
                 ↳ Throws unless the address is a web address that resolves only to public IP addresses; the lookup honors the signal.
                └─> SourceDownloadService.raceAgainstSignal<Value>(pending: Promise<Value>, signal: AbortSignal): Promise<Value> [projects/affirmancy/affirmancy-core/src/modules/research/modules/source-download/source-download.service.ts:377]
                   ↳ Settles like `pending`, or rejects with the signal's reason once it aborts.
                  └─> SourceDownloadService.anonymous(…): void [projects/affirmancy/affirmancy-core/src/modules/research/modules/source-download/source-download.service.ts:384]
                    └─> SourceDownloadService.addEventListener(…)(): void [projects/affirmancy/affirmancy-core/src/modules/research/modules/source-download/source-download.service.ts:387]
```

**3. `ThreadsService.renderThread`** — depth ≥ 11 · exported

```text
🚀 ThreadsService.renderThread(threadId: string, { format, ...options }: ThreadRenderOptions): Promise<string> [projects/affirmancy/affirmancy-core/src/modules/threads/threads.service.ts:362]
   ↳ One thread written as JSON or as formatted markdown; throws `ThreadNotFoundError` like `viewThread`.
  └─> ThreadsService.viewThread(threadId: string, options?: ThreadViewOptions): Promise<ThreadView> [projects/affirmancy/affirmancy-core/src/modules/threads/threads.service.ts:383]
     ↳ One thread in full; throws `ThreadNotFoundError` when it is unknown or another application's.
    └─> ThreadsService.loadThread(threadId: string, options: ThreadViewOptions): Promise<LoadedThread> [projects/affirmancy/affirmancy-core/src/modules/threads/threads.service.ts:250]
       ↳ Reads one thread and parses it; throws `ThreadNotFoundError` when it is unknown or another application's.
      └─> ThreadService.getWholeThread(threadId: string, options?: ReadThreadOptions): Promise<ThreadDetails> [projects/common/inference/src/modules/thread/thread.service.ts:134]
         ↳ The whole thread: its summary and every step; throws if there is no such thread.
        └─> ThreadService.getThread(threadId: string): Promise<ThreadSummary> [projects/common/inference/src/modules/thread/thread.service.ts:123]
           ↳ One thread's summary; throws if there is no such thread.
          └─> ThreadService.selectThreads(…): Promise<ThreadRow[]> [projects/common/inference/src/modules/thread/thread.service.ts:44]
             ↳ One row per thread, found with SQL because the saver cannot list distinct threads.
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

<details>
<summary>40 more call stacks</summary>

**4. `ResearchService.gatherSources`** — depth ≥ 10 · exported

```text
🚀 ResearchService.gatherSources(query: string): Promise<ResearchSource[]> [projects/affirmancy/affirmancy-core/src/modules/research/research.service.ts:184]
   ↳ Returns the readable pages among the first twelve results, each cut to 32,000 characters; fails when none are left.
  └─> ResearchService.map(…)(result: SearxngResult): Promise<ExtractedSource | undefined> [projects/affirmancy/affirmancy-core/src/modules/research/research.service.ts:187]
    └─> ResearchService.extractResult(result: SearxngResult): Promise<ExtractedSource | undefined> [projects/affirmancy/affirmancy-core/src/modules/research/research.service.ts:48]
       ↳ Downloads a result and extracts its text; `undefined` when either step gave nothing, the download having logged why.
      └─> SourceDownloadService.download(url: string): Promise<string | undefined> [projects/affirmancy/affirmancy-core/src/modules/research/modules/source-download/source-download.service.ts:314]
         ↳ Returns the page's markup, or `undefined` after logging why the page was skipped.
        └─> SourceDownloadService.fetchMarkup(url: string): Promise<string> [projects/affirmancy/affirmancy-core/src/modules/research/modules/source-download/source-download.service.ts:133]
           ↳ Returns the page's markup, or throws the reason it is not worth keeping.
          └─> SourceDownloadService.fetchPage(url: string, signal: AbortSignal): Promise<Response> [projects/affirmancy/affirmancy-core/src/modules/research/modules/source-download/source-download.service.ts:159]
             ↳ Requests the address and follows redirects by hand, checking each hop before requesting it; one timeout covers all.
            └─> SourceDownloadService.assertPublicAddress(address: string, signal: AbortSignal): Promise<void> [projects/affirmancy/affirmancy-core/src/modules/research/modules/source-download/source-download.service.ts:48]
               ↳ Throws unless the address is a web address that resolves only to public IP addresses; the lookup honors the signal.
              └─> SourceDownloadService.raceAgainstSignal<Value>(pending: Promise<Value>, signal: AbortSignal): Promise<Value> [projects/affirmancy/affirmancy-core/src/modules/research/modules/source-download/source-download.service.ts:377]
                 ↳ Settles like `pending`, or rejects with the signal's reason once it aborts.
                └─> SourceDownloadService.anonymous(…): void [projects/affirmancy/affirmancy-core/src/modules/research/modules/source-download/source-download.service.ts:384]
                  └─> SourceDownloadService.addEventListener(…)(): void [projects/affirmancy/affirmancy-core/src/modules/research/modules/source-download/source-download.service.ts:387]
```

**5. `ThreadsService.renderThreads`** — depth ≥ 10 · exported

```text
🚀 ThreadsService.renderThreads(options: ThreadListOptions): Promise<string> [projects/affirmancy/affirmancy-core/src/modules/threads/threads.service.ts:374]
   ↳ The matching threads as an aligned table, or a sentence saying none match.
  └─> ThreadsService.listThreads({ limit, subjectSlug, }: ThreadListOptions): Promise<ThreadRow[]> [projects/affirmancy/affirmancy-core/src/modules/threads/threads.service.ts:346]
     ↳ The threads matching the filters, newest first.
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

**6. `ThreadsService.viewThread`** — depth ≥ 10 · exported

```text
🚀 ThreadsService.viewThread(threadId: string, options?: ThreadViewOptions): Promise<ThreadView> [projects/affirmancy/affirmancy-core/src/modules/threads/threads.service.ts:383]
   ↳ One thread in full; throws `ThreadNotFoundError` when it is unknown or another application's.
  └─> ThreadsService.loadThread(threadId: string, options: ThreadViewOptions): Promise<LoadedThread> [projects/affirmancy/affirmancy-core/src/modules/threads/threads.service.ts:250]
     ↳ Reads one thread and parses it; throws `ThreadNotFoundError` when it is unknown or another application's.
    └─> ThreadService.getWholeThread(threadId: string, options?: ReadThreadOptions): Promise<ThreadDetails> [projects/common/inference/src/modules/thread/thread.service.ts:134]
       ↳ The whole thread: its summary and every step; throws if there is no such thread.
      └─> ThreadService.getThread(threadId: string): Promise<ThreadSummary> [projects/common/inference/src/modules/thread/thread.service.ts:123]
         ↳ One thread's summary; throws if there is no such thread.
        └─> ThreadService.selectThreads(…): Promise<ThreadRow[]> [projects/common/inference/src/modules/thread/thread.service.ts:44]
           ↳ One row per thread, found with SQL because the saver cannot list distinct threads.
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

**7. `ThreadsService.listThreads`** — depth ≥ 9 · exported

```text
🚀 ThreadsService.listThreads({ limit, subjectSlug, }: ThreadListOptions): Promise<ThreadRow[]> [projects/affirmancy/affirmancy-core/src/modules/threads/threads.service.ts:346]
   ↳ The threads matching the filters, newest first.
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

**8. `SourceDownloadService.download`** — depth ≥ 7 · exported

```text
🚀 SourceDownloadService.download(url: string): Promise<string | undefined> [projects/affirmancy/affirmancy-core/src/modules/research/modules/source-download/source-download.service.ts:314]
   ↳ Returns the page's markup, or `undefined` after logging why the page was skipped.
  └─> SourceDownloadService.fetchMarkup(url: string): Promise<string> [projects/affirmancy/affirmancy-core/src/modules/research/modules/source-download/source-download.service.ts:133]
     ↳ Returns the page's markup, or throws the reason it is not worth keeping.
    └─> SourceDownloadService.fetchPage(url: string, signal: AbortSignal): Promise<Response> [projects/affirmancy/affirmancy-core/src/modules/research/modules/source-download/source-download.service.ts:159]
       ↳ Requests the address and follows redirects by hand, checking each hop before requesting it; one timeout covers all.
      └─> SourceDownloadService.assertPublicAddress(address: string, signal: AbortSignal): Promise<void> [projects/affirmancy/affirmancy-core/src/modules/research/modules/source-download/source-download.service.ts:48]
         ↳ Throws unless the address is a web address that resolves only to public IP addresses; the lookup honors the signal.
        └─> SourceDownloadService.raceAgainstSignal<Value>(pending: Promise<Value>, signal: AbortSignal): Promise<Value> [projects/affirmancy/affirmancy-core/src/modules/research/modules/source-download/source-download.service.ts:377]
           ↳ Settles like `pending`, or rejects with the signal's reason once it aborts.
          └─> SourceDownloadService.anonymous(…): void [projects/affirmancy/affirmancy-core/src/modules/research/modules/source-download/source-download.service.ts:384]
            └─> SourceDownloadService.addEventListener(…)(): void [projects/affirmancy/affirmancy-core/src/modules/research/modules/source-download/source-download.service.ts:387]
```

**9. `AffirmationGraphService.analyzeDocument`** — depth ≥ 7 · exported

```text
🚀 AffirmationGraphService.analyzeDocument(…): Promise<UpdateType<{ modelCalls: BaseChannel<readonly ModelCall[], OverwriteValue<readonly ModelCall[]> | readonly ModelCall[], unknown>; query: LastValue<string>; ... 20 more ...; validationFailures: BaseChannel<...>; }>> [projects/affirmancy/affirmancy-core/src/modules/affirmation-graph/affirmation-graph.service.ts:351]
   ↳ The Python pipeline's `analyze_document`: the analysis the affirmation prompt reads.
  └─> AffirmationGraphService.writeDocument({ messages, signal, stage, tier, }: DocumentStep): Promise<DocumentResult> [projects/affirmancy/affirmancy-core/src/modules/affirmation-graph/affirmation-graph.service.ts:328]
     ↳ Calls the model for text and keeps the call.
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

**10. `AffirmationGraphService.analyzeSources`** — depth ≥ 7 · exported

```text
🚀 AffirmationGraphService.analyzeSources(…): Promise<UpdateType<{ modelCalls: BaseChannel<readonly ModelCall[], OverwriteValue<readonly ModelCall[]> | readonly ModelCall[], unknown>; query: LastValue<string>; ... 20 more ...; validationFailures: BaseChannel<...>; }>> [projects/affirmancy/affirmancy-core/src/modules/affirmation-graph/affirmation-graph.service.ts:373]
   ↳ The Python pipeline's `analyze_sources`: a research brief from the pages.
  └─> AffirmationGraphService.writeDocument({ messages, signal, stage, tier, }: DocumentStep): Promise<DocumentResult> [projects/affirmancy/affirmancy-core/src/modules/affirmation-graph/affirmation-graph.service.ts:328]
     ↳ Calls the model for text and keeps the call.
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

**11. `AffirmationGraphService.generateDocument`** — depth ≥ 7 · exported

```text
🚀 AffirmationGraphService.generateDocument(…): Promise<UpdateType<{ modelCalls: BaseChannel<readonly ModelCall[], OverwriteValue<readonly ModelCall[]> | readonly ModelCall[], unknown>; query: LastValue<string>; ... 20 more ...; validationFailures: BaseChannel<...>; }>> [projects/affirmancy/affirmancy-core/src/modules/affirmation-graph/affirmation-graph.service.ts:409]
   ↳ The Python pipeline's `generate_document`: the reference document, from the source analysis.
  └─> AffirmationGraphService.writeDocument({ messages, signal, stage, tier, }: DocumentStep): Promise<DocumentResult> [projects/affirmancy/affirmancy-core/src/modules/affirmation-graph/affirmation-graph.service.ts:328]
     ↳ Calls the model for text and keeps the call.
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

**12. `SourceExtractionService.serializer`** — depth 7 · orphan-root

```text
🚀 SourceExtractionService.serializer(node: Node): string [projects/affirmancy/affirmancy-core/src/modules/research/modules/source-extraction/source-extraction.service.ts:89]
  └─> SourceExtractionService.renderNodeAsText(node: Node): string [projects/affirmancy/affirmancy-core/src/modules/research/modules/source-extraction/source-extraction.service.ts:174]
     ↳ Renders a node as plain text, one line per block, so table cells, list items and headings stay apart.
    └─> SourceExtractionService.writeNode(node: Node, separator: " " | "\n"): string (cycle) [projects/affirmancy/affirmancy-core/src/modules/research/modules/source-extraction/source-extraction.service.ts:113]
       ↳ What `separator` puts around a block: a newline in a page, a space in a cell.
      └─> SourceExtractionService.map(…)(child: ChildNode): string (cycle) [projects/affirmancy/affirmancy-core/src/modules/research/modules/source-extraction/source-extraction.service.ts:137]
        └─> SourceExtractionService.writeRow(row: Element): string (cycle) [projects/affirmancy/affirmancy-core/src/modules/research/modules/source-extraction/source-extraction.service.ts:146]
           ↳ A row's cells, each flattened to one line, between bars.
          └─> SourceExtractionService.map(…)(cell: Element): string (cycle) [projects/affirmancy/affirmancy-core/src/modules/research/modules/source-extraction/source-extraction.service.ts:151]
            └─> SourceExtractionService.isText(node: Node): node is Text [projects/affirmancy/affirmancy-core/src/modules/research/modules/source-extraction/source-extraction.service.ts:64]
               ↳ Whether the node is a piece of text.
```

**13. `GrammarBranchService.generate`** — depth ≥ 7 · orphan-root

```text
🚀 GrammarBranchService.generate(…): Promise<GeneratedCandidates> [projects/affirmancy/affirmancy-core/src/modules/affirmation-graph/modules/grammar-branch/grammar-branch.service.ts:433]
  └─> GrammarBranchService.generateRewrite(…): Promise<GeneratedCandidates> [projects/affirmancy/affirmancy-core/src/modules/affirmation-graph/modules/grammar-branch/grammar-branch.service.ts:132]
     ↳ Asks the creative tier to rewrite the clashing affirmation from its assigned facet; the candidate names the facet the…
    └─> PromptService.affirmationsRewriteAffirmation(input: PromptRewriteAffirmationInput): PromptMessage[] [projects/affirmancy/affirmancy-core/src/modules/prompt/prompt.service.ts:254]
       ↳ Asks for one clashing affirmation rewritten, with the facets, their usage and the wording to avoid.
      └─> PromptService.grammarValues(grammar: PromptGrammar): Record<string, string> [projects/affirmancy/affirmancy-core/src/modules/prompt/prompt.service.ts:123]
         ↳ The placeholders a grammar fills, as the Python prompts named them.
        └─> PromptService.describeGrammar(grammar: PromptGrammar): GrammarDescription [projects/affirmancy/affirmancy-core/src/modules/prompt/prompt.service.ts:312]
           ↳ Builds the name, specifiers and rules a grammar prompt quotes; the name is the emoji and the stored grammar name.
          └─> PromptService.grammarRules(grammar: PromptGrammar): string[] [projects/affirmancy/affirmancy-core/src/modules/prompt/prompt.service.ts:115]
             ↳ The rules a grammar sets, then its person's: the Python `specifier_descriptions`.
            └─> PromptService.filter(…)(rule: string | undefined): rule is string [projects/affirmancy/affirmancy-core/src/modules/prompt/prompt.service.ts:119]
```

**14. `GrammarBranchService.generate`** — depth ≥ 7 · orphan-root

```text
🚀 GrammarBranchService.generate(…): Promise<GeneratedCandidates> [projects/affirmancy/affirmancy-core/src/modules/affirmation-graph/modules/grammar-branch/grammar-branch.service.ts:478]
  └─> GrammarBranchService.generateCandidates(…): Promise<GeneratedCandidates> [projects/affirmancy/affirmancy-core/src/modules/affirmation-graph/modules/grammar-branch/grammar-branch.service.ts:88]
     ↳ Asks the creative tier for one affirmation per pending facet and ties each answer to the facet it was requested for.
    └─> PromptService.affirmationsGenerateAffirmations(input: PromptGenerateAffirmationsInput): PromptMessage[] [projects/affirmancy/affirmancy-core/src/modules/prompt/prompt.service.ts:212]
       ↳ Asks for three affirmations in one grammar.
      └─> PromptService.grammarValues(grammar: PromptGrammar): Record<string, string> [projects/affirmancy/affirmancy-core/src/modules/prompt/prompt.service.ts:123]
         ↳ The placeholders a grammar fills, as the Python prompts named them.
        └─> PromptService.describeGrammar(grammar: PromptGrammar): GrammarDescription [projects/affirmancy/affirmancy-core/src/modules/prompt/prompt.service.ts:312]
           ↳ Builds the name, specifiers and rules a grammar prompt quotes; the name is the emoji and the stored grammar name.
          └─> PromptService.grammarRules(grammar: PromptGrammar): string[] [projects/affirmancy/affirmancy-core/src/modules/prompt/prompt.service.ts:115]
             ↳ The rules a grammar sets, then its person's: the Python `specifier_descriptions`.
            └─> PromptService.filter(…)(rule: string | undefined): rule is string [projects/affirmancy/affirmancy-core/src/modules/prompt/prompt.service.ts:119]
```

**15. `SourceExtractionService.renderNodeAsText`** — depth 6 · exported

```text
🚀 SourceExtractionService.renderNodeAsText(node: Node): string [projects/affirmancy/affirmancy-core/src/modules/research/modules/source-extraction/source-extraction.service.ts:174]
   ↳ Renders a node as plain text, one line per block, so table cells, list items and headings stay apart.
  └─> SourceExtractionService.writeNode(node: Node, separator: " " | "\n"): string (cycle) [projects/affirmancy/affirmancy-core/src/modules/research/modules/source-extraction/source-extraction.service.ts:113]
     ↳ What `separator` puts around a block: a newline in a page, a space in a cell.
    └─> SourceExtractionService.map(…)(child: ChildNode): string (cycle) [projects/affirmancy/affirmancy-core/src/modules/research/modules/source-extraction/source-extraction.service.ts:137]
      └─> SourceExtractionService.writeRow(row: Element): string (cycle) [projects/affirmancy/affirmancy-core/src/modules/research/modules/source-extraction/source-extraction.service.ts:146]
         ↳ A row's cells, each flattened to one line, between bars.
        └─> SourceExtractionService.map(…)(cell: Element): string (cycle) [projects/affirmancy/affirmancy-core/src/modules/research/modules/source-extraction/source-extraction.service.ts:151]
          └─> SourceExtractionService.isText(node: Node): node is Text [projects/affirmancy/affirmancy-core/src/modules/research/modules/source-extraction/source-extraction.service.ts:64]
             ↳ Whether the node is a piece of text.
```

**16. `ResearchGraphService.beginThread`** — depth ≥ 6 · exported

```text
🚀 ResearchGraphService.beginThread(subjectReference: SubjectReference): Promise<ResearchThreadStart> [projects/affirmancy/affirmancy-core/src/modules/research-graph/research-graph.service.ts:54]
   ↳ Starts a thread: checks SearxNG, loads the subject and mints a thread id; nothing is saved until the graph is invoked.
  └─> ResearchService.requireSearxng(): Promise<void> [projects/affirmancy/affirmancy-core/src/modules/research/research.service.ts:212]
     ↳ Fails with an error that names `nx run infrastructure:searxng:up` unless SearxNG answers.
    └─> SearxngService.requireReachable(): Promise<void> [projects/affirmancy/affirmancy-core/src/modules/research/modules/searxng/searxng.service.ts:58]
       ↳ Fails naming `nx run infrastructure:searxng:up` unless the server answers; any HTTP answer proves it is up.
      └─> SearxngService.reach(path: string, timeout: number): Promise<Response> [projects/affirmancy/affirmancy-core/src/modules/research/modules/searxng/searxng.service.ts:35]
         ↳ Requests a path of the server; a connection failure names the fix, a timeout names the address.
        └─> SearxngUnreachableError.constructor(host: string, cause: unknown): SearxngUnreachableError [projects/affirmancy/affirmancy-core/src/modules/research/modules/searxng/searxng.constants.ts:49]
          └─> SearxngUnreachableError.describe(cause: unknown): string [projects/affirmancy/affirmancy-core/src/modules/research/modules/searxng/searxng.constants.ts:60]
             ↳ The reason a connection failed: the cause's message when the error wraps one.
```

**17. `AffirmationGraphService.writeFacets`** — depth ≥ 6 · exported

```text
🚀 AffirmationGraphService.writeFacets(…): Promise<UpdateType<{ modelCalls: BaseChannel<readonly ModelCall[], OverwriteValue<readonly ModelCall[]> | readonly ModelCall[], unknown>; query: LastValue<string>; ... 20 more ...; validationFailures: BaseChannel<...>; }>> [projects/affirmancy/affirmancy-core/src/modules/affirmation-graph/affirmation-graph.service.ts:472]
   ↳ Asks the analytical tier for the subject's facets; an answer with too few counts as a miss.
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

**18. `PromptService.affirmationsAssignFacets`** — depth 5 · exported

```text
🚀 PromptService.affirmationsAssignFacets(input: PromptAssignFacetsInput): PromptMessage[] [projects/affirmancy/affirmancy-core/src/modules/prompt/prompt.service.ts:196]
   ↳ Asks which facets each numbered grammar should get, matched by fit and spread by form.
  └─> PromptService.describeFacets(…): string [projects/affirmancy/affirmancy-core/src/modules/prompt/prompt.service.ts:52]
     ↳ Lists each facet with its number, imagery, lesson and any affirmations written from it or rejected for it, in order.
    └─> PromptService.map(…)(facet: Facet, index: number): string [projects/affirmancy/affirmancy-core/src/modules/prompt/prompt.service.ts:59]
      └─> PromptService.describeWritten(name: string, affirmations: readonly PromptTaggedAffirmation[]): string [projects/affirmancy/affirmancy-core/src/modules/prompt/prompt.service.ts:75]
         ↳ Quotes the affirmations already written from a facet, or nothing when there are none.
        └─> PromptService.map(…)({ text }: PromptTaggedAffirmation): string [projects/affirmancy/affirmancy-core/src/modules/prompt/prompt.service.ts:81]
```

**19. `PromptService.affirmationsGenerateAffirmations`** — depth 5 · exported

```text
🚀 PromptService.affirmationsGenerateAffirmations(input: PromptGenerateAffirmationsInput): PromptMessage[] [projects/affirmancy/affirmancy-core/src/modules/prompt/prompt.service.ts:212]
   ↳ Asks for three affirmations in one grammar.
  └─> PromptService.grammarValues(grammar: PromptGrammar): Record<string, string> [projects/affirmancy/affirmancy-core/src/modules/prompt/prompt.service.ts:123]
     ↳ The placeholders a grammar fills, as the Python prompts named them.
    └─> PromptService.describeGrammar(grammar: PromptGrammar): GrammarDescription [projects/affirmancy/affirmancy-core/src/modules/prompt/prompt.service.ts:312]
       ↳ Builds the name, specifiers and rules a grammar prompt quotes; the name is the emoji and the stored grammar name.
      └─> PromptService.grammarRules(grammar: PromptGrammar): string[] [projects/affirmancy/affirmancy-core/src/modules/prompt/prompt.service.ts:115]
         ↳ The rules a grammar sets, then its person's: the Python `specifier_descriptions`.
        └─> PromptService.filter(…)(rule: string | undefined): rule is string [projects/affirmancy/affirmancy-core/src/modules/prompt/prompt.service.ts:119]
```

**20. `PromptService.affirmationsRewriteAffirmation`** — depth 5 · exported

```text
🚀 PromptService.affirmationsRewriteAffirmation(input: PromptRewriteAffirmationInput): PromptMessage[] [projects/affirmancy/affirmancy-core/src/modules/prompt/prompt.service.ts:254]
   ↳ Asks for one clashing affirmation rewritten, with the facets, their usage and the wording to avoid.
  └─> PromptService.grammarValues(grammar: PromptGrammar): Record<string, string> [projects/affirmancy/affirmancy-core/src/modules/prompt/prompt.service.ts:123]
     ↳ The placeholders a grammar fills, as the Python prompts named them.
    └─> PromptService.describeGrammar(grammar: PromptGrammar): GrammarDescription [projects/affirmancy/affirmancy-core/src/modules/prompt/prompt.service.ts:312]
       ↳ Builds the name, specifiers and rules a grammar prompt quotes; the name is the emoji and the stored grammar name.
      └─> PromptService.grammarRules(grammar: PromptGrammar): string[] [projects/affirmancy/affirmancy-core/src/modules/prompt/prompt.service.ts:115]
         ↳ The rules a grammar sets, then its person's: the Python `specifier_descriptions`.
        └─> PromptService.filter(…)(rule: string | undefined): rule is string [projects/affirmancy/affirmancy-core/src/modules/prompt/prompt.service.ts:119]
```

**21. `PromptService.affirmationsValidateAffirmation`** — depth 5 · exported

```text
🚀 PromptService.affirmationsValidateAffirmation(input: PromptValidateGrammarInput): PromptMessage[] [projects/affirmancy/affirmancy-core/src/modules/prompt/prompt.service.ts:275]
   ↳ Asks whether an affirmation matches its grammar.
  └─> PromptService.grammarValues(grammar: PromptGrammar): Record<string, string> [projects/affirmancy/affirmancy-core/src/modules/prompt/prompt.service.ts:123]
     ↳ The placeholders a grammar fills, as the Python prompts named them.
    └─> PromptService.describeGrammar(grammar: PromptGrammar): GrammarDescription [projects/affirmancy/affirmancy-core/src/modules/prompt/prompt.service.ts:312]
       ↳ Builds the name, specifiers and rules a grammar prompt quotes; the name is the emoji and the stored grammar name.
      └─> PromptService.grammarRules(grammar: PromptGrammar): string[] [projects/affirmancy/affirmancy-core/src/modules/prompt/prompt.service.ts:115]
         ↳ The rules a grammar sets, then its person's: the Python `specifier_descriptions`.
        └─> PromptService.filter(…)(rule: string | undefined): rule is string [projects/affirmancy/affirmancy-core/src/modules/prompt/prompt.service.ts:119]
```

**22. `SourceDownloadService.isBotChallenge`** — depth 5 · exported

```text
🚀 SourceDownloadService.isBotChallenge(page: string): boolean [projects/affirmancy/affirmancy-core/src/modules/research/modules/source-download/source-download.service.ts:333]
   ↳ Whether the page is a bot-protection page: a known title decides it, challenge phrases only on short text.
  └─> SourceDownloadService.visibleTextOf(lowerCaseHtml: string, html: string): string [projects/affirmancy/affirmancy-core/src/modules/research/modules/source-download/source-download.service.ts:272]
     ↳ The text outside tags, `script` and `style`, in one forward pass so hostile pages cannot make it backtrack.
    └─> SourceDownloadService.hiddenElementEnd(lowerCaseHtml: string, open: number, unclosed: Set<string>): number | undefined [projects/affirmancy/affirmancy-core/src/modules/research/modules/source-download/source-download.service.ts:200]
       ↳ Where the hidden element opened at `open` ends, or `undefined`; names that never close go in `unclosed`.
      └─> SourceDownloadService.find(…)(hidden: string): boolean [projects/affirmancy/affirmancy-core/src/modules/research/modules/source-download/source-download.service.ts:206]
        └─> SourceDownloadService.endsTagName(character: string | undefined): boolean [projects/affirmancy/affirmancy-core/src/modules/research/modules/source-download/source-download.service.ts:123]
           ↳ Whether the character after a tag name ends the name (`<title>`, not `<titles>`).
```

**23. `ResearchService.requireSearxng`** — depth ≥ 5 · exported

```text
🚀 ResearchService.requireSearxng(): Promise<void> [projects/affirmancy/affirmancy-core/src/modules/research/research.service.ts:212]
   ↳ Fails with an error that names `nx run infrastructure:searxng:up` unless SearxNG answers.
  └─> SearxngService.requireReachable(): Promise<void> [projects/affirmancy/affirmancy-core/src/modules/research/modules/searxng/searxng.service.ts:58]
     ↳ Fails naming `nx run infrastructure:searxng:up` unless the server answers; any HTTP answer proves it is up.
    └─> SearxngService.reach(path: string, timeout: number): Promise<Response> [projects/affirmancy/affirmancy-core/src/modules/research/modules/searxng/searxng.service.ts:35]
       ↳ Requests a path of the server; a connection failure names the fix, a timeout names the address.
      └─> SearxngUnreachableError.constructor(host: string, cause: unknown): SearxngUnreachableError [projects/affirmancy/affirmancy-core/src/modules/research/modules/searxng/searxng.constants.ts:49]
        └─> SearxngUnreachableError.describe(cause: unknown): string [projects/affirmancy/affirmancy-core/src/modules/research/modules/searxng/searxng.constants.ts:60]
           ↳ The reason a connection failed: the cause's message when the error wraps one.
```

**24. `AffirmationGraphService.swapFacet`** — depth ≥ 5 · orphan-root

```text
🚀 AffirmationGraphService.swapFacet(stuckName: string): FacetSwap | undefined [projects/affirmancy/affirmancy-core/src/modules/affirmation-graph/affirmation-graph.service.ts:135]
  └─> FacetTurnService.swapFacet(…): FacetSwap | undefined [projects/affirmancy/affirmancy-core/src/modules/affirmation-graph/modules/facet-turn/facet-turn.service.ts:97]
     ↳ Gives a running write the least-used facet that no write has and none got stuck on; none when there is no such facet.
    └─> FacetAssignmentService.reserveFacets(…): (string | undefined)[] [projects/affirmancy/affirmancy-core/src/modules/affirmation-graph/modules/facet-assignment/facet-assignment.service.ts:180]
       ↳ One facet name per slot: each takes the least-used left that is not excluded, first in facet order, and counts as one…
      └─> FacetAssignmentService.from(…)(): string | undefined [projects/affirmancy/affirmancy-core/src/modules/affirmation-graph/modules/facet-assignment/facet-assignment.service.ts:187]
        └─> FacetAssignmentService.toSorted(…)(…): number [projects/affirmancy/affirmancy-core/src/modules/affirmation-graph/modules/facet-assignment/facet-assignment.service.ts:191]
```

**25. `PromptService.affirmationsAnalyzeDocument`** — depth 4 · exported

```text
🚀 PromptService.affirmationsAnalyzeDocument(input: PromptDocumentInput): PromptMessage[] [projects/affirmancy/affirmancy-core/src/modules/prompt/prompt.service.ts:180]
   ↳ Analyzes a reference document into the brief affirmations are written from.
  └─> PromptService.messages(…): Readonly<{ content: string; role: "system" | "user"; }>[] [projects/affirmancy/affirmancy-core/src/modules/prompt/prompt.service.ts:137]
     ↳ Renders one prompt's system and user text into messages.
    └─> PromptService.renderTemplate(template: string, values: Readonly<Record<string, string>>): string [projects/affirmancy/affirmancy-core/src/modules/prompt/prompt.service.ts:338]
       ↳ Fills each `{name}` in one pass, so a value is never read as a placeholder.
      └─> PromptService.replace(…)(_match: string, name: string): string [projects/affirmancy/affirmancy-core/src/modules/prompt/prompt.service.ts:342]
```

**26. `PromptService.affirmationsAnalyzeSources`** — depth 4 · exported

```text
🚀 PromptService.affirmationsAnalyzeSources(input: PromptSourcesInput): PromptMessage[] [projects/affirmancy/affirmancy-core/src/modules/prompt/prompt.service.ts:188]
   ↳ Analyzes search results into a research brief.
  └─> PromptService.messages(…): Readonly<{ content: string; role: "system" | "user"; }>[] [projects/affirmancy/affirmancy-core/src/modules/prompt/prompt.service.ts:137]
     ↳ Renders one prompt's system and user text into messages.
    └─> PromptService.renderTemplate(template: string, values: Readonly<Record<string, string>>): string [projects/affirmancy/affirmancy-core/src/modules/prompt/prompt.service.ts:338]
       ↳ Fills each `{name}` in one pass, so a value is never read as a placeholder.
      └─> PromptService.replace(…)(_match: string, name: string): string [projects/affirmancy/affirmancy-core/src/modules/prompt/prompt.service.ts:342]
```

**27. `PromptService.affirmationsGenerateDocument`** — depth 4 · exported

```text
🚀 PromptService.affirmationsGenerateDocument(input: PromptSourceAnalysisInput): PromptMessage[] [projects/affirmancy/affirmancy-core/src/modules/prompt/prompt.service.ts:229]
   ↳ Writes the reference document from a research brief.
  └─> PromptService.messages(…): Readonly<{ content: string; role: "system" | "user"; }>[] [projects/affirmancy/affirmancy-core/src/modules/prompt/prompt.service.ts:137]
     ↳ Renders one prompt's system and user text into messages.
    └─> PromptService.renderTemplate(template: string, values: Readonly<Record<string, string>>): string [projects/affirmancy/affirmancy-core/src/modules/prompt/prompt.service.ts:338]
       ↳ Fills each `{name}` in one pass, so a value is never read as a placeholder.
      └─> PromptService.replace(…)(_match: string, name: string): string [projects/affirmancy/affirmancy-core/src/modules/prompt/prompt.service.ts:342]
```

**28. `PromptService.affirmationsJudgeDistinctness`** — depth 4 · exported

```text
🚀 PromptService.affirmationsJudgeDistinctness(input: PromptJudgeDistinctnessInput): PromptMessage[] [projects/affirmancy/affirmancy-core/src/modules/prompt/prompt.service.ts:239]
   ↳ Asks which numbered affirmations repeat one core message, and which affirmation of each group is the keeper.
  └─> PromptService.messages(…): Readonly<{ content: string; role: "system" | "user"; }>[] [projects/affirmancy/affirmancy-core/src/modules/prompt/prompt.service.ts:137]
     ↳ Renders one prompt's system and user text into messages.
    └─> PromptService.renderTemplate(template: string, values: Readonly<Record<string, string>>): string [projects/affirmancy/affirmancy-core/src/modules/prompt/prompt.service.ts:338]
       ↳ Fills each `{name}` in one pass, so a value is never read as a placeholder.
      └─> PromptService.replace(…)(_match: string, name: string): string [projects/affirmancy/affirmancy-core/src/modules/prompt/prompt.service.ts:342]
```

**29. `PromptService.affirmationsValidateAffirmationSubject`** — depth 4 · exported

```text
🚀 PromptService.affirmationsValidateAffirmationSubject(input: PromptValidateSubjectInput): PromptMessage[] [projects/affirmancy/affirmancy-core/src/modules/prompt/prompt.service.ts:285]
   ↳ Asks whether an affirmation is rooted in its subject's document.
  └─> PromptService.messages(…): Readonly<{ content: string; role: "system" | "user"; }>[] [projects/affirmancy/affirmancy-core/src/modules/prompt/prompt.service.ts:137]
     ↳ Renders one prompt's system and user text into messages.
    └─> PromptService.renderTemplate(template: string, values: Readonly<Record<string, string>>): string [projects/affirmancy/affirmancy-core/src/modules/prompt/prompt.service.ts:338]
       ↳ Fills each `{name}` in one pass, so a value is never read as a placeholder.
      └─> PromptService.replace(…)(_match: string, name: string): string [projects/affirmancy/affirmancy-core/src/modules/prompt/prompt.service.ts:342]
```

**30. `PromptService.affirmationsWriteFacets`** — depth 4 · exported

```text
🚀 PromptService.affirmationsWriteFacets(input: PromptWriteFacetsInput): PromptMessage[] [projects/affirmancy/affirmancy-core/src/modules/prompt/prompt.service.ts:299]
   ↳ Lists a subject's facets from its thematic brief, at most one per affirmation wanted.
  └─> PromptService.messages(…): Readonly<{ content: string; role: "system" | "user"; }>[] [projects/affirmancy/affirmancy-core/src/modules/prompt/prompt.service.ts:137]
     ↳ Renders one prompt's system and user text into messages.
    └─> PromptService.renderTemplate(template: string, values: Readonly<Record<string, string>>): string [projects/affirmancy/affirmancy-core/src/modules/prompt/prompt.service.ts:338]
       ↳ Fills each `{name}` in one pass, so a value is never read as a placeholder.
      └─> PromptService.replace(…)(_match: string, name: string): string [projects/affirmancy/affirmancy-core/src/modules/prompt/prompt.service.ts:342]
```

**31. `SearxngService.requireReachable`** — depth ≥ 4 · exported

```text
🚀 SearxngService.requireReachable(): Promise<void> [projects/affirmancy/affirmancy-core/src/modules/research/modules/searxng/searxng.service.ts:58]
   ↳ Fails naming `nx run infrastructure:searxng:up` unless the server answers; any HTTP answer proves it is up.
  └─> SearxngService.reach(path: string, timeout: number): Promise<Response> [projects/affirmancy/affirmancy-core/src/modules/research/modules/searxng/searxng.service.ts:35]
     ↳ Requests a path of the server; a connection failure names the fix, a timeout names the address.
    └─> SearxngUnreachableError.constructor(host: string, cause: unknown): SearxngUnreachableError [projects/affirmancy/affirmancy-core/src/modules/research/modules/searxng/searxng.constants.ts:49]
      └─> SearxngUnreachableError.describe(cause: unknown): string [projects/affirmancy/affirmancy-core/src/modules/research/modules/searxng/searxng.constants.ts:60]
         ↳ The reason a connection failed: the cause's message when the error wraps one.
```

**32. `SearxngService.search`** — depth ≥ 4 · exported

```text
🚀 SearxngService.search(query: string): Promise<SearxngResult[]> [projects/affirmancy/affirmancy-core/src/modules/research/modules/searxng/searxng.service.ts:65]
   ↳ Returns the first twelve results of the query, best first.
  └─> SearxngService.reach(path: string, timeout: number): Promise<Response> [projects/affirmancy/affirmancy-core/src/modules/research/modules/searxng/searxng.service.ts:35]
     ↳ Requests a path of the server; a connection failure names the fix, a timeout names the address.
    └─> SearxngUnreachableError.constructor(host: string, cause: unknown): SearxngUnreachableError [projects/affirmancy/affirmancy-core/src/modules/research/modules/searxng/searxng.constants.ts:49]
      └─> SearxngUnreachableError.describe(cause: unknown): string [projects/affirmancy/affirmancy-core/src/modules/research/modules/searxng/searxng.constants.ts:60]
         ↳ The reason a connection failed: the cause's message when the error wraps one.
```

**33. `PromptService.describeGrammar`** — depth 3 · exported

```text
🚀 PromptService.describeGrammar(grammar: PromptGrammar): GrammarDescription [projects/affirmancy/affirmancy-core/src/modules/prompt/prompt.service.ts:312]
   ↳ Builds the name, specifiers and rules a grammar prompt quotes; the name is the emoji and the stored grammar name.
  └─> PromptService.grammarRules(grammar: PromptGrammar): string[] [projects/affirmancy/affirmancy-core/src/modules/prompt/prompt.service.ts:115]
     ↳ The rules a grammar sets, then its person's: the Python `specifier_descriptions`.
    └─> PromptService.filter(…)(rule: string | undefined): rule is string [projects/affirmancy/affirmancy-core/src/modules/prompt/prompt.service.ts:119]
```

**34. `PromptService.searchSourcesQuery`** — depth 3 · exported

```text
🚀 PromptService.searchSourcesQuery(subject: PromptSubject): string [projects/affirmancy/affirmancy-core/src/modules/prompt/prompt.service.ts:354]
   ↳ The web search query for a subject.
  └─> PromptService.renderTemplate(template: string, values: Readonly<Record<string, string>>): string [projects/affirmancy/affirmancy-core/src/modules/prompt/prompt.service.ts:338]
     ↳ Fills each `{name}` in one pass, so a value is never read as a placeholder.
    └─> PromptService.replace(…)(_match: string, name: string): string [projects/affirmancy/affirmancy-core/src/modules/prompt/prompt.service.ts:342]
```

**35. `SourceDownloadService.raceAgainstSignal`** — depth ≥ 3 · exported

```text
🚀 SourceDownloadService.raceAgainstSignal<Value>(pending: Promise<Value>, signal: AbortSignal): Promise<Value> [projects/affirmancy/affirmancy-core/src/modules/research/modules/source-download/source-download.service.ts:377]
   ↳ Settles like `pending`, or rejects with the signal's reason once it aborts.
  └─> SourceDownloadService.anonymous(…): void [projects/affirmancy/affirmancy-core/src/modules/research/modules/source-download/source-download.service.ts:384]
    └─> SourceDownloadService.addEventListener(…)(): void [projects/affirmancy/affirmancy-core/src/modules/research/modules/source-download/source-download.service.ts:387]
```

**36. `SourceExtractionService.extract`** — depth 3 · exported

```text
🚀 SourceExtractionService.extract(page: SourcePage): Promise<ExtractedSource | undefined> [projects/affirmancy/affirmancy-core/src/modules/research/modules/source-extraction/source-extraction.service.ts:162]
   ↳ Returns the page's text and title, or `undefined` for a page with neither.
  └─> SourceExtractionService.readOrWarn(page: SourcePage): ExtractedSource | undefined [projects/affirmancy/affirmancy-core/src/modules/research/modules/source-extraction/source-extraction.service.ts:100]
     ↳ Reads the page; a page that cannot be read is logged and gives nothing.
    └─> SourceExtractionService.read(page: SourcePage): ExtractedSource | undefined [projects/affirmancy/affirmancy-core/src/modules/research/modules/source-extraction/source-extraction.service.ts:80]
       ↳ Parses the page and renders its article, closing the window either way.
```

**37. `reducer`** — depth 3 · orphan-root

```text
🚀 reducer(…): StoredAffirmation[] [projects/affirmancy/affirmancy-core/src/modules/affirmation-graph/affirmation-graph.constants.ts:87]
  └─> upsertStoredAffirmations(…): StoredAffirmation[] [projects/affirmancy/affirmancy-core/src/modules/affirmation-graph/modules/grammar-branch/grammar-branch.utilities.ts:8]
     ↳ Replaces each stored affirmation whose id is in the update, in place, and appends the ids that are new.
    └─> map(…)(entry: StoredAffirmation): [string, StoredAffirmation] [projects/affirmancy/affirmancy-core/src/modules/affirmation-graph/modules/grammar-branch/grammar-branch.utilities.ts:12]
```

**38. `GrammarBranchService.wanted`** — depth 3 · orphan-root

```text
🚀 GrammarBranchService.wanted(passed: readonly WrittenAffirmation[]): number [projects/affirmancy/affirmancy-core/src/modules/affirmation-graph/modules/grammar-branch/grammar-branch.service.ts:491]
  └─> GrammarBranchService.pendingFacets(facets: readonly Facet[], kept: readonly WrittenAffirmation[]): PendingFacet[] [projects/affirmancy/affirmancy-core/src/modules/affirmation-graph/modules/grammar-branch/grammar-branch.service.ts:173]
     ↳ The facets no kept affirmation was written for yet, with their positions, in the grammar's facet order.
    └─> GrammarBranchService.map(…)({ facetIndex }: WrittenAffirmation): number [projects/affirmancy/affirmancy-core/src/modules/affirmation-graph/modules/grammar-branch/grammar-branch.service.ts:177]
```

**39. `PromptService.describeSubjectType`** — depth 2 · exported

```text
🚀 PromptService.describeSubjectType(subjectType: string): string [projects/affirmancy/affirmancy-core/src/modules/prompt/prompt.service.ts:330]
   ↳ A subject type in Title Case, as the prompts name it: `tarot-card` is `Tarot Card`.
  └─> PromptService.map(…)(word: string): string [projects/affirmancy/affirmancy-core/src/modules/prompt/prompt.service.ts:333]
```

**40. `PromptService.renderTemplate`** — depth 2 · exported

```text
🚀 PromptService.renderTemplate(template: string, values: Readonly<Record<string, string>>): string [projects/affirmancy/affirmancy-core/src/modules/prompt/prompt.service.ts:338]
   ↳ Fills each `{name}` in one pass, so a value is never read as a placeholder.
  └─> PromptService.replace(…)(_match: string, name: string): string [projects/affirmancy/affirmancy-core/src/modules/prompt/prompt.service.ts:342]
```

**41. `ResearchService.renderSources`** — depth 2 · exported

```text
🚀 ResearchService.renderSources(sources: readonly ResearchSource[]): string [projects/affirmancy/affirmancy-core/src/modules/research/research.service.ts:199]
   ↳ Writes the sources as the Python pipeline did, for the prompts' `sources` input.
  └─> ResearchService.map(…)(source: ResearchSource): string [projects/affirmancy/affirmancy-core/src/modules/research/research.service.ts:202]
```

**42. `ResearchGraphService.invokeThread`** — depth ≥ 2 · exported

```text
🚀 ResearchGraphService.invokeThread<Result>(threadId: string, invocation: () => Promise<Result>): Promise<Result> [projects/affirmancy/affirmancy-core/src/modules/research-graph/research-graph.service.ts:90]
   ↳ Runs the graph invocation; a failure leaves as a `ThreadFailedError` naming the thread, with the original as its cause.
  └─> ThreadFailedError.constructor(threadId: string, cause: unknown): ThreadFailedError [projects/affirmancy/affirmancy-core/src/modules/research-graph/research-graph.constants.ts:20]
```

**43. `transform(…)`** — depth 2 · orphan-root

```text
🚀 transform(…)(texts: string[]): string[] [projects/affirmancy/affirmancy-core/src/modules/prompt/prompt.constants.ts:56]
  └─> map(…)(text: string): string [projects/affirmancy/affirmancy-core/src/modules/prompt/prompt.constants.ts:56]
```

</details>

### Breadth

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `PromptService.affirmationsRewriteAffirmation` | 8 | `PromptService.messages`, `PromptService.subjectValues`, `PromptService.grammarValues`, `PromptService.map(…)`, `PromptService.map(…)`, `PromptService.facetDirection`, `PromptService.describeFacets`, `PromptService.map(…)` | `projects/affirmancy/affirmancy-core/src/modules/prompt/prompt.service.ts:254` |
| `GrammarBranchService.rewriteAffirmation` | 8 | `GrammarBranchService.writeUntilDone`, `GenerationService.updateText`, `GrammarBranchService.some(…)`, `GrammarBranchService.flatMap(…)`, `GrammarBranchService.flatMap(…)`, `GrammarBranchService.sumTokenUsage`, `GrammarBranchService.flatMap(…)`, `GrammarBranchService.flatMap(…)` | `projects/affirmancy/affirmancy-core/src/modules/affirmation-graph/modules/grammar-branch/grammar-branch.service.ts:426` |
| `FacetTurnService.swapFacet` | 7 | `FacetTurnService.map(…)`, `FacetAssignmentService.reserveFacets`, `FacetTurnService.map(…)`, `FacetTurnService.flatMap(…)`, `FacetTurnService.find(…)`, `FacetTurnService.map(…)`, `FacetTurnService.startWaiting` | `projects/affirmancy/affirmancy-core/src/modules/affirmation-graph/modules/facet-turn/facet-turn.service.ts:97` |

<details>
<summary>202 more callables</summary>

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `GrammarBranchService.toBranchUpdate` | 7 | `GrammarBranchService.flatMap(…)`, `GrammarBranchService.pendingFacets`, `GrammarBranchService.reduce(…)`, `GrammarBranchService.flatMap(…)`, `GrammarBranchService.sumTokenUsage`, `GrammarBranchService.flatMap(…)`, `GrammarBranchService.flatMap(…)` | `projects/affirmancy/affirmancy-core/src/modules/affirmation-graph/modules/grammar-branch/grammar-branch.service.ts:309` |
| `AffirmationGraphService.compileGraph` | 7 | `FacetTurnService.openTurns`, `AffirmationGraphService.addConditionalEdges(…)`, `AffirmationGraphService.addConditionalEdges(…)`, `AffirmationGraphService.addNode(…)`, `AffirmationGraphService.addNode(…)`, `AffirmationGraphService.addNode(…)`, `AffirmationGraphService.addDocumentNodes` | `projects/affirmancy/affirmancy-core/src/modules/affirmation-graph/affirmation-graph.service.ts:116` |
| `AffirmationGraphService.run` | 7 | `ResearchGraphService.beginThread`, `AffirmationGraphService.loadGrammars`, `AffirmationGraphService.compileGraph`, `AffirmationGraphService.invokeThread(…)`, `ResearchGraphService.invokeThread`, `AffirmationGraphService.toKnownRepeats`, `AffirmationGraphService.outcomesInGrammarOrder` | `projects/affirmancy/affirmancy-core/src/modules/affirmation-graph/affirmation-graph.service.ts:431` |
| `ThreadsService.formatThreadView` | 7 | `ThreadsService.map(…)`, `ThreadsService.formatHeader`, `ThreadsService.section`, `ThreadService.fenced`, `ThreadsService.flatMap(…)`, `ThreadsService.map(…)`, `ThreadsService.map(…)` | `projects/affirmancy/affirmancy-core/src/modules/threads/threads.service.ts:190` |
| `SourceDownloadService.fetchMarkup` | 6 | `SourceDownloadService.fetchPage`, `SourceDownloadService.assertUsable`, `SourceDownloadService.decodeBody`, `SourceDownloadService.readBody`, `SourceDownloadSkip.constructor`, `SourceDownloadService.isBotChallenge` | `projects/affirmancy/affirmancy-core/src/modules/research/modules/source-download/source-download.service.ts:133` |
| `SourceExtractionService.writeNode` | 6 | `SourceExtractionService.isText`, `SourceExtractionService.isElement`, `SourceExtractionService.writeRow`, `SourceExtractionService.map(…)`, `SourceExtractionService.breaksText`, `SourceExtractionService.linePrefix` | `projects/affirmancy/affirmancy-core/src/modules/research/modules/source-extraction/source-extraction.service.ts:113` |
| `DistinctnessService.mergeClashGroups` | 6 | `DistinctnessService.map(…)`, `DistinctnessService.toSorted(…)`, `DistinctnessService.flatMap(…)`, `DistinctnessService.flatMap(…)`, `DistinctnessService.connectedIds`, `DistinctnessService.map(…)` | `projects/affirmancy/affirmancy-core/src/modules/affirmation-graph/modules/distinctness/distinctness.service.ts:266` |
| `GrammarBranchService.toAttempt` | 6 | `GrammarBranchService.flatMap(…)`, `GrammarBranchService.flatMap(…)`, `GrammarBranchService.filter(…)`, `GrammarBranchService.rejectedCandidates`, `GrammarBranchService.map(…)`, `GrammarBranchService.flatMap(…)` | `projects/affirmancy/affirmancy-core/src/modules/affirmation-graph/modules/grammar-branch/grammar-branch.service.ts:291` |
| `AffirmationGraphService.addDocumentNodes` | 6 | `AffirmationGraphService.addNode(…)`, `AffirmationGraphService.addNode(…)`, `AffirmationGraphService.addNode(…)`, `AffirmationGraphService.addNode(…)`, `AffirmationGraphService.addNode(…)`, `AffirmationGraphService.addNode(…)` | `projects/affirmancy/affirmancy-core/src/modules/affirmation-graph/affirmation-graph.service.ts:89` |
| `ResearchService.gatherSources` | 5 | `ResearchService.firstOfEachAddress`, `SearxngService.search`, `ResearchService.map(…)`, `ResearchService.selectSources`, `NoSourcesError.constructor` | `projects/affirmancy/affirmancy-core/src/modules/research/research.service.ts:184` |
| `ResearchGraphService.beginThread` | 5 | `ResearchService.requireSearxng`, `SubjectService.findSubject`, `CheckpointerService.startThread`, `CheckpointerService.saver`, `PromptService.describeSubjectType` | `projects/affirmancy/affirmancy-core/src/modules/research-graph/research-graph.service.ts:54` |
| `FacetAssignmentService.assignFacets` | 5 | `PromptService.affirmationsAssignFacets`, `InferenceService.generateStructured`, `FacetAssignmentService.fillMissing`, `FacetAssignmentService.keptFacets`, `FacetAssignmentService.assignRoundRobin` | `projects/affirmancy/affirmancy-core/src/modules/affirmation-graph/modules/facet-assignment/facet-assignment.service.ts:123` |
| `DistinctnessService.map(…)` | 5 | `DistinctnessService.flatMap(…)`, `DistinctnessService.filter(…)`, `DistinctnessService.filter(…)`, `FacetAssignmentService.reserveFacets`, `DistinctnessService.find(…)` | `projects/affirmancy/affirmancy-core/src/modules/affirmation-graph/modules/distinctness/distinctness.service.ts:68` |
| `DistinctnessService.map(…)` | 5 | `DistinctnessService.filter(…)`, `DistinctnessService.filter(…)`, `DistinctnessService.map(…)`, `DistinctnessService.find(…)`, `DistinctnessService.filter(…)` | `projects/affirmancy/affirmancy-core/src/modules/affirmation-graph/modules/distinctness/distinctness.service.ts:239` |
| `DistinctnessService.checkDistinctness` | 5 | `DistinctnessService.sortInGrammarOrder`, `DistinctnessService.findNearDuplicateGroups`, `DistinctnessService.tryJudgeDistinctness`, `DistinctnessService.mergeClashGroups`, `DistinctnessService.keepApprovals` | `projects/affirmancy/affirmancy-core/src/modules/affirmation-graph/modules/distinctness/distinctness.service.ts:399` |
| `DistinctnessService.clashRewriteInputs` | 5 | `DistinctnessService.countFacetUsage`, `DistinctnessService.flatMap(…)`, `DistinctnessService.assignRewriteFacets`, `DistinctnessService.map(…)`, `DistinctnessService.map(…)` | `projects/affirmancy/affirmancy-core/src/modules/affirmation-graph/modules/distinctness/distinctness.service.ts:434` |
| `CandidateReviewService.reviewCandidate` | 5 | `CandidateReviewService.validate`, `CandidateReviewService.map(…)`, `CandidateReviewService.map(…)`, `CandidateReviewService.filter(…)`, `CandidateReviewService.map(…)` | `projects/affirmancy/affirmancy-core/src/modules/affirmation-graph/modules/candidate-review/candidate-review.service.ts:81` |
| `GrammarBranchService.writeAttempt` | 5 | `GrammarBranchService.flatMap(…)`, `GrammarBranchService.flatMap(…)`, `GrammarBranchService.reviewCandidates`, `GrammarBranchService.toAttempt`, `GrammarBranchService.describeShortfall` | `projects/affirmancy/affirmancy-core/src/modules/affirmation-graph/modules/grammar-branch/grammar-branch.service.ts:361` |
| `ThreadsService.loadThread` | 5 | `ThreadService.getWholeThread`, `ThreadService.getThread`, `ThreadsService.parseThread`, `ThreadsService.toThreadRow`, `ThreadNotFoundError.constructor` | `projects/affirmancy/affirmancy-core/src/modules/threads/threads.service.ts:250` |
| `ThreadsService.viewThread` | 5 | `ThreadsService.loadThread`, `ThreadsService.documentsOf`, `ThreadsService.grammarsOf`, `ThreadsService.threadViewExtrasOf`, `ThreadsService.tokenUsageOf` | `projects/affirmancy/affirmancy-core/src/modules/threads/threads.service.ts:383` |
| `upsertStoredAffirmations` | 4 | `map(…)`, `map(…)`, `map(…)`, `filter(…)` | `projects/affirmancy/affirmancy-core/src/modules/affirmation-graph/modules/grammar-branch/grammar-branch.utilities.ts:8` |
| `PromptService.affirmationsAssignFacets` | 4 | `PromptService.messages`, `PromptService.subjectValues`, `PromptService.describeFacets`, `PromptService.map(…)` | `projects/affirmancy/affirmancy-core/src/modules/prompt/prompt.service.ts:196` |
| `PromptService.affirmationsGenerateAffirmations` | 4 | `PromptService.messages`, `PromptService.subjectValues`, `PromptService.grammarValues`, `PromptService.describeFacets` | `projects/affirmancy/affirmancy-core/src/modules/prompt/prompt.service.ts:212` |
| `PromptService.describeGrammar` | 4 | `PromptService.flatMap(…)`, `PromptService.map(…)`, `PromptService.grammarRules`, `PromptService.map(…)` | `projects/affirmancy/affirmancy-core/src/modules/prompt/prompt.service.ts:312` |
| `FacetAssignmentService.map(…)` | 4 | `FacetAssignmentService.reserveFacets`, `FacetAssignmentService.map(…)`, `FacetAssignmentService.find(…)`, `FacetAssignmentService.find(…)` | `projects/affirmancy/affirmancy-core/src/modules/affirmation-graph/modules/facet-assignment/facet-assignment.service.ts:76` |
| `DistinctnessService.findNearDuplicateGroups` | 4 | `DistinctnessService.map(…)`, `DistinctnessService.forEach(…)`, `DistinctnessService.flatMap(…)`, `DistinctnessService.connectedIds` | `projects/affirmancy/affirmancy-core/src/modules/affirmation-graph/modules/distinctness/distinctness.service.ts:133` |
| `DistinctnessService.flatMap(…)` | 4 | `DistinctnessService.filter(…)`, `DistinctnessService.map(…)`, `DistinctnessService.groupOf`, `DistinctnessService.map(…)` | `projects/affirmancy/affirmancy-core/src/modules/affirmation-graph/modules/distinctness/distinctness.service.ts:149` |
| `DistinctnessService.keepApprovals` | 4 | `DistinctnessService.map(…)`, `DistinctnessService.map(…)`, `DistinctnessService.filter(…)`, `DistinctnessService.map(…)` | `projects/affirmancy/affirmancy-core/src/modules/affirmation-graph/modules/distinctness/distinctness.service.ts:226` |
| `FacetTurnService.takeTurn` | 4 | `FacetTurnService.waitForTurn`, `upsertStoredAffirmations`, `FacetTurnService.failWaiting`, `FacetTurnService.startWaiting` | `projects/affirmancy/affirmancy-core/src/modules/affirmation-graph/modules/facet-turn/facet-turn.service.ts:135` |
| `GrammarBranchService.generateCandidates` | 4 | `PromptService.affirmationsGenerateAffirmations`, `GrammarBranchService.map(…)`, `InferenceService.generateStructured`, `GrammarBranchService.flatMap(…)` | `projects/affirmancy/affirmancy-core/src/modules/affirmation-graph/modules/grammar-branch/grammar-branch.service.ts:88` |
| `GrammarBranchService.storeKept` | 4 | `GrammarBranchService.toSorted(…)`, `GrammarBranchService.map(…)`, `GenerationService.addAffirmations`, `GrammarBranchService.toStoredAffirmations` | `projects/affirmancy/affirmancy-core/src/modules/affirmation-graph/modules/grammar-branch/grammar-branch.service.ts:230` |
| `AffirmationGraphService.loadGrammars` | 4 | `AffirmationGraphService.map(…)`, `AffirmationGraphService.filter(…)`, `AffirmationGraphService.map(…)`, `AffirmationGraphService.map(…)` | `projects/affirmancy/affirmancy-core/src/modules/affirmation-graph/affirmation-graph.service.ts:219` |
| `AffirmationGraphService.writeFacets` | 4 | `PromptService.affirmationsWriteFacets`, `InferenceService.generateStructured`, `AffirmationGraphService.refine(…)`, `AffirmationGraphService.distinctFacets` | `projects/affirmancy/affirmancy-core/src/modules/affirmation-graph/affirmation-graph.service.ts:472` |
| `ThreadsService.formatTable` | 4 | `ThreadsService.map(…)`, `ThreadsService.formatRow(…)`, `ThreadsService.formatRow`, `ThreadsService.map(…)` | `projects/affirmancy/affirmancy-core/src/modules/threads/threads.service.ts:163` |
| `PromptService.map(…)` | 3 | `PromptService.describeWritten`, `PromptService.describeRejected`, `PromptService.filter(…)` | `projects/affirmancy/affirmancy-core/src/modules/prompt/prompt.service.ts:59` |
| `PromptService.facetDirection` | 3 | `PromptService.describeRejected`, `PromptService.describeWritten`, `PromptService.filter(…)` | `projects/affirmancy/affirmancy-core/src/modules/prompt/prompt.service.ts:89` |
| `PromptService.grammarRules` | 3 | `PromptService.filter(…)`, `PromptService.map(…)`, `PromptService.personRule` | `projects/affirmancy/affirmancy-core/src/modules/prompt/prompt.service.ts:115` |
| `PromptService.affirmationsJudgeDistinctness` | 3 | `PromptService.messages`, `PromptService.subjectValues`, `PromptService.map(…)` | `projects/affirmancy/affirmancy-core/src/modules/prompt/prompt.service.ts:239` |
| `SourceDownloadService.assertPublicAddress` | 3 | `SourceDownloadSkip.constructor`, `SourceDownloadService.raceAgainstSignal`, `SourceDownloadService.find(…)` | `projects/affirmancy/affirmancy-core/src/modules/research/modules/source-download/source-download.service.ts:48` |
| `SourceDownloadService.isBotChallenge` | 3 | `SourceDownloadService.replaceAll(…)`, `SourceDownloadService.titleOf`, `SourceDownloadService.visibleTextOf` | `projects/affirmancy/affirmancy-core/src/modules/research/modules/source-download/source-download.service.ts:333` |
| `ResearchGraphService.searchSources` | 3 | `PromptService.searchSourcesQuery`, `ResearchService.gatherSources`, `ResearchService.renderSources` | `projects/affirmancy/affirmancy-core/src/modules/research-graph/research-graph.service.ts:105` |
| `FacetAssignmentService.assignRoundRobin` | 3 | `FacetAssignmentService.flatMap(…)`, `FacetAssignmentService.from(…)`, `FacetAssignmentService.from(…)` | `projects/affirmancy/affirmancy-core/src/modules/affirmation-graph/modules/facet-assignment/facet-assignment.service.ts:33` |
| `DistinctnessService.judgeDistinctness` | 3 | `PromptService.affirmationsJudgeDistinctness`, `InferenceService.generateStructured`, `DistinctnessService.map(…)` | `projects/affirmancy/affirmancy-core/src/modules/affirmation-graph/modules/distinctness/distinctness.service.ts:189` |
| `DistinctnessService.map(…)` | 3 | `DistinctnessService.filter(…)`, `DistinctnessService.map(…)`, `DistinctnessService.map(…)` | `projects/affirmancy/affirmancy-core/src/modules/affirmation-graph/modules/distinctness/distinctness.service.ts:287` |
| `FacetTurnService.shuffle` | 3 | `FacetTurnService.map(…)`, `FacetTurnService.toSorted(…)`, `FacetTurnService.map(…)` | `projects/affirmancy/affirmancy-core/src/modules/affirmation-graph/modules/facet-turn/facet-turn.service.ts:89` |
| `CandidateReviewService.validate` | 3 | `PromptService.affirmationsValidateAffirmation`, `PromptService.affirmationsValidateAffirmationSubject`, `InferenceService.generateStructured` | `projects/affirmancy/affirmancy-core/src/modules/affirmation-graph/modules/candidate-review/candidate-review.service.ts:42` |
| `GrammarBranchService.generateRewrite` | 3 | `PromptService.affirmationsRewriteAffirmation`, `InferenceService.generateStructured`, `GrammarBranchService.cleanAffirmationText` | `projects/affirmancy/affirmancy-core/src/modules/affirmation-graph/modules/grammar-branch/grammar-branch.service.ts:132` |
| `GrammarBranchService.writeGrammar` | 3 | `GrammarBranchService.writeUntilDone`, `GrammarBranchService.storeKept`, `GrammarBranchService.toBranchUpdate` | `projects/affirmancy/affirmancy-core/src/modules/affirmation-graph/modules/grammar-branch/grammar-branch.service.ts:473` |
| `GrammarBranchService.generate` | 3 | `GrammarBranchService.swapStuckFacets`, `GrammarBranchService.pendingFacets`, `GrammarBranchService.generateCandidates` | `projects/affirmancy/affirmancy-core/src/modules/affirmation-graph/modules/grammar-branch/grammar-branch.service.ts:478` |
| `AffirmationGraphService.addNode(…)` | 3 | `AffirmationGraphService.takeTurn(…)`, `FacetTurnService.takeTurn`, `AffirmationGraphService.map(…)` | `projects/affirmancy/affirmancy-core/src/modules/affirmation-graph/affirmation-graph.service.ts:126` |
| `AffirmationGraphService.map(…)` | 3 | `AffirmationGraphService.toIdentifiedGrammar`, `AffirmationGraphService.map(…)`, `AffirmationGraphService.filter(…)` | `projects/affirmancy/affirmancy-core/src/modules/affirmation-graph/affirmation-graph.service.ts:258` |
| `ThreadsService.grammarsOf` | 3 | `ThreadsService.find(…)`, `ThreadsService.filter(…)`, `PromptService.describeGrammar` | `projects/affirmancy/affirmancy-core/src/modules/threads/threads.service.ts:225` |
| `PromptService.describeWritten` | 2 | `PromptService.map(…)`, `PromptService.filter(…)` | `projects/affirmancy/affirmancy-core/src/modules/prompt/prompt.service.ts:75` |
| `PromptService.affirmationsAnalyzeDocument` | 2 | `PromptService.messages`, `PromptService.subjectValues` | `projects/affirmancy/affirmancy-core/src/modules/prompt/prompt.service.ts:180` |
| `PromptService.affirmationsAnalyzeSources` | 2 | `PromptService.messages`, `PromptService.subjectValues` | `projects/affirmancy/affirmancy-core/src/modules/prompt/prompt.service.ts:188` |
| `PromptService.affirmationsGenerateDocument` | 2 | `PromptService.messages`, `PromptService.subjectValues` | `projects/affirmancy/affirmancy-core/src/modules/prompt/prompt.service.ts:229` |
| `PromptService.affirmationsValidateAffirmation` | 2 | `PromptService.messages`, `PromptService.grammarValues` | `projects/affirmancy/affirmancy-core/src/modules/prompt/prompt.service.ts:275` |
| `PromptService.affirmationsValidateAffirmationSubject` | 2 | `PromptService.messages`, `PromptService.subjectValues` | `projects/affirmancy/affirmancy-core/src/modules/prompt/prompt.service.ts:285` |
| `PromptService.affirmationsWriteFacets` | 2 | `PromptService.messages`, `PromptService.subjectValues` | `projects/affirmancy/affirmancy-core/src/modules/prompt/prompt.service.ts:299` |
| `PromptService.searchSourcesQuery` | 2 | `PromptService.renderTemplate`, `PromptService.subjectValues` | `projects/affirmancy/affirmancy-core/src/modules/prompt/prompt.service.ts:354` |
| `SearxngService.reach` | 2 | `SearxngTimeoutError.constructor`, `SearxngUnreachableError.constructor` | `projects/affirmancy/affirmancy-core/src/modules/research/modules/searxng/searxng.service.ts:35` |
| `SearxngService.search` | 2 | `SearxngService.reach`, `SearxngService.map(…)` | `projects/affirmancy/affirmancy-core/src/modules/research/modules/searxng/searxng.service.ts:65` |
| `SourceDownloadService.fetchPage` | 2 | `SourceDownloadService.assertPublicAddress`, `SourceDownloadSkip.constructor` | `projects/affirmancy/affirmancy-core/src/modules/research/modules/source-download/source-download.service.ts:159` |
| `SourceDownloadService.download` | 2 | `SourceDownloadService.fetchMarkup`, `SourceDownloadService.describeFailure` | `projects/affirmancy/affirmancy-core/src/modules/research/modules/source-download/source-download.service.ts:314` |
| `SourceExtractionService.writeRow` | 2 | `SourceExtractionService.filter(…)`, `SourceExtractionService.map(…)` | `projects/affirmancy/affirmancy-core/src/modules/research/modules/source-extraction/source-extraction.service.ts:146` |
| `ResearchService.extractResult` | 2 | `SourceDownloadService.download`, `SourceExtractionService.extract` | `projects/affirmancy/affirmancy-core/src/modules/research/research.service.ts:48` |
| `ResearchService.selectSources` | 2 | `ResearchService.problemWith`, `ResearchService.truncate` | `projects/affirmancy/affirmancy-core/src/modules/research/research.service.ts:131` |
| `FacetAssignmentService.fillMissing` | 2 | `FacetAssignmentService.map(…)`, `FacetAssignmentService.map(…)` | `projects/affirmancy/affirmancy-core/src/modules/affirmation-graph/modules/facet-assignment/facet-assignment.service.ts:67` |
| `FacetAssignmentService.from(…)` | 2 | `FacetAssignmentService.find(…)`, `FacetAssignmentService.facetsOfLabels` | `projects/affirmancy/affirmancy-core/src/modules/affirmation-graph/modules/facet-assignment/facet-assignment.service.ts:109` |
| `FacetAssignmentService.reserveFacets` | 2 | `FacetAssignmentService.map(…)`, `FacetAssignmentService.from(…)` | `projects/affirmancy/affirmancy-core/src/modules/affirmation-graph/modules/facet-assignment/facet-assignment.service.ts:180` |
| `FacetAssignmentService.from(…)` | 2 | `FacetAssignmentService.toSorted(…)`, `FacetAssignmentService.filter(…)` | `projects/affirmancy/affirmancy-core/src/modules/affirmation-graph/modules/facet-assignment/facet-assignment.service.ts:187` |
| `DistinctnessService.assignRewriteFacets` | 2 | `DistinctnessService.map(…)`, `DistinctnessService.map(…)` | `projects/affirmancy/affirmancy-core/src/modules/affirmation-graph/modules/distinctness/distinctness.service.ts:60` |
| `DistinctnessService.connectedIds` | 2 | `DistinctnessService.rootOf`, `DistinctnessService.map(…)` | `projects/affirmancy/affirmancy-core/src/modules/affirmation-graph/modules/distinctness/distinctness.service.ts:90` |
| `DistinctnessService.map(…)` | 2 | `DistinctnessService.idOfLabel`, `DistinctnessService.flatMap(…)` | `projects/affirmancy/affirmancy-core/src/modules/affirmation-graph/modules/distinctness/distinctness.service.ts:213` |
| `DistinctnessService.flatMap(…)` | 2 | `DistinctnessService.filter(…)`, `DistinctnessService.map(…)` | `projects/affirmancy/affirmancy-core/src/modules/affirmation-graph/modules/distinctness/distinctness.service.ts:282` |
| `DistinctnessService.profileOf` | 2 | `DistinctnessService.filter(…)`, `DistinctnessService.filter(…)` | `projects/affirmancy/affirmancy-core/src/modules/affirmation-graph/modules/distinctness/distinctness.service.ts:298` |
| `DistinctnessService.flatMap(…)` | 2 | `DistinctnessService.map(…)`, `DistinctnessService.filter(…)` | `projects/affirmancy/affirmancy-core/src/modules/affirmation-graph/modules/distinctness/distinctness.service.ts:444` |
| `DistinctnessService.map(…)` | 2 | `DistinctnessService.find(…)`, `DistinctnessService.find(…)` | `projects/affirmancy/affirmancy-core/src/modules/affirmation-graph/modules/distinctness/distinctness.service.ts:447` |
| `DistinctnessService.map(…)` | 2 | `DistinctnessService.map(…)`, `DistinctnessService.filter(…)` | `projects/affirmancy/affirmancy-core/src/modules/affirmation-graph/modules/distinctness/distinctness.service.ts:468` |
| `FacetTurnService.startWaiting` | 2 | `FacetTurnService.flatMap(…)`, `FacetTurnService.some(…)` | `projects/affirmancy/affirmancy-core/src/modules/affirmation-graph/modules/facet-turn/facet-turn.service.ts:39` |
| `GrammarBranchService.pendingFacets` | 2 | `GrammarBranchService.map(…)`, `GrammarBranchService.flatMap(…)` | `projects/affirmancy/affirmancy-core/src/modules/affirmation-graph/modules/grammar-branch/grammar-branch.service.ts:173` |
| `GrammarBranchService.flatMap(…)` | 2 | `GrammarBranchService.map(…)`, `GrammarBranchService.filter(…)` | `projects/affirmancy/affirmancy-core/src/modules/affirmation-graph/modules/grammar-branch/grammar-branch.service.ts:189` |
| `GrammarBranchService.writeUntilDone` | 2 | `RetryDelayService.wait`, `GrammarBranchService.writeAttempt` | `projects/affirmancy/affirmancy-core/src/modules/affirmation-graph/modules/grammar-branch/grammar-branch.service.ts:388` |
| `AffirmationGraphService.addNode(…)` | 2 | `AffirmationGraphService.takeTurn(…)`, `FacetTurnService.takeTurn` | `projects/affirmancy/affirmancy-core/src/modules/affirmation-graph/affirmation-graph.service.ts:149` |
| `AffirmationGraphService.addConditionalEdges(…)` | 2 | `AffirmationGraphService.map(…)`, `DistinctnessService.clashRewriteInputs` | `projects/affirmancy/affirmancy-core/src/modules/affirmation-graph/affirmation-graph.service.ts:177` |
| `AffirmationGraphService.grammarSends` | 2 | `AffirmationGraphService.map(…)`, `FacetTurnService.shuffle` | `projects/affirmancy/affirmancy-core/src/modules/affirmation-graph/affirmation-graph.service.ts:199` |
| `AffirmationGraphService.outcomesInGrammarOrder` | 2 | `AffirmationGraphService.map(…)`, `AffirmationGraphService.toSorted(…)` | `projects/affirmancy/affirmancy-core/src/modules/affirmation-graph/affirmation-graph.service.ts:269` |
| `AffirmationGraphService.flatMap(…)` | 2 | `AffirmationGraphService.map(…)`, `AffirmationGraphService.filter(…)` | `projects/affirmancy/affirmancy-core/src/modules/affirmation-graph/affirmation-graph.service.ts:319` |
| `AffirmationGraphService.analyzeDocument` | 2 | `AffirmationGraphService.writeDocument`, `PromptService.affirmationsAnalyzeDocument` | `projects/affirmancy/affirmancy-core/src/modules/affirmation-graph/affirmation-graph.service.ts:351` |
| `AffirmationGraphService.analyzeSources` | 2 | `AffirmationGraphService.writeDocument`, `PromptService.affirmationsAnalyzeSources` | `projects/affirmancy/affirmancy-core/src/modules/affirmation-graph/affirmation-graph.service.ts:373` |
| `AffirmationGraphService.generateDocument` | 2 | `AffirmationGraphService.writeDocument`, `PromptService.affirmationsGenerateDocument` | `projects/affirmancy/affirmancy-core/src/modules/affirmation-graph/affirmation-graph.service.ts:409` |
| `ThreadsService.formatModelCall` | 2 | `ThreadsService.flatMap(…)`, `ThreadService.fenced` | `projects/affirmancy/affirmancy-core/src/modules/threads/threads.service.ts:142` |
| `ThreadsService.map(…)` | 2 | `ThreadsService.formatRow(…)`, `ThreadsService.formatRow` | `projects/affirmancy/affirmancy-core/src/modules/threads/threads.service.ts:185` |
| `ThreadsService.flatMap(…)` | 2 | `ThreadsService.section`, `ThreadService.fenced` | `projects/affirmancy/affirmancy-core/src/modules/threads/threads.service.ts:199` |
| `ThreadsService.threadViewExtrasOf` | 2 | `ThreadsService.map(…)`, `ThreadsService.filter(…)` | `projects/affirmancy/affirmancy-core/src/modules/threads/threads.service.ts:294` |
| `ThreadsService.listThreads` | 2 | `ThreadService.listThreads`, `ThreadsService.flatMap(…)` | `projects/affirmancy/affirmancy-core/src/modules/threads/threads.service.ts:346` |
| `ThreadsService.renderThread` | 2 | `ThreadsService.viewThread`, `ThreadsService.formatThreadView` | `projects/affirmancy/affirmancy-core/src/modules/threads/threads.service.ts:362` |
| `ThreadsService.renderThreads` | 2 | `ThreadsService.listThreads`, `ThreadsService.formatTable` | `projects/affirmancy/affirmancy-core/src/modules/threads/threads.service.ts:374` |
| `reducer` | 1 | `upsertStoredAffirmations` | `projects/affirmancy/affirmancy-core/src/modules/affirmation-graph/affirmation-graph.constants.ts:87` |
| `transform(…)` | 1 | `map(…)` | `projects/affirmancy/affirmancy-core/src/modules/prompt/prompt.constants.ts:56` |
| `PromptService.describeFacets` | 1 | `PromptService.map(…)` | `projects/affirmancy/affirmancy-core/src/modules/prompt/prompt.service.ts:52` |
| `PromptService.describeRejected` | 1 | `PromptService.map(…)` | `projects/affirmancy/affirmancy-core/src/modules/prompt/prompt.service.ts:66` |
| `PromptService.grammarValues` | 1 | `PromptService.describeGrammar` | `projects/affirmancy/affirmancy-core/src/modules/prompt/prompt.service.ts:123` |
| `PromptService.messages` | 1 | `PromptService.renderTemplate` | `projects/affirmancy/affirmancy-core/src/modules/prompt/prompt.service.ts:137` |
| `PromptService.map(…)` | 1 | `PromptService.describeGrammar` | `projects/affirmancy/affirmancy-core/src/modules/prompt/prompt.service.ts:202` |
| `PromptService.map(…)` | 1 | `PromptService.toSpecifier` | `projects/affirmancy/affirmancy-core/src/modules/prompt/prompt.service.ts:325` |
| `PromptService.describeSubjectType` | 1 | `PromptService.map(…)` | `projects/affirmancy/affirmancy-core/src/modules/prompt/prompt.service.ts:330` |
| `PromptService.renderTemplate` | 1 | `PromptService.replace(…)` | `projects/affirmancy/affirmancy-core/src/modules/prompt/prompt.service.ts:338` |
| `SearxngUnreachableError.constructor` | 1 | `SearxngUnreachableError.describe` | `projects/affirmancy/affirmancy-core/src/modules/research/modules/searxng/searxng.constants.ts:49` |
| `SearxngService.requireReachable` | 1 | `SearxngService.reach` | `projects/affirmancy/affirmancy-core/src/modules/research/modules/searxng/searxng.service.ts:58` |
| `SourceDownloadService.find(…)` | 1 | `SourceDownloadService.isForbiddenAddress` | `projects/affirmancy/affirmancy-core/src/modules/research/modules/source-download/source-download.service.ts:64` |
| `SourceDownloadService.assertUsable` | 1 | `SourceDownloadService.assertUsableHeaders` | `projects/affirmancy/affirmancy-core/src/modules/research/modules/source-download/source-download.service.ts:76` |
| `SourceDownloadService.assertUsableHeaders` | 1 | `SourceDownloadSkip.constructor` | `projects/affirmancy/affirmancy-core/src/modules/research/modules/source-download/source-download.service.ts:86` |
| `SourceDownloadService.hiddenElementEnd` | 1 | `SourceDownloadService.find(…)` | `projects/affirmancy/affirmancy-core/src/modules/research/modules/source-download/source-download.service.ts:200` |
| `SourceDownloadService.find(…)` | 1 | `SourceDownloadService.endsTagName` | `projects/affirmancy/affirmancy-core/src/modules/research/modules/source-download/source-download.service.ts:206` |
| `SourceDownloadService.readBody` | 1 | `SourceDownloadSkip.constructor` | `projects/affirmancy/affirmancy-core/src/modules/research/modules/source-download/source-download.service.ts:231` |
| `SourceDownloadService.titleOf` | 1 | `SourceDownloadService.endsTagName` | `projects/affirmancy/affirmancy-core/src/modules/research/modules/source-download/source-download.service.ts:251` |
| `SourceDownloadService.visibleTextOf` | 1 | `SourceDownloadService.hiddenElementEnd` | `projects/affirmancy/affirmancy-core/src/modules/research/modules/source-download/source-download.service.ts:272` |
| `SourceDownloadService.raceAgainstSignal` | 1 | `SourceDownloadService.anonymous` | `projects/affirmancy/affirmancy-core/src/modules/research/modules/source-download/source-download.service.ts:377` |
| `SourceDownloadService.anonymous` | 1 | `SourceDownloadService.addEventListener(…)` | `projects/affirmancy/affirmancy-core/src/modules/research/modules/source-download/source-download.service.ts:384` |
| `SourceExtractionService.serializer` | 1 | `SourceExtractionService.renderNodeAsText` | `projects/affirmancy/affirmancy-core/src/modules/research/modules/source-extraction/source-extraction.service.ts:89` |
| `SourceExtractionService.readOrWarn` | 1 | `SourceExtractionService.read` | `projects/affirmancy/affirmancy-core/src/modules/research/modules/source-extraction/source-extraction.service.ts:100` |
| `SourceExtractionService.map(…)` | 1 | `SourceExtractionService.writeNode` | `projects/affirmancy/affirmancy-core/src/modules/research/modules/source-extraction/source-extraction.service.ts:137` |
| `SourceExtractionService.map(…)` | 1 | `SourceExtractionService.writeNode` | `projects/affirmancy/affirmancy-core/src/modules/research/modules/source-extraction/source-extraction.service.ts:151` |
| `SourceExtractionService.extract` | 1 | `SourceExtractionService.readOrWarn` | `projects/affirmancy/affirmancy-core/src/modules/research/modules/source-extraction/source-extraction.service.ts:162` |
| `SourceExtractionService.renderNodeAsText` | 1 | `SourceExtractionService.writeNode` | `projects/affirmancy/affirmancy-core/src/modules/research/modules/source-extraction/source-extraction.service.ts:174` |
| `ResearchService.firstOfEachAddress` | 1 | `ResearchService.filter(…)` | `projects/affirmancy/affirmancy-core/src/modules/research/research.service.ts:67` |
| `ResearchService.filter(…)` | 1 | `ResearchService.normalizeAddress` | `projects/affirmancy/affirmancy-core/src/modules/research/research.service.ts:72` |
| `ResearchService.normalizeAddress` | 1 | `ResearchService.filter(…)` | `projects/affirmancy/affirmancy-core/src/modules/research/research.service.ts:94` |
| `ResearchService.map(…)` | 1 | `ResearchService.extractResult` | `projects/affirmancy/affirmancy-core/src/modules/research/research.service.ts:187` |
| `ResearchService.renderSources` | 1 | `ResearchService.map(…)` | `projects/affirmancy/affirmancy-core/src/modules/research/research.service.ts:199` |
| `ResearchService.requireSearxng` | 1 | `SearxngService.requireReachable` | `projects/affirmancy/affirmancy-core/src/modules/research/research.service.ts:212` |
| `ResearchGraphService.invokeThread` | 1 | `ThreadFailedError.constructor` | `projects/affirmancy/affirmancy-core/src/modules/research-graph/research-graph.service.ts:90` |
| `FacetAssignmentService.facetsOfLabels` | 1 | `FacetAssignmentService.flatMap(…)` | `projects/affirmancy/affirmancy-core/src/modules/affirmation-graph/modules/facet-assignment/facet-assignment.service.ts:55` |
| `FacetAssignmentService.map(…)` | 1 | `FacetAssignmentService.filter(…)` | `projects/affirmancy/affirmancy-core/src/modules/affirmation-graph/modules/facet-assignment/facet-assignment.service.ts:71` |
| `FacetAssignmentService.keptFacets` | 1 | `FacetAssignmentService.from(…)` | `projects/affirmancy/affirmancy-core/src/modules/affirmation-graph/modules/facet-assignment/facet-assignment.service.ts:104` |
| `DistinctnessService.affirmationIndex` | 1 | `DistinctnessService.findIndex(…)` | `projects/affirmancy/affirmancy-core/src/modules/affirmation-graph/modules/distinctness/distinctness.service.ts:48` |
| `DistinctnessService.countFacetUsage` | 1 | `DistinctnessService.map(…)` | `projects/affirmancy/affirmancy-core/src/modules/affirmation-graph/modules/distinctness/distinctness.service.ts:122` |
| `DistinctnessService.map(…)` | 1 | `DistinctnessService.filter(…)` | `projects/affirmancy/affirmancy-core/src/modules/affirmation-graph/modules/distinctness/distinctness.service.ts:126` |
| `DistinctnessService.map(…)` | 1 | `DistinctnessService.profileOf` | `projects/affirmancy/affirmancy-core/src/modules/affirmation-graph/modules/distinctness/distinctness.service.ts:136` |
| `DistinctnessService.forEach(…)` | 1 | `DistinctnessService.forEach(…)` | `projects/affirmancy/affirmancy-core/src/modules/affirmation-graph/modules/distinctness/distinctness.service.ts:141` |
| `DistinctnessService.forEach(…)` | 1 | `DistinctnessService.isNearDuplicate` | `projects/affirmancy/affirmancy-core/src/modules/affirmation-graph/modules/distinctness/distinctness.service.ts:142` |
| `DistinctnessService.isNearDuplicate` | 1 | `DistinctnessService.sharedShare` | `projects/affirmancy/affirmancy-core/src/modules/affirmation-graph/modules/distinctness/distinctness.service.ts:177` |
| `DistinctnessService.flatMap(…)` | 1 | `DistinctnessService.idOfLabel` | `projects/affirmancy/affirmancy-core/src/modules/affirmation-graph/modules/distinctness/distinctness.service.ts:216` |
| `DistinctnessService.map(…)` | 1 | `DistinctnessService.filter(…)` | `projects/affirmancy/affirmancy-core/src/modules/affirmation-graph/modules/distinctness/distinctness.service.ts:246` |
| `DistinctnessService.flatMap(…)` | 1 | `DistinctnessService.sanitizeGroup` | `projects/affirmancy/affirmancy-core/src/modules/affirmation-graph/modules/distinctness/distinctness.service.ts:273` |
| `DistinctnessService.toSorted(…)` | 1 | `DistinctnessService.affirmationIndex` | `projects/affirmancy/affirmancy-core/src/modules/affirmation-graph/modules/distinctness/distinctness.service.ts:275` |
| `DistinctnessService.sanitizeGroup` | 1 | `DistinctnessService.filter(…)` | `projects/affirmancy/affirmancy-core/src/modules/affirmation-graph/modules/distinctness/distinctness.service.ts:314` |
| `DistinctnessService.sharedShare` | 1 | `DistinctnessService.filter(…)` | `projects/affirmancy/affirmancy-core/src/modules/affirmation-graph/modules/distinctness/distinctness.service.ts:339` |
| `DistinctnessService.sortInGrammarOrder` | 1 | `DistinctnessService.toSorted(…)` | `projects/affirmancy/affirmancy-core/src/modules/affirmation-graph/modules/distinctness/distinctness.service.ts:350` |
| `DistinctnessService.grammarPosition` | 1 | `DistinctnessService.findIndex(…)` | `projects/affirmancy/affirmancy-core/src/modules/affirmation-graph/modules/distinctness/distinctness.service.ts:354` |
| `DistinctnessService.toSorted(…)` | 1 | `DistinctnessService.grammarPosition` | `projects/affirmancy/affirmancy-core/src/modules/affirmation-graph/modules/distinctness/distinctness.service.ts:358` |
| `DistinctnessService.tryJudgeDistinctness` | 1 | `DistinctnessService.judgeDistinctness` | `projects/affirmancy/affirmancy-core/src/modules/affirmation-graph/modules/distinctness/distinctness.service.ts:365` |
| `DistinctnessService.textOf` | 1 | `DistinctnessService.find(…)` | `projects/affirmancy/affirmancy-core/src/modules/affirmation-graph/modules/distinctness/distinctness.service.ts:437` |
| `DistinctnessService.map(…)` | 1 | `DistinctnessService.textOf` | `projects/affirmancy/affirmancy-core/src/modules/affirmation-graph/modules/distinctness/distinctness.service.ts:473` |
| `FacetTurnService.waitForTurn` | 1 | `FacetTurnService.anonymous` | `projects/affirmancy/affirmancy-core/src/modules/affirmation-graph/modules/facet-turn/facet-turn.service.ts:57` |
| `FacetTurnService.anonymous` | 1 | `FacetTurnService.startWaiting` | `projects/affirmancy/affirmancy-core/src/modules/affirmation-graph/modules/facet-turn/facet-turn.service.ts:61` |
| `FacetTurnService.map(…)` | 1 | `FacetTurnService.filter(…)` | `projects/affirmancy/affirmancy-core/src/modules/affirmation-graph/modules/facet-turn/facet-turn.service.ts:109` |
| `CandidateReviewService.describeValidationFailure` | 1 | `PromptService.describeGrammar` | `projects/affirmancy/affirmancy-core/src/modules/affirmation-graph/modules/candidate-review/candidate-review.service.ts:33` |
| `CandidateReviewService.map(…)` | 1 | `CandidateReviewService.describeValidationFailure` | `projects/affirmancy/affirmancy-core/src/modules/affirmation-graph/modules/candidate-review/candidate-review.service.ts:92` |
| `RetryDelayService.wait` | 1 | `RetryDelayService.anonymous` | `projects/affirmancy/affirmancy-core/src/modules/affirmation-graph/modules/retry-delay/retry-delay.service.ts:24` |
| `GrammarBranchService.describeShortfall` | 1 | `PromptService.describeGrammar` | `projects/affirmancy/affirmancy-core/src/modules/affirmation-graph/modules/grammar-branch/grammar-branch.service.ts:69` |
| `GrammarBranchService.flatMap(…)` | 1 | `GrammarBranchService.cleanAffirmationText` | `projects/affirmancy/affirmancy-core/src/modules/affirmation-graph/modules/grammar-branch/grammar-branch.service.ts:108` |
| `GrammarBranchService.rejectedCandidates` | 1 | `GrammarBranchService.flatMap(…)` | `projects/affirmancy/affirmancy-core/src/modules/affirmation-graph/modules/grammar-branch/grammar-branch.service.ts:185` |
| `GrammarBranchService.reviewCandidates` | 1 | `CandidateReviewService.reviewCandidate` | `projects/affirmancy/affirmancy-core/src/modules/affirmation-graph/modules/grammar-branch/grammar-branch.service.ts:206` |
| `GrammarBranchService.sumTokenUsage` | 1 | `GrammarBranchService.reduce(…)` | `projects/affirmancy/affirmancy-core/src/modules/affirmation-graph/modules/grammar-branch/grammar-branch.service.ts:253` |
| `GrammarBranchService.swapStuckFacets` | 1 | `GrammarBranchService.filter(…)` | `projects/affirmancy/affirmancy-core/src/modules/affirmation-graph/modules/grammar-branch/grammar-branch.service.ts:265` |
| `GrammarBranchService.toStoredAffirmations` | 1 | `GrammarBranchService.map(…)` | `projects/affirmancy/affirmancy-core/src/modules/affirmation-graph/modules/grammar-branch/grammar-branch.service.ts:342` |
| `GrammarBranchService.generate` | 1 | `GrammarBranchService.generateRewrite` | `projects/affirmancy/affirmancy-core/src/modules/affirmation-graph/modules/grammar-branch/grammar-branch.service.ts:433` |
| `GrammarBranchService.wanted` | 1 | `GrammarBranchService.pendingFacets` | `projects/affirmancy/affirmancy-core/src/modules/affirmation-graph/modules/grammar-branch/grammar-branch.service.ts:491` |
| `AffirmationGraphService.addNode(…)` | 1 | `ResearchGraphService.searchSources` | `projects/affirmancy/affirmancy-core/src/modules/affirmation-graph/affirmation-graph.service.ts:95` |
| `AffirmationGraphService.addNode(…)` | 1 | `AffirmationGraphService.analyzeSources` | `projects/affirmancy/affirmancy-core/src/modules/affirmation-graph/affirmation-graph.service.ts:98` |
| `AffirmationGraphService.addNode(…)` | 1 | `AffirmationGraphService.generateDocument` | `projects/affirmancy/affirmancy-core/src/modules/affirmation-graph/affirmation-graph.service.ts:101` |
| `AffirmationGraphService.addNode(…)` | 1 | `AffirmationGraphService.analyzeDocument` | `projects/affirmancy/affirmancy-core/src/modules/affirmation-graph/affirmation-graph.service.ts:104` |
| `AffirmationGraphService.addNode(…)` | 1 | `AffirmationGraphService.writeFacets` | `projects/affirmancy/affirmancy-core/src/modules/affirmation-graph/affirmation-graph.service.ts:107` |
| `AffirmationGraphService.addNode(…)` | 1 | `FacetAssignmentService.assignFacets` | `projects/affirmancy/affirmancy-core/src/modules/affirmation-graph/affirmation-graph.service.ts:110` |
| `AffirmationGraphService.takeTurn(…)` | 1 | `GrammarBranchService.writeGrammar` | `projects/affirmancy/affirmancy-core/src/modules/affirmation-graph/affirmation-graph.service.ts:130` |
| `AffirmationGraphService.swapFacet` | 1 | `FacetTurnService.swapFacet` | `projects/affirmancy/affirmancy-core/src/modules/affirmation-graph/affirmation-graph.service.ts:135` |
| `AffirmationGraphService.addNode(…)` | 1 | `DistinctnessService.checkDistinctness` | `projects/affirmancy/affirmancy-core/src/modules/affirmation-graph/affirmation-graph.service.ts:144` |
| `AffirmationGraphService.takeTurn(…)` | 1 | `GrammarBranchService.rewriteAffirmation` | `projects/affirmancy/affirmancy-core/src/modules/affirmation-graph/affirmation-graph.service.ts:155` |
| `AffirmationGraphService.addConditionalEdges(…)` | 1 | `AffirmationGraphService.grammarSends` | `projects/affirmancy/affirmancy-core/src/modules/affirmation-graph/affirmation-graph.service.ts:171` |
| `AffirmationGraphService.distinctFacets` | 1 | `AffirmationGraphService.filter(…)` | `projects/affirmancy/affirmancy-core/src/modules/affirmation-graph/affirmation-graph.service.ts:191` |
| `AffirmationGraphService.filter(…)` | 1 | `AffirmationGraphService.findIndex(…)` | `projects/affirmancy/affirmancy-core/src/modules/affirmation-graph/affirmation-graph.service.ts:193` |
| `AffirmationGraphService.map(…)` | 1 | `AffirmationGraphService.facetsOfGrammar` | `projects/affirmancy/affirmancy-core/src/modules/affirmation-graph/affirmation-graph.service.ts:201` |
| `AffirmationGraphService.toIdentifiedGrammar` | 1 | `AffirmationGraphService.toGrammarValue` | `projects/affirmancy/affirmancy-core/src/modules/affirmation-graph/affirmation-graph.service.ts:291` |
| `AffirmationGraphService.toKnownRepeats` | 1 | `AffirmationGraphService.map(…)` | `projects/affirmancy/affirmancy-core/src/modules/affirmation-graph/affirmation-graph.service.ts:314` |
| `AffirmationGraphService.map(…)` | 1 | `AffirmationGraphService.flatMap(…)` | `projects/affirmancy/affirmancy-core/src/modules/affirmation-graph/affirmation-graph.service.ts:318` |
| `AffirmationGraphService.writeDocument` | 1 | `InferenceService.generate` | `projects/affirmancy/affirmancy-core/src/modules/affirmation-graph/affirmation-graph.service.ts:328` |
| `AffirmationGraphService.refine(…)` | 1 | `AffirmationGraphService.distinctFacets` | `projects/affirmancy/affirmancy-core/src/modules/affirmation-graph/affirmation-graph.service.ts:492` |
| `ThreadsService.documentsOf` | 1 | `ThreadsService.flatMap(…)` | `projects/affirmancy/affirmancy-core/src/modules/threads/threads.service.ts:94` |
| `ThreadsService.formatGrammar` | 1 | `ThreadsService.map(…)` | `projects/affirmancy/affirmancy-core/src/modules/threads/threads.service.ts:107` |
| `ThreadsService.map(…)` | 1 | `ThreadsService.describeVerdict` | `projects/affirmancy/affirmancy-core/src/modules/threads/threads.service.ts:118` |
| `ThreadsService.flatMap(…)` | 1 | `ThreadService.fenced` | `projects/affirmancy/affirmancy-core/src/modules/threads/threads.service.ts:145` |
| `ThreadsService.formatStep` | 1 | `ThreadsService.map(…)` | `projects/affirmancy/affirmancy-core/src/modules/threads/threads.service.ts:155` |
| `ThreadsService.map(…)` | 1 | `ThreadsService.formatModelCall` | `projects/affirmancy/affirmancy-core/src/modules/threads/threads.service.ts:158` |
| `ThreadsService.map(…)` | 1 | `ThreadsService.map(…)` | `projects/affirmancy/affirmancy-core/src/modules/threads/threads.service.ts:164` |
| `ThreadsService.formatRow` | 1 | `ThreadsService.map(…)` | `projects/affirmancy/affirmancy-core/src/modules/threads/threads.service.ts:171` |
| `ThreadsService.map(…)` | 1 | `ThreadsService.formatGrammar` | `projects/affirmancy/affirmancy-core/src/modules/threads/threads.service.ts:206` |
| `ThreadsService.map(…)` | 1 | `ThreadsService.formatStep` | `projects/affirmancy/affirmancy-core/src/modules/threads/threads.service.ts:219` |
| `ThreadsService.map(…)` | 1 | `ThreadsService.map(…)` | `projects/affirmancy/affirmancy-core/src/modules/threads/threads.service.ts:309` |
| `ThreadsService.toThreadRow` | 1 | `ThreadsService.parseThread` | `projects/affirmancy/affirmancy-core/src/modules/threads/threads.service.ts:326` |
| `ThreadsService.flatMap(…)` | 1 | `ThreadsService.toThreadRow` | `projects/affirmancy/affirmancy-core/src/modules/threads/threads.service.ts:358` |

</details>
<!-- callidescope:end -->
