# inference

The shared OpenRouter chat model for any NestJS project here, built on
`@langchain/openrouter`, and the Postgres checkpointer LangGraph graphs save
their runs with. It is a library: no command, no server. A consumer
imports `InferenceModule` and validates its environment with
`inferenceEnvironmentSchema` (`OPENROUTER_API_KEY` and `OPENROUTER_MODEL`, the
model id) in its root `ConfigModule`. An application that runs graphs also
imports `CheckpointerModule.forRoot({ project })`.

## Modules

- `inference`: `InferenceService` calls one configured model at four
  temperature tiers (validator 0.06, analytical 0.12, generative 0.24,
  creative 0.48). `generate` returns text and `generateStructured` returns
  output parsed against a Zod schema, each with the call's token usage so the
  caller can persist it, totalled across every attempt because a retried
  attempt is still billed. Both retry up to six attempts with exponential
  backoff of one to ten seconds, as the Python `tenacity` loop did, but only
  transient failures: HTTP 429 and 5xx, network and timeout errors, an
  unparsable structured response, and blank generated text. Any other failure
  (a rejected key, exhausted credit, a bad request) is thrown at once. The
  model is built with `maxRetries: 0` because LangChain's own caller retries
  429 and 5xx six times by default, which would nest inside this loop. Each
  attempt carries `AbortSignal.timeout(INFERENCE_TIMEOUT_MILLISECONDS)` (two
  minutes, in `inference.constants.ts`), so a stalled request throws a
  `TimeoutError`, which the loop retries.
- `checkpointer`: `CheckpointerModule.forRoot({ project })` (global, like
  `PostgresqlModule.forRoot`) provides `CheckpointerService`. It connects with
  `<PROJECT>_POSTGRES_*` through `postgresConnection` from
  `@codebase/persistence`, in the schema the project's connection names.
  `saver()` resolves the one `PostgresSaver` and runs `setup()` once, lazily, so
  importing the module never connects; a failed setup closes the pool and the
  next call tries again. `startThread(metadata, threadId?)` returns
  `{ configuration, threadId }`: a UUID unless one is given and the config that
  makes a graph save under it. The shutdown hook ends the pool. LangGraph.js hands
  `config.metadata` to `put` but does not copy it into the checkpoint's
  metadata, so the saver is wrapped (`withConfigMetadata`) to merge it in;
  without that a thread cannot be found again by what it is about.
- `thread-history`: `ThreadHistoryService` reads threads back and knows nothing
  of any graph. `listThreads({ metadata?, limit })` finds threads whose
  checkpoint metadata contains `metadata` (a JSON `@>` match), newest first, with
  `{ threadId, metadata, startedAt, stepCount, status, values, errorMessage? }`.
  `readThread(threadId, { messagesChannel? })` returns the same, and with
  `messagesChannel` the messages each step added to that state channel; an
  unknown id throws `ThreadNotFoundError`. Status comes from the newest
  checkpoint: `failed` when a task's error is recorded (a pending write on the
  `__error__` channel), `incomplete` when a node is still waiting (a
  `__start__` or `branch:to:*` channel), otherwise `completed`. The listing is
  SQL over the checkpoint table because the saver can only list one thread's
  checkpoints; it goes through a TypeORM `DataSource` because `pg` ships no
  types here.

Tests mock `ChatOpenRouter`; nothing touches the network. The checkpointer and
history tests run on a real Postgres through testcontainers
(`testing/checkpointer-database.fixture.ts`).
