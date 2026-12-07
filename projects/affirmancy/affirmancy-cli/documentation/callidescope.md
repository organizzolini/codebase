<!-- callidescope:start -->

## 🔬 Callidescope

Call stacks traced through `projects/affirmancy/affirmancy-cli`, deepest first. Each frame shows what it takes, what it returns, and what its documentation says.

| Measure | Value |
| --- | --- |
| Callables | 63 |
| Files | 31 |
| Calls traced | 73 |
| Call stacks | 7 |
| Deepest stack | 15 |
| Stacks through recursion | 0 |
| Unfollowable calls | 9 |

### Limits

What this project is judged against, as declared in its own `callidescope.config.ts`.

| Limit | Value |
| --- | --- |
| `maximumCallableDepth` | 17 |
| `maximumCallableBreadth` | none |

### Call stacks (depth)

**1. `GenerateAffirmationsCommand.run`** — depth ≥ 15 · decorated-method

```text
🚀 GenerateAffirmationsCommand.run(_passedParameters: string[], options: GenerateAffirmationsFlags): Promise<void> [projects/affirmancy/affirmancy-cli/src/modules/generate-affirmations/generate-affirmations.command.ts:138]
   ↳ Chooses subjects, checks the OpenRouter settings and SearxNG once, then generates for each in turn.
  └─> GenerateAffirmationsCommand.generateFor(…): Promise<FailedSubject | undefined> [projects/affirmancy/affirmancy-cli/src/modules/generate-affirmations/generate-affirmations.command.ts:53]
     ↳ Generates for one subject and logs the result; the failure when it failed.
    └─> AffirmationGraphService.run(…): Promise<AffirmationGraphRun> [projects/affirmancy/affirmancy-core/src/modules/affirmation-graph/affirmation-graph.service.ts:385]
       ↳ Writes affirmations for each grammar as a new thread; a failure throws a `ThreadFailedError` carrying the thread id.
      └─> AffirmationGraphService.addNode(…)(…): Promise<UpdateType<{ modelCalls: BaseChannel<readonly ModelCall[], readonly ModelCall[] | OverwriteValue<readonly ModelCall[]>, unknown>; query: LastValue<string>; ... 5 more ...; tokenUsage: BaseChannel<...>; }>> [projects/affirmancy/affirmancy-core/src/modules/affirmation-graph/affirmation-graph.service.ts:402]
        └─> ResearchGraphService.searchSources(state: ResearchState): Promise<ResearchUpdate> [projects/affirmancy/affirmancy-core/src/modules/research-graph/research-graph.service.ts:88]
           ↳ Searches for the subject and returns the query and the rendered pages; fails with `NoSourcesError` if none could be…
          └─> ResearchService.gatherSources(query: string): Promise<ResearchSource[]> [projects/affirmancy/affirmancy-core/src/modules/research/research.service.ts:160]
             ↳ Returns the readable pages among the first twelve results, each cut to 32,000 characters; fails when none are left.
            └─> ResearchService.map(…)(result: SearxngResult): Promise<ExtractedSource | undefined> [projects/affirmancy/affirmancy-core/src/modules/research/research.service.ts:163]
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

**2. `ThreadsCommand.run`** — depth ≥ 11 · decorated-method

```text
🚀 ThreadsCommand.run(_passedParameters: string[], options: ThreadsFlags): Promise<void> [projects/affirmancy/affirmancy-cli/src/modules/thread/modules/threads/threads.command.ts:72]
   ↳ Prints the matching threads as an aligned table, or says there are none.
  └─> ThreadsService.renderThreads(options: ThreadListOptions): Promise<string> [projects/affirmancy/affirmancy-core/src/modules/threads/threads.service.ts:131]
     ↳ The matching threads as an aligned table, or a sentence saying none match.
    └─> ThreadsService.listThreads({ kind, limit, subjectSlug, }: ThreadListOptions): Promise<ThreadRow[]> [projects/affirmancy/affirmancy-core/src/modules/threads/threads.service.ts:101]
       ↳ The threads matching the filters, newest first.
      └─> ThreadService.listThreads(options: ListThreadsOptions): Promise<ThreadSummary[]> [projects/common/inference/src/modules/thread/thread.service.ts:184]
         ↳ Threads whose metadata contains `metadata`, newest first.
        └─> ThreadService.map(…)(row: ThreadRow): Promise<ThreadSummary> [projects/common/inference/src/modules/thread/thread.service.ts:187]
          └─> ThreadService.summarize(row: ThreadRow): Promise<ThreadSummary> [projects/common/inference/src/modules/thread/thread.service.ts:81]
             ↳ A row with its newest checkpoint's status and state.
            └─> CheckpointerService.saver(): Promise<PostgresSaver> [projects/common/inference/src/modules/checkpointer/checkpointer.service.ts:133]
               ↳ The saver, set up on the first call.
              └─> CheckpointerService.open(): Promise<PostgresSaver> [projects/common/inference/src/modules/checkpointer/checkpointer.service.ts:70]
                 ↳ Connects the saver and creates its tables; a failed setup closes the connection again.
                └─> CheckpointerService.connection(): PostgresConnection [projects/common/inference/src/modules/checkpointer/checkpointer.service.ts:93]
                   ↳ Where the project's database is, read from its `<PROJECT>_POSTGRES_*` variables.
                  └─> postgresConnection({ environment, project, }: PostgresConnectionSource): PostgresConnection [projects/common/persistence/src/modules/postgresql/postgresql.utilities.ts:102]
                     ↳ The connection a project's prefixed variables describe, defaulted the way `postgresEnvironmentSchema` defaults them.
                    └─> postgresEnvironmentKey(project: string, field: PostgresConnectionField): string [projects/common/persistence/src/modules/postgresql/postgresql.utilities.ts:165]
                       ↳ The variable a project reads `field` from, such as `LEXICO_POSTGRES_DATABASE`.
