<!-- callidescope:start -->

## 🔬 Callidescope

Call stacks traced through `projects/common/inference`, deepest first. Each frame shows what it takes, what it returns, and what its documentation says.

| Measure | Value |
| --- | --- |
| Callables | 121 |
| Files | 35 |
| Calls traced | 138 |
| Call stacks | 29 |
| Deepest stack | 11 |
| Stacks through recursion | 3 |
| Unfollowable calls | 17 |

### Limits

What this project is judged against, as declared in its own `callidescope.config.ts`.

| Limit | Value |
| --- | --- |
| `maximumCallableDepth` | 17 |
| `maximumCallableBreadth` | 8 |

### Call stacks (depth)

**1. `GraphRunsService.runFile`** — depth ≥ 11 · exported

```text
🚀 GraphRunsService.runFile(…): Promise<RunFileOutcome<Result>> [projects/common/inference/src/modules/graph-runs/graph-runs.service.ts:273]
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

**2. `GraphRunsService.run`** — depth ≥ 10 · exported

```text
🚀 GraphRunsService.run(…): Promise<GraphRunOutcome<State>> [projects/common/inference/src/modules/graph-runs/graph-runs.service.ts:220]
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

**3. `GraphRunsService.resumeOrStart`** — depth ≥ 9 · exported

```text
🚀 GraphRunsService.resumeOrStart({ arguments: input, command, }: GraphRunKey): Promise<GraphRun> [projects/common/inference/src/modules/graph-runs/graph-runs.service.ts:195]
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

<details>
<summary>26 more call stacks</summary>

**4. `ThreadService.getWholeThread`** — depth ≥ 8 · exported

```text
🚀 ThreadService.getWholeThread(threadId: string, options?: ReadThreadOptions): Promise<ThreadDetails> [projects/common/inference/src/modules/thread/thread.service.ts:134]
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

**5. `ThreadService.listThreads`** — depth ≥ 8 · exported

```text
🚀 ThreadService.listThreads(options: ListThreadsOptions): Promise<ThreadSummary[]> [projects/common/inference/src/modules/thread/thread.service.ts:182]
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

**6. `ThreadService.getThread`** — depth ≥ 7 · exported

```text
🚀 ThreadService.getThread(threadId: string): Promise<ThreadSummary> [projects/common/inference/src/modules/thread/thread.service.ts:123]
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

**7. `GraphRunsService.recordOnce`** — depth ≥ 7 · exported

```text
🚀 GraphRunsService.recordOnce({ arguments: input, command }: GraphRunKey, answer: object): Promise<void> [projects/common/inference/src/modules/graph-runs/graph-runs.service.ts:167]
   ↳ Records one answer in a new thread, never resumed; computed first, so a failure leaves no thread.
  └─> GraphRunsService.batchLoop(…): Promise<BatchGraph<State>> [projects/common/inference/src/modules/graph-runs/graph-runs.service.ts:122]
     ↳ A graph whose one node runs a batch, saves it, and loops until `nextBatch` says `"done"`.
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

**8. `InferenceService.embed`** — depth ≥ 7 · exported

```text
🚀 InferenceService.embed(…): Promise<InferenceResult<EmbeddingResult>> [projects/common/inference/src/modules/inference/inference.service.ts:263]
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

**9. `ThreadService.listSteps`** — depth ≥ 6 · exported

```text
🚀 ThreadService.listSteps(…): Promise<ThreadStep[]> [projects/common/inference/src/modules/thread/thread.service.ts:151]
   ↳ The thread's steps, oldest first, with each step's added messages when `messagesChannel` is named.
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

**10. `GraphRunsService.batchLoop`** — depth ≥ 6 · exported

```text
🚀 GraphRunsService.batchLoop(…): Promise<BatchGraph<State>> [projects/common/inference/src/modules/graph-runs/graph-runs.service.ts:122]
   ↳ A graph whose one node runs a batch, saves it, and loops until `nextBatch` says `"done"`.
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

**11. `CheckpointerService.saver`** — depth ≥ 5 · exported

