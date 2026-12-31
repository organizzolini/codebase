<!-- callidescope:start -->

## 🔬 Callidescope

Call stacks traced through `projects/affirmancy/affirmancy-cli`, deepest first. Each frame shows what it takes, what it returns, and what its documentation says.

| Measure | Value |
| --- | --- |
| Callables | 64 |
| Files | 30 |
| Calls traced | 76 |
| Call stacks | 8 |
| Deepest stack | 17 |
| Stacks through recursion | 0 |
| Unfollowable calls | 9 |

### Limits

What this project is judged against, as declared in its own `callidescope.config.ts`.

| Limit | Value |
| --- | --- |
| `maximumCallableDepth` | 17 |
| `maximumCallableBreadth` | 8 |

### Call stacks (depth)

**1. `GenerateAffirmationsCommand.run`** — depth ≥ 17 · decorated-method

```text
🚀 GenerateAffirmationsCommand.run(_passedParameters: string[], options: GenerateAffirmationsFlags): Promise<void> [projects/affirmancy/affirmancy-cli/src/modules/generate-affirmations/generate-affirmations.command.ts:186]
   ↳ Chooses subjects, checks the OpenRouter settings and SearxNG once, then generates for each in turn.
  └─> GenerateAffirmationsCommand.generateFor(…): Promise<FailedSubject | undefined> [projects/affirmancy/affirmancy-cli/src/modules/generate-affirmations/generate-affirmations.command.ts:59]
     ↳ Generates for one subject and logs the result; the failure when it failed.
    └─> AffirmationGraphService.run(…): Promise<AffirmationGraphRun> [projects/affirmancy/affirmancy-core/src/modules/affirmation-graph/affirmation-graph.service.ts:431]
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

**2. `ThreadCommand.run`** — depth ≥ 12 · decorated-method

```text
🚀 ThreadCommand.run(passedParameters: string[], options: ThreadFlags): Promise<void> [projects/affirmancy/affirmancy-cli/src/modules/thread/thread.command.ts:66]
   ↳ Prints the thread; rejects an id that is not a UUID before any query.
  └─> ThreadsService.renderThread(threadId: string, { format, ...options }: ThreadRenderOptions): Promise<string> [projects/affirmancy/affirmancy-core/src/modules/threads/threads.service.ts:362]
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

**3. `ThreadsCommand.run`** — depth ≥ 11 · decorated-method

```text
🚀 ThreadsCommand.run(_passedParameters: string[], options: ThreadsFlags): Promise<void> [projects/affirmancy/affirmancy-cli/src/modules/thread/modules/threads/threads.command.ts:63]
   ↳ Prints the matching threads as an aligned table, or says there are none.
  └─> ThreadsService.renderThreads(options: ThreadListOptions): Promise<string> [projects/affirmancy/affirmancy-core/src/modules/threads/threads.service.ts:374]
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

<details>
<summary>5 more call stacks</summary>

**4. `GenerateAffirmationsCommand.parseGrammar`** — depth 3 · decorated-method

```text
🚀 GenerateAffirmationsCommand.parseGrammar(value: string, previous?: readonly string[]): string[] [projects/affirmancy/affirmancy-cli/src/modules/generate-affirmations/generate-affirmations.command.ts:153]
   ↳ Collects `--grammar`, which may repeat or hold a comma list.
  └─> InputService.collectValues(value: string, previous?: readonly string[]): string[] [projects/affirmancy/affirmancy-cli/src/modules/input/input.service.ts:218]
     ↳ Collects a repeatable, comma-separated flag: `--type a,b --type c` gives `[a, b, c]`.
    └─> InputService.filter(…)(part: string): boolean [projects/affirmancy/affirmancy-cli/src/modules/input/input.service.ts:224]
```

**5. `GenerateAffirmationsCommand.parseSubject`** — depth 3 · decorated-method

```text
🚀 GenerateAffirmationsCommand.parseSubject(value: string, previous?: readonly string[]): string[] [projects/affirmancy/affirmancy-cli/src/modules/generate-affirmations/generate-affirmations.command.ts:163]
   ↳ Collects `--subject`, which may repeat or hold a comma list.
  └─> InputService.collectValues(value: string, previous?: readonly string[]): string[] [projects/affirmancy/affirmancy-cli/src/modules/input/input.service.ts:218]
     ↳ Collects a repeatable, comma-separated flag: `--type a,b --type c` gives `[a, b, c]`.
    └─> InputService.filter(…)(part: string): boolean [projects/affirmancy/affirmancy-cli/src/modules/input/input.service.ts:224]