```

**3. `ThreadCommand.run`** — depth ≥ 11 · decorated-method

```text
🚀 ThreadCommand.run(passedParameters: string[], options: ThreadFlags): Promise<void> [projects/affirmancy/affirmancy-cli/src/modules/thread/thread.command.ts:66]
   ↳ Prints the thread; rejects an id that is not a UUID before any query.
  └─> ThreadsService.renderThread(threadId: string, { format, ...options }: ThreadRenderOptions): Promise<string> [projects/affirmancy/affirmancy-core/src/modules/threads/threads.service.ts:119]
     ↳ One thread written as JSON or as formatted markdown; throws `ThreadNotFoundError` like `viewThread`.
    └─> ThreadsService.viewThread(threadId: string, options?: ThreadViewOptions): Promise<ThreadView> [projects/affirmancy/affirmancy-core/src/modules/threads/threads.service.ts:140]
       ↳ One thread in full; throws `ThreadNotFoundError` when it is unknown or another application's.
      └─> ThreadService.getWholeThread(threadId: string, options?: ReadThreadOptions): Promise<ThreadDetails> [projects/common/inference/src/modules/thread/thread.service.ts:143]
         ↳ The whole thread: its summary and every step; throws if there is no such thread.
        └─> ThreadService.getThread(threadId: string): Promise<ThreadSummary> [projects/common/inference/src/modules/thread/thread.service.ts:132]
           ↳ One thread's summary; throws if there is no such thread.
          └─> ThreadService.selectThreads(…): Promise<ThreadRow[]> [projects/common/inference/src/modules/thread/thread.service.ts:45]
             ↳ One row per thread, found with SQL because the saver cannot list distinct threads.
            └─> CheckpointerService.saver(): Promise<PostgresSaver> [projects/common/inference/src/modules/checkpointer/checkpointer.service.ts:133]
               ↳ The saver, set up on the first call.
              └─> CheckpointerService.open(): Promise<PostgresSaver> [projects/common/inference/src/modules/checkpointer/checkpointer.service.ts:70]
                 ↳ Connects the saver and creates its tables; a failed setup closes the connection again.
                └─> CheckpointerService.connection(): PostgresConnection [projects/common/inference/src/modules/checkpointer/checkpointer.service.ts:93]
                   ↳ Where the project's database is, read from its `<PROJECT>_POSTGRES_*` variables.
                  └─> postgresConnection({ environment, project, }: PostgresConnectionSource): PostgresConnection [projects/common/persistence/src/modules/postgresql/postgresql.utilities.ts:102]
                     ↳ The connection a project's prefixed variables describe, defaulted the way `postgresEnvironmentSchema` defaults them.
                    └─> postgresEnvironmentKey(project: string, field: PostgresConnectionField): string [projects/common/persistence/src/modules/postgresql/postgresql.utilities.ts:165]
                       ↳ The variable a project reads `field` from, such as `LEXICO_POSTGRES_DATABASE`.
```

<details>
<summary>4 more call stacks</summary>

**4. `GenerateAffirmationsCommand.parseGrammar`** — depth 3 · decorated-method

```text
🚀 GenerateAffirmationsCommand.parseGrammar(value: string, previous?: readonly string[]): string[] [projects/affirmancy/affirmancy-cli/src/modules/generate-affirmations/generate-affirmations.command.ts:105]
   ↳ Collects `--grammar`, which may repeat or hold a comma list.
  └─> InputService.collectValues(value: string, previous?: readonly string[]): string[] [projects/affirmancy/affirmancy-cli/src/modules/input/input.service.ts:217]
     ↳ Collects a repeatable, comma-separated flag: `--type a,b --type c` gives `[a, b, c]`.
    └─> InputService.filter(…)(part: string): boolean [projects/affirmancy/affirmancy-cli/src/modules/input/input.service.ts:223]
