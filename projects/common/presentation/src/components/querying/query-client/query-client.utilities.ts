import { environmentManager, QueryClient } from "@tanstack/react-query";
import { print } from "graphql";
import * as z from "zod/mini";

import {
  answersSchema,
  ApiError,
  BATCH_MILLISECONDS,
  dataSchema,
  KEPT_READ_MILLISECONDS,
  MAXIMUM_BATCH_BYTES,
  MAXIMUM_BATCH_READS,
  MAXIMUM_RETRIES,
  responseSchema,
  UNAVAILABLE_STATUSES,
} from "./query-client.constants";

import type {
  ApiAnswer,
  QueryApi,
  SendOperation,
  WaitingOperation,
} from "./query-client.types";

// 🌎 Public Functions

/** Makes the request function for the GraphQL API at `url`. */
export function createApiReader({
  name = "The API",
  url,
}: Readonly<{ name?: string; url: string }>): QueryApi {
  const sendTogether = createBatch(url);

  return async (document, variables, read = {}) => {
    const { isBatched = false, schema, signal } = read;
    const operation = JSON.stringify({ query: print(document), variables });
    const [answer] = isBatched
      ? [await sendTogether(operation, signal)]
      : await postOperations(url, [operation], signal);

    return z.parse(schema ?? z.custom<never>(), readData(answer, name));
  };
}

/** Makes the client that keeps each read, shares those in flight and retries what may pass. */
export function createQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: {
        // A server's client goes with its request, so no timer should hold it.
        gcTime: environmentManager.isServer()
          ? Number.POSITIVE_INFINITY
          : KEPT_READ_MILLISECONDS,
        // A browser calling itself offline still sends, so the read fails and shows.
        networkMode: "always",
        refetchOnReconnect: false,
        refetchOnWindowFocus: false,
        retry: isRetried,
        staleTime: Number.POSITIVE_INFINITY,
      },
    },
  });
}

/** Whether reading again may work: a network failure or a server error, never a refusal. */
export function isPassingFailure(error: unknown): boolean {
  if (!(error instanceof ApiError)) return error instanceof TypeError;

  // Apollo answers a resolver's crash with status 200 and this code.
  return (error.status ?? 0) >= 500 || error.code === "INTERNAL_SERVER_ERROR";
}

// 🔏 Private Functions

/** Makes what sends the operations given at about the same time in as few requests as the API takes. */
function createBatch(url: string): SendOperation {
  const waiting: WaitingOperation[] = [];

  return async (operation, signal) => {
    signal?.throwIfAborted();
    if (waiting.length === 0) {
      setTimeout(sendWaiting, BATCH_MILLISECONDS, url, waiting);
    }

    return Promise.race([
      new Promise<ApiAnswer | undefined>((resolve) => {
        waiting.push({ operation, resolve, signal });
      }),
      // A cancelled read ends at once, though others may keep its request.
      new Promise<never>((_resolve, reject) => {
        signal?.addEventListener("abort", () => {
          reject(signal.reason as Error);
        });
      }),
    ]);
  };
}

/** Whether to send again: a failure that may pass, up to the limit. */
function isRetried(failureCount: number, error: Error): boolean {
  return failureCount < MAXIMUM_RETRIES && isPassingFailure(error);
}

/** Posts operations in one request, for the answer to each. */
async function postOperations(
  url: string,
  operations: readonly string[],
  signal?: AbortSignal,
): Promise<ApiAnswer[]> {
  const isAlone = operations.length === 1;
  const response = await fetch(url, {
    body: isAlone ? operations.join("") : `[${operations.join(",")}]`,
    headers: { "content-type": "application/json" },
    method: "POST",
    ...(signal && { signal }),
  });
  const { status } = response;
  let body: unknown;

  try {
    body = await response.json();
  } catch (error) {
    // A body that is not JSON, such as a gateway's page, holds no envelope.
    if (!(error instanceof SyntaxError)) throw error;
  }

  const answers = isAlone ? undefined : answersSchema.safeParse(body).data;

  // A request refused as a whole answers every operation alike.
  return operations.map((_operation, at) => ({
    body: answers ? answers[at] : body,
    status,
  }));
}

/** The data an answer holds, or its error thrown. */
function readData(answer: ApiAnswer | undefined, name: string): unknown {
  const { body, status = 0 } = answer ?? {};
  const { data, errors } = responseSchema.safeParse(body).data ?? {};
  const error = errors?.[0];

  if (error) throw new ApiError(error.message, error.extensions?.code, status);
  if (dataSchema.safeParse(data).success) return data;

  throw new ApiError(
    UNAVAILABLE_STATUSES.has(status)
      ? `${name} is unavailable (${status}). It may be restarting — try again in a moment.`
      : `${name} did not answer as expected (${status}).`,
    undefined,
    status,
  );
}

/** Sends the operations still wanted; a request stops once nothing in it is. */
function sendWaiting(url: string, waiting: WaitingOperation[]): void {
  for (const batch of toBatches(waiting.splice(0))) {
    const stop = new AbortController();
    const answers = postOperations(
      url,
      batch.map(({ operation }) => operation),
      stop.signal,
    );

    for (const [at, { resolve, signal }] of batch.entries()) {
      signal?.addEventListener("abort", () => {
        if (batch.every((sent) => sent.signal?.aborted)) stop.abort();
      });
      resolve(answers.then((answered) => answered[at]));
    }
  }
}

/** The operations still wanted, split where a request would be too large. */
function toBatches(waiting: readonly WaitingOperation[]): WaitingOperation[][] {
  const batches: WaitingOperation[][] = [];
  const encoder = new TextEncoder();
  let bytes = 0;

  for (const entry of waiting) {
    if (entry.signal?.aborted) continue;

    const size = encoder.encode(entry.operation).length;
    const batch = batches.at(-1);

    if (
      batch &&
      batch.length < MAXIMUM_BATCH_READS &&
      bytes + size <= MAXIMUM_BATCH_BYTES
    ) {
      batch.push(entry);
      bytes += size;
    } else {
      batches.push([entry]);
      bytes = size;
    }
  }

  return batches;
}
