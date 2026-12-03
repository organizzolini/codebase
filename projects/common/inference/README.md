## Retries and timeout

The service is the only retry loop: the model is built with `maxRetries: 0`.
Each attempt is aborted after `INFERENCE_TIMEOUT_MILLISECONDS` (two minutes),
and the resulting `TimeoutError` is retried like any other transient failure.

## Checkpointer and thread history

`CheckpointerModule.forRoot({ project: "affirmancy" })` gives an application the
LangGraph Postgres saver and the history of the threads it saved:

```ts
const { configuration, threadId } = checkpointer.startThread({ kind: "report" });
const graph = builder.compile({ checkpointer: await checkpointer.saver() });

await graph.invoke(input, configuration);

const threads = await threadHistory.listThreads({ metadata: { kind: "report" }, limit: 20 });
const thread = await threadHistory.readThread(threadId, { messagesChannel: "messages" });
```

A thread is `completed`, `failed` (with the failed task's message) or
`incomplete` (a process that stopped mid-run). An unknown id throws
`ThreadNotFoundError`.

## Test

```bash
nx run inference:vitest
```

The checkpointer and thread-history tests start Postgres with testcontainers, so
Docker must be running.

## 👔 Conformetry

This project was generated from the [nestjs-service-project](../../../configuration/ic-suite/conformetry-templates/nestjs-service-project) conformetry template.
