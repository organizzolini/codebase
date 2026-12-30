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
  MAXIMUM_BATCH_PATHS,
  MAXIMUM_BATCH_ROWS,
  MAXIMUM_RETRIES,
  pageSizeSchema,
  pathVariablesSchema,
  responseSchema,
  UNAVAILABLE_STATUSES,
} from "./query-client.constants";

import type {
  Api,
  Operation,
  QueryApi,
  ReadBatch,
  WaitingRead,
} from "./query-client.types";

// 🌎 Public Functions

/** Makes the request function for the GraphQL API at `url`. */
export function createApiReader({
  name = "The API",
  url,
}: Readonly<{ name?: string; url: string }>): QueryApi {
  const api = { name, url };
  const readTogether = createBatch(api);

  return async (document, variables, { schema, signal } = {}) => {
    const operation = { query: print(document), variables };
    const [path] = pathVariablesSchema.safeParse(variables).data?.paths ?? [];
    const data = await (path
      ? readTogether({ operation, path, signal })
      : postOperation(api, operation, signal));

    return z.parse(schema ?? z.custom<never>(), data);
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

/** Makes what reads one path, in one operation with the reads alike started at about the same time. */
function createBatch(
  api: Api,
): (read: Omit<WaitingRead, "reject" | "resolve">) => Promise<unknown> {
  const waiting: WaitingRead[] = [];

  return async (read) => {
    const { signal } = read;

    signal?.throwIfAborted();
    if (waiting.length === 0) {
      setTimeout(sendReads, BATCH_MILLISECONDS, api, waiting);
    }

    return Promise.race([
      new Promise((resolve, reject) => {
        waiting.push({ ...read, reject, resolve });
      }),
      // A cancelled read ends at once, though others may keep its request.
      new Promise((resolve) => {
        signal?.addEventListener("abort", resolve, { once: true });
      }).then((): undefined => {
        signal?.throwIfAborted();
      }),
    ]);
  };
}

/** Whether a path by its text would be one too many for the batch. */
function isFull(
  { operation, paths }: ReadBatch,
  text: string,
  maximumPaths: number,
): boolean {
  if (paths.has(text)) return false;

  const count = paths.size + 1;
  const { query } = pageSizeSchema.safeParse(operation.variables).data ?? {};
  const variables = { ...operation.variables, paths: [...paths.values()] };
  const body = JSON.stringify({ ...operation, variables }) + text;

  return (
    count > maximumPaths ||
    count * (query?.pagination.size ?? 1) > MAXIMUM_BATCH_ROWS ||
    new TextEncoder().encode(body).length > MAXIMUM_BATCH_BYTES
  );
}

/** Whether to send again: a failure that may pass, up to the limit. */
function isRetried(failureCount: number, error: Error): boolean {
  return failureCount < MAXIMUM_RETRIES && isPassingFailure(error);
}

/** Posts one operation, for its data. */
async function postOperation(
  { name, url }: Api,
  operation: Operation,
  signal?: AbortSignal,
): Promise<Record<string, unknown>> {
  const response = await fetch(url, {
    body: JSON.stringify(operation),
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

  const { data, errors } = responseSchema.safeParse(body).data ?? {};
  const error = errors?.[0];

  if (error) throw new ApiError(error.message, error.extensions?.code, status);

  const read = dataSchema.safeParse(data);

  if (read.success) return read.data;

  throw new ApiError(
    UNAVAILABLE_STATUSES.has(status)
      ? `${name} is unavailable (${status}). It may be restarting — try again in a moment.`
      : `${name} did not answer as expected (${status}).`,
    undefined,
    status,
  );
}

/** Sends one batch, settling its reads. One answered with an error is resent a path at a time, so a bad path fails alone. */
async function sendBatch(
  api: Api,
  { operation, paths, reads }: ReadBatch,
): Promise<void> {
  const stop = new AbortController();
  const variables = { ...operation.variables, paths: [...paths.values()] };
  const wanted = new Set(reads);

  for (const read of reads) {
    read.signal?.addEventListener(
      "abort",
      () => {
        wanted.delete(read);
        if (wanted.size === 0) stop.abort();
      },
      { once: true },
    );
  }

  try {
    const data = await postOperation(
      api,
      { ...operation, variables },
      stop.signal,
    );
    const places = [...paths.keys()];

    for (const { path, resolve } of reads) {
      resolve(toOwnData(data, places.indexOf(JSON.stringify(path))));
    }
  } catch (error) {
    const isAnswered = error instanceof ApiError && (error.status ?? 0) < 500;

    // A network failure or a server that is down fails every path alike.
    if (paths.size > 1 && isAnswered) sendReads(api, reads, 1);
    else for (const { reject } of reads) reject(error);
  }
}

/** Empties a list of reads, sending those still wanted, at most so many paths an operation. */
function sendReads(
  api: Api,
  reads: WaitingRead[],
  maximumPaths = MAXIMUM_BATCH_PATHS,
): void {
  for (const batch of toBatches(reads.splice(0), maximumPaths)) {
    void sendBatch(api, batch);
  }
}

/** The reads still wanted, those alike but for their path together, split where a request would be too large. */
function toBatches(
  reads: readonly WaitingRead[],
  maximumPaths: number,
): ReadBatch[] {
  const batches: ReadBatch[] = [];
  const open = new Map<string, ReadBatch>();

  for (const read of reads) {
    if (read.signal?.aborted) continue;

    const { operation, path } = read;
    // An API answers only paths equally deep together.
    const key = JSON.stringify([
      operation.query,
      { ...operation.variables, paths: path.length },
    ]);
    const text = JSON.stringify(path);
    let batch = open.get(key);

    if (!batch || isFull(batch, text, maximumPaths)) {
      batch = { operation, paths: new Map(), reads: [] };
      batches.push(batch);
      open.set(key, batch);
    }

    batch.paths.set(text, path);
    batch.reads.push(read);
  }

  return batches;
}

/** A batch's data as one of its paths alone is answered: each root list holds that path's element. */
function toOwnData(
  data: Readonly<Record<string, unknown>>,
  place: number,
): Record<string, unknown> {
  return Object.fromEntries(
    Object.entries(data).map(([field, answers]) => [
      field,
      answersSchema.safeParse(answers).data?.slice(place, place + 1) ?? answers,
    ]),
  );
}