```

**6. `GenerateAffirmationsCommand.parseType`** — depth 3 · decorated-method

```text
🚀 GenerateAffirmationsCommand.parseType(value: string, previous?: readonly string[]): string[] [projects/affirmancy/affirmancy-cli/src/modules/generate-affirmations/generate-affirmations.command.ts:173]
   ↳ Collects `--type`, which may repeat or hold a comma list.
  └─> InputService.collectValues(value: string, previous?: readonly string[]): string[] [projects/affirmancy/affirmancy-cli/src/modules/input/input.service.ts:218]
     ↳ Collects a repeatable, comma-separated flag: `--type a,b --type c` gives `[a, b, c]`.
    └─> InputService.filter(…)(part: string): boolean [projects/affirmancy/affirmancy-cli/src/modules/input/input.service.ts:224]
```

**7. `SeedCommand.run`** — depth ≥ 3 · decorated-method

```text
🚀 SeedCommand.run(): Promise<void> [projects/affirmancy/affirmancy-cli/src/modules/seed/seed.command.ts:59]
   ↳ Runs each seeding service in order in one transaction; a throwing service is logged and rethrown, rolling back.
  └─> SeedCommand.transaction(…)(entityManager: EntityManager): Promise<void> [projects/affirmancy/affirmancy-cli/src/modules/seed/seed.command.ts:60]
    └─> SeedCommand.countRows(entityManager: EntityManager): Promise<number> [projects/affirmancy/affirmancy-cli/src/modules/seed/seed.command.ts:43]
       ↳ Counts the rows of every table the data source maps, which is what a step added when it grows.
```

**8. `main`** — depth 2 · module-bootstrap

```text
🚀 main(): Promise<void> [projects/affirmancy/affirmancy-cli/src/affirmancy-cli.main.ts:11]
   ↳ nest-commander's default handler exits 0 on a failed command, so this one logs the error and sets a non-zero exit code.
  └─> createCommandFactoryOptions(options?: CommandLoggingOptions): CommandFactoryOptions [projects/common/observability/src/modules/logger/logger.utilities.ts:15]
     ↳ Builds the options a command line's main file gives `CommandFactory.run`.
