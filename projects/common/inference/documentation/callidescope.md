<!-- callidescope:start -->

## 🔬 Callidescope

Call stacks traced through `projects/common/inference`, deepest first. Each frame shows what it takes, what it returns, and what its documentation says.

| Measure | Value |
| --- | --- |
| Callables | 60 |
| Files | 23 |
| Calls traced | 68 |
| Call stacks | 2 |
| Deepest stack | 9 |
| Stacks through recursion | 0 |
| Unfollowable calls | 6 |

### Limits

What this project is judged against, as declared in its own `callidescope.config.ts`.

| Limit | Value |
| --- | --- |
| `maximumCallableDepth` | 17 |
| `maximumCallableBreadth` | none |

### Call stacks (depth)

**1. `ThreadService.renderThread`** — depth ≥ 9 · orphan-root

```text
🚀 ThreadService.renderThread(threadId: string, { format, ...options }: RenderThreadOptions): Promise<string> [projects/common/inference/src/modules/thread/thread.service.ts:191]
   ↳ The whole thread written as JSON or formatted markdown.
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

**2. `anonymous`** — depth 2 · orphan-root

```text
🚀 anonymous(…): Promise<RunnableConfig<Record<string, any>>> [projects/common/inference/src/modules/checkpointer/checkpointer.utilities.ts:19]
  └─> filter(…)([key]: [string, unknown]): boolean [projects/common/inference/src/modules/checkpointer/checkpointer.utilities.ts:28]
```

### Breadth

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `ThreadService.summarize` | 5 | `CheckpointerService.saver`, `ThreadNotFoundError.constructor`, `errorMessageOf`, `statusOf`, `stateValuesOf` | `projects/common/inference/src/modules/thread/thread.service.ts:81` |
| `CheckpointerService.connection` | 4 | `CheckpointerService.checkpointerOptions`, `postgresConnection`, `CheckpointerService.map(…)`, `postgresEnvironmentKeys` | `projects/common/inference/src/modules/checkpointer/checkpointer.service.ts:93` |
| `isTransientFailure` | 4 | `statusOf`, `isTransientStatus`, `isNetworkFailure`, `isTransientCause` | `projects/common/inference/src/modules/inference/inference.utilities.ts:28` |

<details>
<summary>30 more callables</summary>

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `CheckpointerService.open` | 3 | `CheckpointerService.connection`, `withConfigMetadata`, `connectionString` | `projects/common/inference/src/modules/checkpointer/checkpointer.service.ts:70` |
| `InferenceService.withRetries` | 3 | `addUsage`, `isTransientFailure`, `InferenceService.anonymous` | `projects/common/inference/src/modules/inference/inference.service.ts:98` |
| `InferenceService.withRetries(…)` | 3 | `InferenceService.model`, `InferenceService.usageOf`, `InferenceMissError.constructor` | `projects/common/inference/src/modules/inference/inference.service.ts:143` |
| `InferenceService.generateStructured` | 3 | `InferenceService.model`, `InferenceService.withRetries(…)`, `InferenceService.withRetries` | `projects/common/inference/src/modules/inference/inference.service.ts:158` |
| `ThreadService.selectThreads` | 3 | `CheckpointerService.saver`, `CheckpointerService.connection`, `CheckpointerService.query` | `projects/common/inference/src/modules/thread/thread.service.ts:45` |
| `ThreadService.toMarkdown` | 3 | `ThreadService.map(…)`, `ThreadService.map(…)`, `fenced` | `projects/common/inference/src/modules/thread/thread.service.ts:105` |
| `ThreadService.getThread` | 3 | `ThreadService.selectThreads`, `ThreadNotFoundError.constructor`, `ThreadService.summarize` | `projects/common/inference/src/modules/thread/thread.service.ts:132` |
| `ThreadService.listSteps` | 3 | `CheckpointerService.saver`, `messagesAddedAt`, `nodesWaitingAt` | `projects/common/inference/src/modules/thread/thread.service.ts:153` |
| `CheckpointerService.query` | 2 | `postgresDataSourceOptions`, `CheckpointerService.connection` | `projects/common/inference/src/modules/checkpointer/checkpointer.service.ts:117` |
| `InferenceService.generate` | 2 | `InferenceService.withRetries(…)`, `InferenceService.withRetries` | `projects/common/inference/src/modules/inference/inference.service.ts:139` |
| `InferenceService.withRetries(…)` | 2 | `InferenceMissError.constructor`, `InferenceService.usageOf` | `projects/common/inference/src/modules/inference/inference.service.ts:172` |
| `statusOf` | 2 | `errorMessageOf`, `hasNextTask` | `projects/common/inference/src/modules/thread/thread.utilities.ts:88` |
| `ThreadService.getWholeThread` | 2 | `ThreadService.getThread`, `ThreadService.listSteps` | `projects/common/inference/src/modules/thread/thread.service.ts:143` |
| `ThreadService.listThreads` | 2 | `ThreadService.selectThreads`, `ThreadService.map(…)` | `projects/common/inference/src/modules/thread/thread.service.ts:184` |
| `ThreadService.renderThread` | 2 | `ThreadService.getWholeThread`, `ThreadService.toMarkdown` | `projects/common/inference/src/modules/thread/thread.service.ts:191` |
| `anonymous` | 1 | `filter(…)` | `projects/common/inference/src/modules/checkpointer/checkpointer.utilities.ts:19` |
| `CheckpointerService.saver` | 1 | `CheckpointerService.open` | `projects/common/inference/src/modules/checkpointer/checkpointer.service.ts:133` |
| `isTransientCause` | 1 | `isTransientFailure` | `projects/common/inference/src/modules/inference/inference.utilities.ts:60` |
| `statusOf` | 1 | `find(…)` | `projects/common/inference/src/modules/inference/inference.utilities.ts:77` |
| `errorMessageOf` | 1 | `find(…)` | `projects/common/inference/src/modules/thread/thread.utilities.ts:16` |
| `fenced` | 1 | `map(…)` | `projects/common/inference/src/modules/thread/thread.utilities.ts:26` |
| `hasNextTask` | 1 | `some(…)` | `projects/common/inference/src/modules/thread/thread.utilities.ts:41` |
| `messagesAddedAt` | 1 | `messagesFrom` | `projects/common/inference/src/modules/thread/thread.utilities.ts:48` |
| `nodesWaitingAt` | 1 | `flatMap(…)` | `projects/common/inference/src/modules/thread/thread.utilities.ts:66` |
| `stateValuesOf` | 1 | `filter(…)` | `projects/common/inference/src/modules/thread/thread.utilities.ts:76` |
| `ThreadService.stepToMarkdown` | 1 | `ThreadService.map(…)` | `projects/common/inference/src/modules/thread/thread.service.ts:72` |
| `ThreadService.map(…)` | 1 | `fenced` | `projects/common/inference/src/modules/thread/thread.service.ts:75` |
| `ThreadService.map(…)` | 1 | `fenced` | `projects/common/inference/src/modules/thread/thread.service.ts:116` |
| `ThreadService.map(…)` | 1 | `ThreadService.stepToMarkdown` | `projects/common/inference/src/modules/thread/thread.service.ts:118` |
| `ThreadService.map(…)` | 1 | `ThreadService.summarize` | `projects/common/inference/src/modules/thread/thread.service.ts:187` |

</details>
<!-- callidescope:end -->