```

**5. `GenerateAffirmationsCommand.parseSubject`** — depth 3 · decorated-method

```text
🚀 GenerateAffirmationsCommand.parseSubject(value: string, previous?: readonly string[]): string[] [projects/affirmancy/affirmancy-cli/src/modules/generate-affirmations/generate-affirmations.command.ts:115]
   ↳ Collects `--subject`, which may repeat or hold a comma list.
  └─> InputService.collectValues(value: string, previous?: readonly string[]): string[] [projects/affirmancy/affirmancy-cli/src/modules/input/input.service.ts:217]
     ↳ Collects a repeatable, comma-separated flag: `--type a,b --type c` gives `[a, b, c]`.
    └─> InputService.filter(…)(part: string): boolean [projects/affirmancy/affirmancy-cli/src/modules/input/input.service.ts:223]
```

**6. `GenerateAffirmationsCommand.parseType`** — depth 3 · decorated-method

```text
🚀 GenerateAffirmationsCommand.parseType(value: string, previous?: readonly string[]): string[] [projects/affirmancy/affirmancy-cli/src/modules/generate-affirmations/generate-affirmations.command.ts:125]
   ↳ Collects `--type`, which may repeat or hold a comma list.
  └─> InputService.collectValues(value: string, previous?: readonly string[]): string[] [projects/affirmancy/affirmancy-cli/src/modules/input/input.service.ts:217]
     ↳ Collects a repeatable, comma-separated flag: `--type a,b --type c` gives `[a, b, c]`.
    └─> InputService.filter(…)(part: string): boolean [projects/affirmancy/affirmancy-cli/src/modules/input/input.service.ts:223]
```

**7. `SeedCommand.run`** — depth ≥ 3 · decorated-method

```text
🚀 SeedCommand.run(): Promise<void> [projects/affirmancy/affirmancy-cli/src/modules/seed/seed.command.ts:59]
   ↳ Runs each seeding service in order in one transaction; a throwing service is logged and rethrown, rolling back.
  └─> SeedCommand.transaction(…)(entityManager: EntityManager): Promise<void> [projects/affirmancy/affirmancy-cli/src/modules/seed/seed.command.ts:60]
    └─> SeedCommand.countRows(entityManager: EntityManager): Promise<number> [projects/affirmancy/affirmancy-cli/src/modules/seed/seed.command.ts:43]
       ↳ Counts the rows of every table the data source maps, which is what a step added when it grows.
