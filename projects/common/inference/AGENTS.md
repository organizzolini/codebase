# inference

The shared OpenRouter chat model for any NestJS project here, built on
`@langchain/openrouter`, and the Postgres checkpointer LangGraph graphs save
their runs with. It is a library: no command, no server. A consumer
imports `InferenceModule` and validates its environment with
`inferenceEnvironmentSchema` (`OPENROUTER_API_KEY`, `OPENROUTER_MODEL`, the
model id, an optional `OPENROUTER_EMBEDDING_MODEL`, and an optional
`OPENROUTER_REASONING_TOKENS` reasoning cap) in its root `ConfigModule`. An application that runs graphs also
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
  unparsable or empty structured response, and blank generated text. Any other failure
  (a rejected key, exhausted credit, a bad request) is thrown at once. The
  model is built with `maxRetries: 0` because LangChain's own caller retries
  429 and 5xx six times by default, which would nest inside this loop. Each
  attempt carries `AbortSignal.timeout(INFERENCE_TIMEOUT_MILLISECONDS)` (two
  minutes, in `inference.constants.ts`), so a stalled request throws a
  `TimeoutError`, which the loop retries.
- `embeddings`: `EmbeddingsService.request(model, texts, { dimensions? })` makes
  one `POST /api/v1/embeddings` (`encoding_format` `float`, plain text, no
  prefix) after `RateLimiterService.acquire()`, with the key and a two-minute
  timeout. It returns the vectors in input order, the model OpenRouter says
  produced them, and token usage. A non-success status throws
  `InferenceHttpError` naming the status and OpenRouter's `error.message`, or
  else the body's text, cut to 500 characters with any key redacted; a
  malformed or short body throws an `InferenceMissError`.
  It never retries. `InferenceService.embed(model, texts, options)` does:
  batches of 500 texts, each through `withRetries` with an embedding policy of
  ten attempts, a 60-second backoff ceiling and jitter, so backing off outlasts a
  spent minute. A 5xx on a batch of two or more halves it instead of repeating
  it; a lone text retries. The method returns the full vector; narrowing to an
  index slice belongs to the caller. The model id passes through unchanged, so a
  `@preset/<slug>` id is sent as is; that form has not been confirmed by a live
  call. Tests stub `fetch`. `embed` is all-or-nothing: a later batch's failure
  discards earlier batches' vectors, so callers pass slices of at most 500 texts
  per call and checkpoint after each. `DailyQuotaExhaustedError` means stop,
  checkpoint, resume after the window. The daily count is in memory per process
  (a restart resets it) and the key's 1,000 a day is shared with generation
  calls the limiter never sees.
- `rate-limiter`: `RateLimiterService.acquire()` is a token bucket at the
  free-model bounds, 20 requests a minute and 1,000 a day. It queues callers in
  order, makes them wait for a refilled token, and throws
  `DailyQuotaExhaustedError` once 1,000 requests went out in the last 24 hours.
  Every request passes through it: each `generate` and `generateStructured`
  attempt, and each embedding batch.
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
  metadata, so `CheckpointerService` wraps the saver, in a private step, to merge it in;
  without that a thread cannot be found again by what it is about.
- `thread`: `ThreadModule.forRoot({ project })` provides `ThreadService`, which reads
  threads back and knows nothing of any graph. It is a top-level module, not a
  submodule of the checkpointer, and keeps a `CheckpointerService` of its own
  for the same project (a static import of `CheckpointerModule` would build a
  second, option-less one, and `codependix-measure` needs the bare module to
  resolve), so an application imports it without `CheckpointerModule`.
  `listThreads({ metadata?, limit })` finds threads whose checkpoint metadata
  contains `metadata` (a JSON `@>` match), newest first, with
  `{ threadId, metadata, startedAt, stepCount, status, values, errorMessage? }`.
  `getThread(threadId)` returns the same for one thread; an unknown id throws
  `ThreadNotFoundError`. `listSteps(threadId, { messagesChannel? })` returns each
  step as `{ step, nodes, messages }`: the nodes that ran (read from the
  previous checkpoint's `__start__` and `branch:to:*` trigger channels, because
  LangGraph.js does not record them in the metadata) and, with
  `messagesChannel`, the messages they added to that state channel.
  `getWholeThread` is the summary plus its steps. `renderThread(threadId,
  { format, messagesChannel? })` writes the whole thread as `json` or as
  `markdown` (`THREAD_FORMATS`): a title, status bullets, the metadata, each
  state channel and each step, with values in fenced blocks whose fence outgrows
  any backticks inside (`ThreadService.fenced`). Status comes from the newest
  checkpoint: `failed` when a task's error is recorded (a pending write on the
  `__error__` channel), `incomplete` when a node is still waiting (a
  `__start__` or `branch:to:*` channel), otherwise `completed`. The listing is
  SQL over the checkpoint table because the saver can only list one thread's
  checkpoints; it goes through a TypeORM `DataSource` because `pg` ships no
  types here.
- `graph-runs`: `GraphRunsModule` provides `GraphRunsService`, a resumable
  batch-loop with `batchLoop`, `run`, `runFile` (resumes by byte offset) and
  `recordOnce`. Like `ThreadModule` it keeps a `CheckpointerService` and
  `ThreadService` of its own, so the bare module resolves for `codependix-measure`;
  it takes the project from the global `CheckpointerModule.forRoot`, which
  exports `CHECKPOINTER_OPTIONS` for that, so the application calls it once. A
  thread's metadata is `{ command, argumentsKey: stableHash(arguments) }` and its
  state `{ batch, finished }`; changing either orphans saved threads.

Tests mock `ChatOpenRouter`; nothing touches the network. The checkpointer,
thread and graph-run tests run on a real Postgres through testcontainers
(`testing/checkpointer-database.fixture.ts`).