```text
🚀 CheckpointerService.saver(): Promise<PostgresSaver> [projects/common/inference/src/modules/checkpointer/checkpointer.service.ts:202]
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

**12. `InferenceService.embedOnce`** — depth ≥ 5 · exported

```text
🚀 InferenceService.embedOnce(…): Promise<InferenceResult<EmbeddingResult>> [projects/common/inference/src/modules/inference/inference.service.ts:296]
   ↳ Embeds texts in one request, never retrying, for a caller with a deadline.
  └─> EmbeddingsService.request(…): Promise<InferenceResult<EmbeddingResult>> [projects/common/inference/src/modules/embeddings/embeddings.service.ts:99]
     ↳ Waits for the limiter, makes one request, and returns vectors in order.
    └─> RateLimiterService.acquire(signal?: AbortSignal): Promise<void> [projects/common/inference/src/modules/rate-limiter/rate-limiter.service.ts:93]
       ↳ Resolves when a request may go out, in order; an aborted caller spends nothing.
      └─> RateLimiterService.take(previous: Promise<void>, signal: AbortSignal | undefined): Promise<void> [projects/common/inference/src/modules/rate-limiter/rate-limiter.service.ts:57]
         ↳ Waits for the caller before and for a free token, then spends it and records the request.
        └─> RateLimiterService.refill(): void [projects/common/inference/src/modules/rate-limiter/rate-limiter.service.ts:44]
           ↳ Tops the bucket up for the time since the last refill.
```

**13. `InferenceService.generate`** — depth ≥ 5 · exported

```text
🚀 InferenceService.generate(…): Promise<InferenceResult<string>> [projects/common/inference/src/modules/inference/inference.service.ts:305]
   ↳ Generates text at the tier's temperature.
  └─> InferenceService.withRetries(…)(): Promise<{ output: string; usage: TokenUsage; }> [projects/common/inference/src/modules/inference/inference.service.ts:311]
    └─> RateLimiterService.acquire(signal?: AbortSignal): Promise<void> [projects/common/inference/src/modules/rate-limiter/rate-limiter.service.ts:93]
       ↳ Resolves when a request may go out, in order; an aborted caller spends nothing.
      └─> RateLimiterService.take(previous: Promise<void>, signal: AbortSignal | undefined): Promise<void> [projects/common/inference/src/modules/rate-limiter/rate-limiter.service.ts:57]
         ↳ Waits for the caller before and for a free token, then spends it and records the request.
        └─> RateLimiterService.refill(): void [projects/common/inference/src/modules/rate-limiter/rate-limiter.service.ts:44]
           ↳ Tops the bucket up for the time since the last refill.
```

**14. `InferenceService.generateStructured`** — depth ≥ 5 · exported

```text
🚀 InferenceService.generateStructured(…): Promise<InferenceResult<Output>> [projects/common/inference/src/modules/inference/inference.service.ts:331]
   ↳ Generates output that must satisfy the Zod schema; a miss is retried.
  └─> InferenceService.withRetries(…)(): Promise<{ output: Output; usage: TokenUsage; }> [projects/common/inference/src/modules/inference/inference.service.ts:346]
    └─> RateLimiterService.acquire(signal?: AbortSignal): Promise<void> [projects/common/inference/src/modules/rate-limiter/rate-limiter.service.ts:93]
       ↳ Resolves when a request may go out, in order; an aborted caller spends nothing.
      └─> RateLimiterService.take(previous: Promise<void>, signal: AbortSignal | undefined): Promise<void> [projects/common/inference/src/modules/rate-limiter/rate-limiter.service.ts:57]
         ↳ Waits for the caller before and for a free token, then spends it and records the request.
        └─> RateLimiterService.refill(): void [projects/common/inference/src/modules/rate-limiter/rate-limiter.service.ts:44]
           ↳ Tops the bucket up for the time since the last refill.