```

</details>

### Breadth

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `GenerateAffirmationsCommand.run` | 5 | `InputService.generateAffirmationsInput`, `PreflightService.requireInferenceSettings`, `PreflightService.requireSearxng`, `GenerateAffirmationsCommand.generateFor`, `GenerationFailedError.constructor` | `projects/affirmancy/affirmancy-cli/src/modules/generate-affirmations/generate-affirmations.command.ts:138` |
| `InputService.subjectsOfType` | 4 | `InputService.find(…)`, `InputError.constructor`, `subjectEntityOf`, `InputService.map(…)` | `projects/affirmancy/affirmancy-cli/src/modules/input/input.service.ts:113` |
| `InputService.subjectWithSlug` | 4 | `InputError.constructor`, `InputService.subjectsWithSlug`, `InputService.entitiesNamed`, `InputService.map(…)` | `projects/affirmancy/affirmancy-cli/src/modules/input/input.service.ts:156` |

<details>
<summary>28 more callables</summary>

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `InputService.choice` | 4 | `InputService.readVariable`, `InputService.find(…)`, `InputError.constructor`, `InputService.describeFlag` | `projects/affirmancy/affirmancy-cli/src/modules/input/input.service.ts:194` |
| `InputService.selectSubjects` | 4 | `InputError.constructor`, `InputService.variableName`, `InputService.subjectsOfType`, `InputService.subjectWithSlug` | `projects/affirmancy/affirmancy-cli/src/modules/input/input.service.ts:260` |
| `GenerateAffirmationsCommand.generateFor` | 4 | `describeSubject`, `AffirmationGraphService.run`, `summarizeResult`, `describeFailedSubject` | `projects/affirmancy/affirmancy-cli/src/modules/generate-affirmations/generate-affirmations.command.ts:53` |
| `InputService.switchOn` | 3 | `InputService.readVariable`, `InputError.constructor`, `InputService.describeFlag` | `projects/affirmancy/affirmancy-cli/src/modules/input/input.service.ts:289` |
| `InputService.threadsInput` | 3 | `InputService.choice`, `InputService.text`, `InputService.wholeNumber` | `projects/affirmancy/affirmancy-cli/src/modules/input/input.service.ts:325` |
| `InputService.wholeNumber` | 3 | `InputService.readVariable`, `InputError.constructor`, `InputService.describeFlag` | `projects/affirmancy/affirmancy-cli/src/modules/input/input.service.ts:342` |
| `ThreadCommand.run` | 3 | `InvalidThreadIdError.constructor`, `InputService.threadInput`, `ThreadsService.renderThread` | `projects/affirmancy/affirmancy-cli/src/modules/thread/thread.command.ts:66` |
| `InputService.entitiesNamed` | 2 | `InputService.filter(…)`, `InputError.constructor` | `projects/affirmancy/affirmancy-cli/src/modules/input/input.service.ts:70` |
| `InputService.collectValues` | 2 | `InputService.filter(…)`, `InputService.map(…)` | `projects/affirmancy/affirmancy-cli/src/modules/input/input.service.ts:217` |
| `InputService.generateAffirmationsInput` | 2 | `InputService.list`, `InputService.selectSubjects` | `projects/affirmancy/affirmancy-cli/src/modules/input/input.service.ts:228` |
| `InputService.list` | 2 | `InputService.readVariable`, `InputService.collectValues` | `projects/affirmancy/affirmancy-cli/src/modules/input/input.service.ts:246` |
| `InputService.threadInput` | 2 | `InputService.choice`, `InputService.switchOn` | `projects/affirmancy/affirmancy-cli/src/modules/input/input.service.ts:315` |
| `PreflightService.requireInferenceSettings` | 2 | `PreflightService.filter(…)`, `MissingInferenceSettingsError.constructor` | `projects/affirmancy/affirmancy-cli/src/modules/preflight/preflight.service.ts:38` |
| `summarizeResult` | 2 | `filter(…)`, `reduce(…)` | `projects/affirmancy/affirmancy-cli/src/modules/generate-affirmations/generate-affirmations.utilities.ts:29` |
| `ThreadsCommand.run` | 2 | `InputService.threadsInput`, `ThreadsService.renderThreads` | `projects/affirmancy/affirmancy-cli/src/modules/thread/modules/threads/threads.command.ts:72` |
| `InputService.describeFlag` | 1 | `InputService.variableName` | `projects/affirmancy/affirmancy-cli/src/modules/input/input.service.ts:65` |
| `InputService.readVariable` | 1 | `InputService.variableName` | `projects/affirmancy/affirmancy-cli/src/modules/input/input.service.ts:91` |
| `InputService.map(…)` | 1 | `InputService.selected` | `projects/affirmancy/affirmancy-cli/src/modules/input/input.service.ts:132` |
| `InputService.subjectsWithSlug` | 1 | `InputService.selected` | `projects/affirmancy/affirmancy-cli/src/modules/input/input.service.ts:136` |
| `InputService.text` | 1 | `InputService.readVariable` | `projects/affirmancy/affirmancy-cli/src/modules/input/input.service.ts:310` |
| `PreflightService.requireSearxng` | 1 | `ResearchService.requireSearxng` | `projects/affirmancy/affirmancy-cli/src/modules/preflight/preflight.service.ts:49` |
| `GenerationFailedError.constructor` | 1 | `GenerationFailedError.map(…)` | `projects/affirmancy/affirmancy-cli/src/modules/generate-affirmations/generate-affirmations.constants.ts:9` |
| `describeSubject` | 1 | `describeSubjectType` | `projects/affirmancy/affirmancy-cli/src/modules/generate-affirmations/generate-affirmations.utilities.ts:24` |
| `GenerateAffirmationsCommand.parseGrammar` | 1 | `InputService.collectValues` | `projects/affirmancy/affirmancy-cli/src/modules/generate-affirmations/generate-affirmations.command.ts:105` |
| `GenerateAffirmationsCommand.parseSubject` | 1 | `InputService.collectValues` | `projects/affirmancy/affirmancy-cli/src/modules/generate-affirmations/generate-affirmations.command.ts:115` |
| `GenerateAffirmationsCommand.parseType` | 1 | `InputService.collectValues` | `projects/affirmancy/affirmancy-cli/src/modules/generate-affirmations/generate-affirmations.command.ts:125` |
| `SeedCommand.run` | 1 | `SeedCommand.transaction(…)` | `projects/affirmancy/affirmancy-cli/src/modules/seed/seed.command.ts:59` |
| `SeedCommand.transaction(…)` | 1 | `SeedCommand.countRows` | `projects/affirmancy/affirmancy-cli/src/modules/seed/seed.command.ts:60` |

</details>
<!-- callidescope:end -->
