<!-- callidescope:start -->

## 🔬 Callidescope

Call stacks traced through `projects/common/inference`, deepest first. Each frame shows what it takes, what it returns, and what its documentation says.

| Measure | Value |
| --- | --- |
| Callables | 121 |
| Files | 35 |
| Calls traced | 138 |
| Call stacks | 6 |
| Deepest stack | 5 |
| Stacks through recursion | 3 |
| Unfollowable calls | 17 |

### Limits

What this project is judged against, as declared in its own `callidescope.config.ts`.

| Limit | Value |
| --- | --- |
| `maximumCallableDepth` | 17 |
| `maximumCallableBreadth` | 8 |

### Call stacks (depth)

**1. `InferenceService.shouldRetry`** — depth 5 · orphan-root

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

**2. `InferenceService.shouldRetry`** — depth 5 · orphan-root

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

**3. `InferenceService.shouldRetry`** — depth 5 · orphan-root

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

<details>
<summary>3 more call stacks</summary>

**4. `GraphRunsService.nextBatch`** — depth ≥ 4 · orphan-root

```text
🚀 GraphRunsService.nextBatch(…): Promise<"done" | { cursor: string; processed: number; }> [projects/common/inference/src/modules/graph-runs/graph-runs.service.ts:284]
  └─> LineBatchesService.read(file: string, byteOffset: number, maximumLines: number): Promise<LineBatch> [projects/common/inference/src/modules/graph-runs/modules/line-batches/line-batches.service.ts:43]
     ↳ Up to `maximumLines` lines from `byteOffset`, with the offset after the last; blank lines count, the empty tail does…
    └─> LineBatchesService.readLines(…): AsyncGenerator<LineRead, any, any> [projects/common/inference/src/modules/graph-runs/modules/line-batches/line-batches.service.ts:63]
       ↳ Up to `maximumLines` lines from `byteOffset`, each with its end offset in bytes, so multi-byte characters never shift…
      └─> LineBatchesService.splitCompleteLines(bytes: Buffer): { lines: Buffer[]; rest: Buffer; } [projects/common/inference/src/modules/graph-runs/modules/line-batches/line-batches.service.ts:23]
         ↳ The bytes of each newline-ended line in `bytes`, and the bytes after the last newline.
```

**5. `CheckpointerService.anonymous`** — depth 2 · orphan-root

```text
🚀 CheckpointerService.anonymous(…): Promise<RunnableConfig<Record<string, any>>> [projects/common/inference/src/modules/checkpointer/checkpointer.service.ts:138]
  └─> CheckpointerService.filter(…)([key]: [string, unknown]): boolean [projects/common/inference/src/modules/checkpointer/checkpointer.service.ts:147]
```

**6. `refine(…)`** — depth 2 · orphan-root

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