```

</details>

### Breadth

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `GenerateAffirmationsCommand.generateFor` | 6 | `GenerateAffirmationsCommand.describeSubject`, `AffirmationGraphService.run`, `GenerateAffirmationsCommand.summarizeResult`, `GenerateAffirmationsCommand.describeResultCounts`, `GenerateAffirmationsCommand.logKnownRepeats`, `GenerateAffirmationsCommand.describeFailedSubject` | `projects/affirmancy/affirmancy-cli/src/modules/generate-affirmations/generate-affirmations.command.ts:59` |
| `GenerateAffirmationsCommand.run` | 5 | `InputService.generateAffirmationsInput`, `PreflightService.requireInferenceSettings`, `PreflightService.requireSearxng`, `GenerateAffirmationsCommand.generateFor`, `GenerationFailedError.constructor` | `projects/affirmancy/affirmancy-cli/src/modules/generate-affirmations/generate-affirmations.command.ts:186` |
| `InputService.subjectsOfType` | 4 | `InputService.find(…)`, `InputError.constructor`, `SubjectService.subjectEntityOf`, `InputService.map(…)` | `projects/affirmancy/affirmancy-cli/src/modules/input/input.service.ts:114` |

<details>
<summary>30 more callables</summary>

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `InputService.subjectWithSlug` | 4 | `InputError.constructor`, `InputService.subjectsWithSlug`, `InputService.entitiesNamed`, `InputService.map(…)` | `projects/affirmancy/affirmancy-cli/src/modules/input/input.service.ts:157` |
| `InputService.choice` | 4 | `InputService.readVariable`, `InputService.find(…)`, `InputError.constructor`, `InputService.describeFlag` | `projects/affirmancy/affirmancy-cli/src/modules/input/input.service.ts:195` |
| `InputService.selectSubjects` | 4 | `InputError.constructor`, `InputService.variableName`, `InputService.subjectsOfType`, `InputService.subjectWithSlug` | `projects/affirmancy/affirmancy-cli/src/modules/input/input.service.ts:261` |
| `InputService.switchOn` | 3 | `InputService.readVariable`, `InputError.constructor`, `InputService.describeFlag` | `projects/affirmancy/affirmancy-cli/src/modules/input/input.service.ts:290` |
| `InputService.wholeNumber` | 3 | `InputService.readVariable`, `InputError.constructor`, `InputService.describeFlag` | `projects/affirmancy/affirmancy-cli/src/modules/input/input.service.ts:341` |
| `ThreadCommand.run` | 3 | `InvalidThreadIdError.constructor`, `InputService.threadInput`, `ThreadsService.renderThread` | `projects/affirmancy/affirmancy-cli/src/modules/thread/thread.command.ts:66` |
| `InputService.entitiesNamed` | 2 | `InputService.filter(…)`, `InputError.constructor` | `projects/affirmancy/affirmancy-cli/src/modules/input/input.service.ts:71` |
| `InputService.collectValues` | 2 | `InputService.filter(…)`, `InputService.map(…)` | `projects/affirmancy/affirmancy-cli/src/modules/input/input.service.ts:218` |
| `InputService.generateAffirmationsInput` | 2 | `InputService.list`, `InputService.selectSubjects` | `projects/affirmancy/affirmancy-cli/src/modules/input/input.service.ts:229` |
| `InputService.list` | 2 | `InputService.readVariable`, `InputService.collectValues` | `projects/affirmancy/affirmancy-cli/src/modules/input/input.service.ts:247` |
| `InputService.threadInput` | 2 | `InputService.choice`, `InputService.switchOn` | `projects/affirmancy/affirmancy-cli/src/modules/input/input.service.ts:316` |
| `InputService.threadsInput` | 2 | `InputService.text`, `InputService.wholeNumber` | `projects/affirmancy/affirmancy-cli/src/modules/input/input.service.ts:326` |
| `PreflightService.requireInferenceSettings` | 2 | `PreflightService.filter(…)`, `MissingInferenceSettingsError.constructor` | `projects/affirmancy/affirmancy-cli/src/modules/preflight/preflight.service.ts:38` |
| `GenerateAffirmationsCommand.summarizeResult` | 2 | `GenerateAffirmationsCommand.filter(…)`, `GenerateAffirmationsCommand.reduce(…)` | `projects/affirmancy/affirmancy-cli/src/modules/generate-affirmations/generate-affirmations.command.ts:212` |
| `ThreadsCommand.run` | 2 | `InputService.threadsInput`, `ThreadsService.renderThreads` | `projects/affirmancy/affirmancy-cli/src/modules/thread/modules/threads/threads.command.ts:63` |
| `InputService.describeFlag` | 1 | `InputService.variableName` | `projects/affirmancy/affirmancy-cli/src/modules/input/input.service.ts:66` |
| `InputService.readVariable` | 1 | `InputService.variableName` | `projects/affirmancy/affirmancy-cli/src/modules/input/input.service.ts:92` |
| `InputService.map(…)` | 1 | `InputService.selected` | `projects/affirmancy/affirmancy-cli/src/modules/input/input.service.ts:133` |
| `InputService.subjectsWithSlug` | 1 | `InputService.selected` | `projects/affirmancy/affirmancy-cli/src/modules/input/input.service.ts:137` |
| `InputService.text` | 1 | `InputService.readVariable` | `projects/affirmancy/affirmancy-cli/src/modules/input/input.service.ts:311` |
| `PreflightService.requireSearxng` | 1 | `ResearchService.requireSearxng` | `projects/affirmancy/affirmancy-cli/src/modules/preflight/preflight.service.ts:49` |
| `GenerationFailedError.constructor` | 1 | `GenerationFailedError.map(…)` | `projects/affirmancy/affirmancy-cli/src/modules/generate-affirmations/generate-affirmations.constants.ts:9` |
| `GenerateAffirmationsCommand.describeSubject` | 1 | `PromptService.describeSubjectType` | `projects/affirmancy/affirmancy-cli/src/modules/generate-affirmations/generate-affirmations.command.ts:54` |
| `GenerateAffirmationsCommand.logKnownRepeats` | 1 | `GenerateAffirmationsCommand.map(…)` | `projects/affirmancy/affirmancy-cli/src/modules/generate-affirmations/generate-affirmations.command.ts:107` |
| `GenerateAffirmationsCommand.parseGrammar` | 1 | `InputService.collectValues` | `projects/affirmancy/affirmancy-cli/src/modules/generate-affirmations/generate-affirmations.command.ts:153` |
| `GenerateAffirmationsCommand.parseSubject` | 1 | `InputService.collectValues` | `projects/affirmancy/affirmancy-cli/src/modules/generate-affirmations/generate-affirmations.command.ts:163` |
| `GenerateAffirmationsCommand.parseType` | 1 | `InputService.collectValues` | `projects/affirmancy/affirmancy-cli/src/modules/generate-affirmations/generate-affirmations.command.ts:173` |
| `SeedCommand.run` | 1 | `SeedCommand.transaction(…)` | `projects/affirmancy/affirmancy-cli/src/modules/seed/seed.command.ts:59` |
| `SeedCommand.transaction(…)` | 1 | `SeedCommand.countRows` | `projects/affirmancy/affirmancy-cli/src/modules/seed/seed.command.ts:60` |
| `main` | 1 | `createCommandFactoryOptions` | `projects/affirmancy/affirmancy-cli/src/affirmancy-cli.main.ts:11` |

</details>
<!-- callidescope:end -->