```

**15. `InferenceService.shouldRetry`** — depth 5 · orphan-root

```text
🚀 InferenceService.shouldRetry(error: unknown): boolean [projects/common/inference/src/modules/inference/inference.service.ts:67]
  └─> InferenceFailuresService.isTransientCause(failure: FailureShape, error: object): boolean (cycle) [projects/common/inference/src/modules/inference/modules/inference-failures/inference-failures.service.ts:48]
     ↳ Looks through the wrapped cause, or at the message when there is none.
    └─> InferenceFailuresService.isTransientFailure(error: unknown): boolean (cycle) [projects/common/inference/src/modules/inference/modules/inference-failures/inference-failures.service.ts:93]
       ↳ Whether a retry can help: rate limits, server, network, timeout and schema failures.
      └─> InferenceFailuresService.statusOf(failure: FailureShape): number | undefined [projects/common/inference/src/modules/inference/modules/inference-failures/inference-failures.service.ts:64]
         ↳ The HTTP status an error carries, wherever its client put it.
        └─> InferenceFailuresService.find(…)(candidate: unknown): candidate is number [projects/common/inference/src/modules/inference/modules/inference-failures/inference-failures.service.ts:66]
```

**16. `InferenceService.shouldRetry`** — depth 5 · orphan-root

```text
🚀 InferenceService.shouldRetry(error: unknown): boolean [projects/common/inference/src/modules/inference/inference.service.ts:75]
  └─> InferenceFailuresService.isTransientCause(failure: FailureShape, error: object): boolean (cycle) [projects/common/inference/src/modules/inference/modules/inference-failures/inference-failures.service.ts:48]
     ↳ Looks through the wrapped cause, or at the message when there is none.
    └─> InferenceFailuresService.isTransientFailure(error: unknown): boolean (cycle) [projects/common/inference/src/modules/inference/modules/inference-failures/inference-failures.service.ts:93]
       ↳ Whether a retry can help: rate limits, server, network, timeout and schema failures.
      └─> InferenceFailuresService.statusOf(failure: FailureShape): number | undefined [projects/common/inference/src/modules/inference/modules/inference-failures/inference-failures.service.ts:64]
         ↳ The HTTP status an error carries, wherever its client put it.
        └─> InferenceFailuresService.find(…)(candidate: unknown): candidate is number [projects/common/inference/src/modules/inference/modules/inference-failures/inference-failures.service.ts:66]
```

**17. `InferenceService.shouldRetry`** — depth 5 · orphan-root

```text
🚀 InferenceService.shouldRetry(error: unknown): boolean [projects/common/inference/src/modules/inference/inference.service.ts:117]
  └─> InferenceFailuresService.isTransientCause(failure: FailureShape, error: object): boolean (cycle) [projects/common/inference/src/modules/inference/modules/inference-failures/inference-failures.service.ts:48]
     ↳ Looks through the wrapped cause, or at the message when there is none.
    └─> InferenceFailuresService.isTransientFailure(error: unknown): boolean (cycle) [projects/common/inference/src/modules/inference/modules/inference-failures/inference-failures.service.ts:93]
       ↳ Whether a retry can help: rate limits, server, network, timeout and schema failures.
      └─> InferenceFailuresService.statusOf(failure: FailureShape): number | undefined [projects/common/inference/src/modules/inference/modules/inference-failures/inference-failures.service.ts:64]
         ↳ The HTTP status an error carries, wherever its client put it.
        └─> InferenceFailuresService.find(…)(candidate: unknown): candidate is number [projects/common/inference/src/modules/inference/modules/inference-failures/inference-failures.service.ts:66]
```

**18. `CheckpointerService.query`** — depth ≥ 4 · exported

```text
🚀 CheckpointerService.query<Row>(text: string, parameters: unknown[]): Promise<Row[]> [projects/common/inference/src/modules/checkpointer/checkpointer.service.ts:186]
   ↳ Runs SQL against the project's database, opening the connection on first use.
  └─> postgresDataSourceOptions(…): PostgresDataSourceOptions [projects/common/persistence/src/modules/postgresql/modules/postgresql-connection/postgresql-connection.utilities.ts:121]
     ↳ The TypeORM options for `connection`, shared by runtime and command-line data sources.
    └─> postgresSearchPathOption(schema: string): string [projects/common/persistence/src/modules/postgresql/modules/postgresql-connection/postgresql-connection.utilities.ts:213]
       ↳ The startup parameter setting the session's `search_path` to `schema` alone. `public` is left off, so unqualified DDL…
      └─> assertUnquotedSchema(schema: string): void [projects/common/persistence/src/modules/postgresql/modules/postgresql-connection/postgresql-connection.utilities.ts:304]
         ↳ Refuses a schema name that could not be written unquoted in a search path.
