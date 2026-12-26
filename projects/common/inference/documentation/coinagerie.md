<!-- coinagerie:start -->

## 🪙 Coinagerie

The words this project uses, regenerated with this project's `coinagerie-measure:write` Nx target.

- **abandon**: To give up a wait for a limiter slot, as a caller does when its signal aborts; an abandoned wait spends nothing of the quota.
- **abandonment**: The rejection `RateLimiterService.acquire` gives a caller as soon as its signal aborts.
- **analytical**:
- **checkpoint**: One saved state of a thread: LangGraph writes one to the `checkpoints` table after each step, with its metadata and channel values, and `ThreadService` reads a thread's newest one to tell how the thread ended.
- **checkpointer**: The `CheckpointerService` that owns the one `PostgresSaver` an application's graphs save checkpoints with; it opens the saver lazily on first use and ends its connection pool at shutdown.
- **creative**:
- **dimension**: The length of an embedding vector; `EmbedOptions.dimensions` asks OpenRouter to truncate to that many numbers, and leaving it out returns the model's full vector.
- **exhaust**: To spend the whole daily request allowance; `DailyQuotaExhaustedError` is thrown by `RateLimiterService.acquire` once 1,000 requests have gone out in the last 24 hours.
- **framework**: LangGraph's and LangSmith's own config keys (`langgraph_*`, `ls_*` and `thread_id`), which `FRAMEWORK_METADATA_PATTERN` keeps out of the metadata saved on a checkpoint.
- **generative**:
- **how**: The parameter of `runThread` in `thread.service.integration.test.ts` that picks how the test graph ends: `complete`, `fail` or `interrupt`.
- **interrupt**: To stop a graph before a named node with `interruptBefore`; the thread tests use it to leave an `incomplete` thread.
- **invoke**: To run a compiled graph once: `GraphRunsService.run` invokes the batch loop with a fresh state on a new thread, or with `null` to continue the saved one.
- **jitter**: Randomness taken off each embedding retry delay (down to half of it) so concurrent callers do not retry in step; chat retries use none.
- **kwarg**: A request-body field passed straight through the model's constructor with `modelKwargs`; `InferenceService` uses it to send OpenRouter's `reasoning` limit.
- **langgraph**: The graph library, `@langchain/langgraph`, whose state graphs the checkpointer saves; `ThreadService` reads the channels and pending writes it records.
- **pace**: To make chat and embedding requests wait for a free slot in `RateLimiterService` before they go out, so a run stays inside the free-model ceilings.
- **pause**: To wait out the delay before a retry; it ends early when the caller's abort signal fires.
- **quota**: The free-model request allowance `RateLimiterService` enforces: 20 requests a minute and 1,000 a day, and every embedding and chat request takes a slot from it.
- **race**: To settle with whichever comes first, a caller's turn in `RateLimiterService` or its abandonment.
- **refill**: The steady return of one token every three seconds to `RateLimiterService`'s bucket, computed from elapsed time on each `acquire`.
- **runnable**: A LangChain unit that can be invoked, such as the model piped to a structured-output parser in `InferenceService`; `RunnableConfig` carries a thread's id and metadata.
- **saver**: LangGraph's name for the store that keeps checkpoints; `CheckpointerService.saver()` resolves the `PostgresSaver`, set up once.
- **spend**: To use up an item budget or the daily request quota; a graph run whose budget or quota is spent stops with its thread unfinished.
- **temperature**: How freely the model samples, fixed per tier in `INFERENCE_TIER_TEMPERATURES` in `inference.constants.ts`: 0.06 validator, 0.12 analytical, 0.24 generative, 0.48 creative.

<!-- coinagerie:end -->
