## Retries and timeout

The service is the only retry loop: the model is built with `maxRetries: 0`.
Each attempt is aborted after `INFERENCE_TIMEOUT_MILLISECONDS` (two minutes),
and the resulting `TimeoutError` is retried like any other transient failure.

## Embeddings

```ts
const { output, usage } = await inference.embed(embeddingModel, texts, {
  dimensions: 1024, // optional; omit for the model's full vector
});
// output.vectors[i] is the vector for texts[i]; output.model is who made them
```

Texts go in batches of 500; a 5xx halves a batch, and a rate limit or network
failure retries it with jittered backoff (ten attempts, up to a minute apart).
A token bucket (20 requests a minute, 1,000 a day) sits in front of every
embedding and chat request, each retry included, and `DailyQuotaExhaustedError`
ends a run whose day is spent. Set
`OPENROUTER_EMBEDDING_MODEL` and pass it as the model; a `@preset/<slug>` id is
sent unchanged but has not been confirmed with a live call.

`embed` is all-or-nothing: if a later batch throws, the vectors of earlier
batches in that call are discarded. Pass slices of at most 500 texts per call
and checkpoint after each call. `DailyQuotaExhaustedError` means stop,
checkpoint, and resume after the window. The daily count lives in memory in one
process, so a restart resets it, and the key's 1,000 a day is shared with any
other process using it.

## Checkpointer and threads

`CheckpointerModule.forRoot({ project: "affirmancy" })` gives an application the
LangGraph Postgres saver its graphs save their threads with.
`ThreadModule.forRoot({ project: "affirmancy" })` provides `ThreadService`, which
reads the threads back:

```ts
const { configuration, threadId } = checkpointer.startThread({ kind: "report" });
const graph = builder.compile({ checkpointer: await checkpointer.saver() });

await graph.invoke(input, configuration);

const summaries = await threadService.listThreads({ metadata: { kind: "report" }, limit: 20 });
const summary = await threadService.getThread(threadId);
const steps = await threadService.listSteps(threadId, { messagesChannel: "messages" });
const whole = await threadService.getWholeThread(threadId, { messagesChannel: "messages" });
const markdown = await threadService.renderThread(threadId, { format: "markdown" });
```

A thread is `completed`, `failed` (with the failed task's message) or
`incomplete` (a process that stopped mid-run). An unknown id throws
`ThreadNotFoundError`. A step lists the nodes that ran and, when a messages
channel is named, the messages they added to it. `renderThread` writes the whole
thread as `json` or as formatted `markdown`.

## Test

```bash
nx run inference:vitest
```

The checkpointer and thread tests start Postgres with testcontainers, so
Docker must be running.

## 👔 Conformetry

This project was generated from the [nestjs-service-project](../../../configuration/ic-suite/conformetry-templates/nestjs-service-project) conformetry template.