```

**19. `GraphRunsService.nextBatch`** — depth ≥ 4 · orphan-root

```text
🚀 GraphRunsService.nextBatch(…): Promise<"done" | { cursor: string; processed: number; }> [projects/common/inference/src/modules/graph-runs/graph-runs.service.ts:284]
  └─> LineBatchesService.read(file: string, byteOffset: number, maximumLines: number): Promise<LineBatch> [projects/common/inference/src/modules/graph-runs/modules/line-batches/line-batches.service.ts:43]
     ↳ Up to `maximumLines` lines from `byteOffset`, with the offset after the last; blank lines count, the empty tail does…
    └─> LineBatchesService.readLines(…): AsyncGenerator<LineRead, any, any> [projects/common/inference/src/modules/graph-runs/modules/line-batches/line-batches.service.ts:63]
       ↳ Up to `maximumLines` lines from `byteOffset`, each with its end offset in bytes, so multi-byte characters never shift…
      └─> LineBatchesService.splitCompleteLines(bytes: Buffer): { lines: Buffer[]; rest: Buffer; } [projects/common/inference/src/modules/graph-runs/modules/line-batches/line-batches.service.ts:23]
         ↳ The bytes of each newline-ended line in `bytes`, and the bytes after the last newline.
```

**20. `CheckpointerService.connection`** — depth ≥ 3 · exported

```text
🚀 CheckpointerService.connection(): PostgresConnection [projects/common/inference/src/modules/checkpointer/checkpointer.service.ts:162]
   ↳ Where the project's database is, read from its `<PROJECT>_POSTGRES_*` variables.
  └─> postgresConnection({ environment, project, }: PostgresConnectionSource): PostgresConnection [projects/common/persistence/src/modules/postgresql/modules/postgresql-connection/postgresql-connection.utilities.ts:103]
     ↳ The connection a project's prefixed variables describe, defaulted the way `postgresEnvironmentSchema` defaults them.
    └─> postgresEnvironmentKey(project: string, field: PostgresConnectionField): string [projects/common/persistence/src/modules/postgresql/modules/postgresql-connection/postgresql-connection.utilities.ts:166]
       ↳ The variable a project reads `field` from, such as `LEXICO_POSTGRES_DATABASE`.
```

**21. `ThreadService.statusOf`** — depth 3 · exported

```text
🚀 ThreadService.statusOf(tuple: CheckpointTuple): ThreadStatus [projects/common/inference/src/modules/thread/thread.service.ts:229]
   ↳ `failed` when a task's error was recorded, `completed` when nothing is left to run, otherwise `incomplete`: a process…
  └─> ThreadService.errorMessageOf(tuple: CheckpointTuple): string | undefined [projects/common/inference/src/modules/thread/thread.service.ts:97]
     ↳ The failed task's message, if the checkpoint has a recorded error.
    └─> ThreadService.find(…)([, channel]: [string, string, unknown]): boolean [projects/common/inference/src/modules/thread/thread.service.ts:99]
```

**22. `ThreadService.errorMessageOf`** — depth 2 · exported

```text
🚀 ThreadService.errorMessageOf(tuple: CheckpointTuple): string | undefined [projects/common/inference/src/modules/thread/thread.service.ts:97]
   ↳ The failed task's message, if the checkpoint has a recorded error.
  └─> ThreadService.find(…)([, channel]: [string, string, unknown]): boolean [projects/common/inference/src/modules/thread/thread.service.ts:99]
```

**23. `ThreadService.fenced`** — depth 2 · exported

```text
🚀 ThreadService.fenced(value: unknown): string [projects/common/inference/src/modules/thread/thread.service.ts:108]
   ↳ A value as a fenced block, the fence longer than any run of backticks inside; text as it is, anything else as JSON.
  └─> ThreadService.map(…)(run: string): number [projects/common/inference/src/modules/thread/thread.service.ts:115]
```

**24. `ThreadService.hasNextTask`** — depth 2 · exported

```text
🚀 ThreadService.hasNextTask(tuple: CheckpointTuple): boolean [projects/common/inference/src/modules/thread/thread.service.ts:144]
   ↳ True when a node is still waiting to run at this checkpoint.
  └─> ThreadService.some(…)(channel: string): boolean [projects/common/inference/src/modules/thread/thread.service.ts:145]
```

**25. `ThreadService.messagesAddedAt`** — depth 2 · exported

```text
🚀 ThreadService.messagesAddedAt(tuple: CheckpointTuple, channel: string | undefined, seen: number): unknown[] [projects/common/inference/src/modules/thread/thread.service.ts:189]
   ↳ The messages the checkpoint added to the channel beyond the `seen` before it; none without a channel.
  └─> ThreadService.messagesFrom(value: unknown): unknown[] [projects/common/inference/src/modules/thread/thread.service.ts:200]
     ↳ A channel's value as a list, empty when it is not one.
```

**26. `ThreadService.nodesWaitingAt`** — depth 2 · exported

```text
🚀 ThreadService.nodesWaitingAt(tuple: CheckpointTuple | undefined): string[] [projects/common/inference/src/modules/thread/thread.service.ts:207]
   ↳ The nodes the checkpoint was waiting to run, which are the nodes of the step after it.
  └─> ThreadService.flatMap(…)(this: undefined, channel: string): string | string[] [projects/common/inference/src/modules/thread/thread.service.ts:209]
```

**27. `ThreadService.stateValuesOf`** — depth 2 · exported

```text
🚀 ThreadService.stateValuesOf(tuple: CheckpointTuple): Record<string, unknown> [projects/common/inference/src/modules/thread/thread.service.ts:217]
   ↳ The state without LangGraph's own channels.
  └─> ThreadService.filter(…)([channel]: [string, unknown]): boolean [projects/common/inference/src/modules/thread/thread.service.ts:220]
```

**28. `CheckpointerService.anonymous`** — depth 2 · orphan-root

```text
🚀 CheckpointerService.anonymous(…): Promise<RunnableConfig<Record<string, any>>> [projects/common/inference/src/modules/checkpointer/checkpointer.service.ts:138]
  └─> CheckpointerService.filter(…)([key]: [string, unknown]): boolean [projects/common/inference/src/modules/checkpointer/checkpointer.service.ts:147]
```

**29. `refine(…)`** — depth 2 · orphan-root

```text
🚀 refine(…)(vector: number[]): boolean [projects/common/inference/src/modules/inference/inference.constants.ts:46]
  └─> some(…)(value: number): boolean [projects/common/inference/src/modules/inference/inference.constants.ts:46]
```

</details>

### Breadth

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `ThreadService.summarize` | 5 | `CheckpointerService.saver`, `ThreadNotFoundError.constructor`, `ThreadService.errorMessageOf`, `ThreadService.statusOf`, `ThreadService.stateValuesOf` | `projects/common/inference/src/modules/thread/thread.service.ts:71` |
| `EmbeddingsService.request` | 5 | `RateLimiterService.acquire`, `EmbeddingsService.failureReason`, `EmbeddingsService.catch(…)`, `InferenceHttpError.constructor`, `EmbeddingsService.parseEmbeddings` | `projects/common/inference/src/modules/embeddings/embeddings.service.ts:99` |
| `InferenceService.withRetries(…)` | 5 | `RateLimiterService.acquire`, `InferenceService.model`, `InferenceService.signalFor`, `InferenceService.usageOf`, `InferenceMissError.constructor` | `projects/common/inference/src/modules/inference/inference.service.ts:311` |

<details>
<summary>60 more callables</summary>

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `CheckpointerService.open` | 4 | `CheckpointerService.connection`, `CheckpointerService.withConfigMetadata`, `CheckpointerService.guardPoolErrors`, `CheckpointerService.connectionString` | `projects/common/inference/src/modules/checkpointer/checkpointer.service.ts:103` |
| `CheckpointerService.connection` | 4 | `CheckpointerService.checkpointerOptions`, `postgresConnection`, `CheckpointerService.map(…)`, `postgresEnvironmentKeys` | `projects/common/inference/src/modules/checkpointer/checkpointer.service.ts:162` |
| `GraphRunsService.recordOnce` | 4 | `CheckpointerService.startThread`, `GraphRunsService.stableHash`, `GraphRunsService.batchLoop`, `GraphRunsService.batchRecursionLimit` | `projects/common/inference/src/modules/graph-runs/graph-runs.service.ts:167` |
| `GraphRunsService.resumeOrStart` | 4 | `GraphRunsService.stableHash`, `ThreadService.listThreads`, `GraphRunsService.find(…)`, `CheckpointerService.startThread` | `projects/common/inference/src/modules/graph-runs/graph-runs.service.ts:195` |
| `RateLimiterService.take` | 4 | `RateLimiterService.refill`, `RateLimiterService.filter(…)`, `DailyQuotaExhaustedError.constructor`, `RateLimiterService.anonymous` | `projects/common/inference/src/modules/rate-limiter/rate-limiter.service.ts:57` |
| `InferenceFailuresService.isTransientFailure` | 4 | `InferenceFailuresService.statusOf`, `InferenceFailuresService.isTransientStatus`, `InferenceFailuresService.isNetworkFailure`, `InferenceFailuresService.isTransientCause` | `projects/common/inference/src/modules/inference/modules/inference-failures/inference-failures.service.ts:93` |
| `InferenceService.withRetries` | 4 | `InferenceService.addUsage`, `InferenceFailuresService.asError`, `InferenceService.delayBefore`, `InferenceService.pause` | `projects/common/inference/src/modules/inference/inference.service.ts:210` |
| `InferenceService.embed` | 4 | `InferenceService.chunk`, `InferenceService.embedBatch`, `InferenceService.addUsage`, `InferenceFailuresService.isServerFailure` | `projects/common/inference/src/modules/inference/inference.service.ts:263` |
| `InferenceService.withRetries(…)` | 4 | `RateLimiterService.acquire`, `InferenceService.signalFor`, `InferenceMissError.constructor`, `InferenceService.usageOf` | `projects/common/inference/src/modules/inference/inference.service.ts:346` |
| `ThreadService.selectThreads` | 3 | `CheckpointerService.saver`, `CheckpointerService.connection`, `CheckpointerService.query` | `projects/common/inference/src/modules/thread/thread.service.ts:44` |
| `ThreadService.getThread` | 3 | `ThreadService.selectThreads`, `ThreadNotFoundError.constructor`, `ThreadService.summarize` | `projects/common/inference/src/modules/thread/thread.service.ts:123` |
| `ThreadService.listSteps` | 3 | `CheckpointerService.saver`, `ThreadService.messagesAddedAt`, `ThreadService.nodesWaitingAt` | `projects/common/inference/src/modules/thread/thread.service.ts:151` |
| `GraphRunsService.batchLoop` | 3 | `GraphRunsService.addConditionalEdges(…)`, `GraphRunsService.addNode(…)`, `CheckpointerService.saver` | `projects/common/inference/src/modules/graph-runs/graph-runs.service.ts:122` |
| `GraphRunsService.run` | 3 | `GraphRunsService.resumeOrStart`, `GraphRunsService.batchRecursionLimit`, `GraphRunsService.readState` | `projects/common/inference/src/modules/graph-runs/graph-runs.service.ts:220` |
| `RateLimiterService.acquire` | 3 | `RateLimiterService.take`, `RateLimiterService.catch(…)`, `RateLimiterService.abandonment` | `projects/common/inference/src/modules/rate-limiter/rate-limiter.service.ts:93` |
| `EmbeddingsService.parseEmbeddings` | 3 | `InferenceMissError.constructor`, `EmbeddingsService.map(…)`, `EmbeddingsService.toSorted(…)` | `projects/common/inference/src/modules/embeddings/embeddings.service.ts:65` |
| `InferenceService.generateStructured` | 3 | `InferenceService.model`, `InferenceService.withRetries(…)`, `InferenceService.withRetries` | `projects/common/inference/src/modules/inference/inference.service.ts:331` |
| `CheckpointerService.guardPoolErrors` | 2 | `CheckpointerService.poolEmitterOf`, `CheckpointerService.on(…)` | `projects/common/inference/src/modules/checkpointer/checkpointer.service.ts:80` |
| `CheckpointerService.query` | 2 | `postgresDataSourceOptions`, `CheckpointerService.connection` | `projects/common/inference/src/modules/checkpointer/checkpointer.service.ts:186` |
| `ThreadService.getWholeThread` | 2 | `ThreadService.getThread`, `ThreadService.listSteps` | `projects/common/inference/src/modules/thread/thread.service.ts:134` |
| `ThreadService.listThreads` | 2 | `ThreadService.selectThreads`, `ThreadService.map(…)` | `projects/common/inference/src/modules/thread/thread.service.ts:182` |
| `ThreadService.statusOf` | 2 | `ThreadService.errorMessageOf`, `ThreadService.hasNextTask` | `projects/common/inference/src/modules/thread/thread.service.ts:229` |
| `GraphRunsService.withSortedKeys` | 2 | `GraphRunsService.isRecord`, `GraphRunsService.toSorted(…)` | `projects/common/inference/src/modules/graph-runs/graph-runs.service.ts:109` |
| `GraphRunsService.runFile` | 2 | `GraphRunsService.batchLoop`, `GraphRunsService.run` | `projects/common/inference/src/modules/graph-runs/graph-runs.service.ts:273` |
| `InferenceFailuresService.isServerFailure` | 2 | `InferenceFailuresService.statusOf`, `InferenceFailuresService.isServerStatus` | `projects/common/inference/src/modules/inference/modules/inference-failures/inference-failures.service.ts:78` |
| `InferenceService.embedBatch` | 2 | `InferenceService.withRetries(…)`, `InferenceService.withRetries` | `projects/common/inference/src/modules/inference/inference.service.ts:107` |
| `InferenceService.shouldRetry` | 2 | `InferenceFailuresService.isTransientFailure`, `InferenceFailuresService.isServerFailure` | `projects/common/inference/src/modules/inference/inference.service.ts:117` |
| `InferenceService.generate` | 2 | `InferenceService.withRetries(…)`, `InferenceService.withRetries` | `projects/common/inference/src/modules/inference/inference.service.ts:305` |
| `CheckpointerService.poolEmitterOf` | 1 | `CheckpointerService.isPoolEmitter` | `projects/common/inference/src/modules/checkpointer/checkpointer.service.ts:126` |
| `CheckpointerService.anonymous` | 1 | `CheckpointerService.filter(…)` | `projects/common/inference/src/modules/checkpointer/checkpointer.service.ts:138` |
| `CheckpointerService.saver` | 1 | `CheckpointerService.open` | `projects/common/inference/src/modules/checkpointer/checkpointer.service.ts:202` |
| `ThreadService.errorMessageOf` | 1 | `ThreadService.find(…)` | `projects/common/inference/src/modules/thread/thread.service.ts:97` |
| `ThreadService.fenced` | 1 | `ThreadService.map(…)` | `projects/common/inference/src/modules/thread/thread.service.ts:108` |
| `ThreadService.hasNextTask` | 1 | `ThreadService.some(…)` | `projects/common/inference/src/modules/thread/thread.service.ts:144` |
| `ThreadService.map(…)` | 1 | `ThreadService.summarize` | `projects/common/inference/src/modules/thread/thread.service.ts:185` |
| `ThreadService.messagesAddedAt` | 1 | `ThreadService.messagesFrom` | `projects/common/inference/src/modules/thread/thread.service.ts:189` |
| `ThreadService.nodesWaitingAt` | 1 | `ThreadService.flatMap(…)` | `projects/common/inference/src/modules/thread/thread.service.ts:207` |
| `ThreadService.stateValuesOf` | 1 | `ThreadService.filter(…)` | `projects/common/inference/src/modules/thread/thread.service.ts:217` |
| `LineBatchesService.read` | 1 | `LineBatchesService.readLines` | `projects/common/inference/src/modules/graph-runs/modules/line-batches/line-batches.service.ts:43` |
| `LineBatchesService.readLines` | 1 | `LineBatchesService.splitCompleteLines` | `projects/common/inference/src/modules/graph-runs/modules/line-batches/line-batches.service.ts:63` |
| `GraphRunsService.isBatchSnapshot` | 1 | `GraphRunsService.isRecord` | `projects/common/inference/src/modules/graph-runs/graph-runs.service.ts:64` |
| `GraphRunsService.readState` | 1 | `GraphRunsService.isBatchSnapshot` | `projects/common/inference/src/modules/graph-runs/graph-runs.service.ts:84` |
| `GraphRunsService.stableHash` | 1 | `GraphRunsService.stringify(…)` | `projects/common/inference/src/modules/graph-runs/graph-runs.service.ts:98` |
| `GraphRunsService.stringify(…)` | 1 | `GraphRunsService.withSortedKeys` | `projects/common/inference/src/modules/graph-runs/graph-runs.service.ts:101` |
| `GraphRunsService.addNode(…)` | 1 | `BudgetSpentError.constructor` | `projects/common/inference/src/modules/graph-runs/graph-runs.service.ts:133` |
| `GraphRunsService.nextBatch` | 1 | `LineBatchesService.read` | `projects/common/inference/src/modules/graph-runs/graph-runs.service.ts:284` |
| `refine(…)` | 1 | `some(…)` | `projects/common/inference/src/modules/inference/inference.constants.ts:46` |
| `RateLimiterService.abandonment` | 1 | `RateLimiterService.anonymous` | `projects/common/inference/src/modules/rate-limiter/rate-limiter.service.ts:36` |
| `EmbeddingsService.failureReason` | 1 | `EmbeddingsService.errorMessageIn` | `projects/common/inference/src/modules/embeddings/embeddings.service.ts:54` |
| `InferenceFailuresService.isTransientCause` | 1 | `InferenceFailuresService.isTransientFailure` | `projects/common/inference/src/modules/inference/modules/inference-failures/inference-failures.service.ts:48` |
| `InferenceFailuresService.isTransientStatus` | 1 | `InferenceFailuresService.isServerStatus` | `projects/common/inference/src/modules/inference/modules/inference-failures/inference-failures.service.ts:59` |
| `InferenceFailuresService.statusOf` | 1 | `InferenceFailuresService.find(…)` | `projects/common/inference/src/modules/inference/modules/inference-failures/inference-failures.service.ts:64` |
| `InferenceService.shouldRetry` | 1 | `InferenceFailuresService.isTransientFailure` | `projects/common/inference/src/modules/inference/inference.service.ts:67` |
| `InferenceService.shouldRetry` | 1 | `InferenceFailuresService.isTransientFailure` | `projects/common/inference/src/modules/inference/inference.service.ts:75` |
| `InferenceService.chunk` | 1 | `InferenceService.from(…)` | `projects/common/inference/src/modules/inference/inference.service.ts:86` |
| `InferenceService.withRetries(…)` | 1 | `EmbeddingsService.request` | `projects/common/inference/src/modules/inference/inference.service.ts:113` |
| `InferenceService.model` | 1 | `InferenceService.reasoningSetting` | `projects/common/inference/src/modules/inference/inference.service.ts:128` |
| `InferenceService.pause` | 1 | `InferenceService.anonymous` | `projects/common/inference/src/modules/inference/inference.service.ts:157` |
| `InferenceService.anonymous` | 1 | `InferenceService.addEventListener(…)` | `projects/common/inference/src/modules/inference/inference.service.ts:161` |
| `InferenceService.embedOnce` | 1 | `EmbeddingsService.request` | `projects/common/inference/src/modules/inference/inference.service.ts:296` |

</details>
<!-- callidescope:end -->
