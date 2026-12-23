import {
  embeddingResponseSchema,
  EMPTY_USAGE,
  errorResponseSchema,
  HTTP_SERVER_ERROR_CEILING,
  HTTP_SERVER_ERROR_FLOOR,
  HTTP_TOO_MANY_REQUESTS,
  INFERENCE_MINIMUM_DELAY_MILLISECONDS,
  InferenceMissError,
  MAXIMUM_REASON_LENGTH,
  NETWORK_MESSAGE_PATTERN,
  OPENROUTER_KEY_PATTERN,
  TRANSIENT_ERROR_NAMES,
  TRANSIENT_NETWORK_CODES,
} from "./inference.constants";

import type {
  EmbeddingResult,
  FailureShape,
  InferenceResult,
  RetryPolicy,
  TokenUsage,
} from "./inference.types";

// 🌎 Public Functions

/** Sums two token counts. */
export function addUsage(first: TokenUsage, second: TokenUsage): TokenUsage {
  return {
    inputTokens: first.inputTokens + second.inputTokens,
    outputTokens: first.outputTokens + second.outputTokens,
    totalTokens: first.totalTokens + second.totalTokens,
  };
}

/** Wraps a thrown non-error value so callers can read its message. */
export function asError(error: unknown): Error {
  return error instanceof Error ? error : new Error(String(error));
}

/** Splits a list into runs of at most `size`. */
export function chunk<Item>(items: Item[], size: number): Item[][] {
  return Array.from(
    { length: Math.ceil(items.length / size) },
    (_unused, run) => items.slice(run * size, (run + 1) * size),
  );
}

/** Milliseconds to wait after a failed attempt: doubling, capped, maybe jittered. */
export function delayBefore(attempt: number, policy: RetryPolicy): number {
  const ceiling = Math.min(
    policy.maximumDelay,
    INFERENCE_MINIMUM_DELAY_MILLISECONDS * 2 ** (attempt - 1),
  );

  // Jitter spreads concurrent callers while keeping at least half the wait.
  return policy.jitter
    ? Math.round(ceiling * (0.5 + Math.random() / 2))
    : ceiling;
}

/** Why OpenRouter refused a request: its error message, or else the body's text. */
export function failureReason(body: string): string {
  const reason = (errorMessageIn(body) ?? body)
    .trim()
    .replaceAll(OPENROUTER_KEY_PATTERN, "[redacted]");

  return reason.length > MAXIMUM_REASON_LENGTH
    ? `${reason.slice(0, MAXIMUM_REASON_LENGTH)}…`
    : reason;
}

/** Whether the error is an HTTP 5xx, the signal to halve a batch. */
export function isServerFailure(error: unknown): boolean {
  if (typeof error !== "object" || error === null) {
    return false;
  }

  const failure: FailureShape = error;
  const status = statusOf(failure);

  return status !== undefined && isServerStatus(status);
}

/**
 * Whether a retry can help: rate limits, server, network, timeout and schema
 * failures.
 */
export function isTransientFailure(error: unknown): boolean {
  if (error instanceof InferenceMissError) {
    return true;
  }

  if (typeof error !== "object" || error === null) {
    return false;
  }

  const failure: FailureShape = error;
  const status = statusOf(failure);

  if (status !== undefined) {
    return isTransientStatus(status);
  }

  return isNetworkFailure(failure) || isTransientCause(failure, error);
}

/** Reads an embeddings response body; a short or malformed one is a miss. */
export function parseEmbeddings(
  body: unknown,
  model: string,
  expected: number,
): InferenceResult<EmbeddingResult> {
  const parsed = embeddingResponseSchema.safeParse(body);

  if (!parsed.success || parsed.data.data.length !== expected) {
    throw new InferenceMissError(
      "The embedding response did not match the request",
      EMPTY_USAGE,
    );
  }

  const { data, model: producedBy, usage } = parsed.data;

  return {
    output: {
      model: producedBy ?? model,
      vectors: data
        .toSorted((first, second) => first.index - second.index)
        .map((item) => item.embedding),
    },
    usage: {
      inputTokens: usage?.prompt_tokens ?? 0,
      outputTokens: 0,
      totalTokens: usage?.total_tokens ?? 0,
    },
  };
}

/** Waits out a retry delay, ending early when the caller's signal aborts. */
export async function pause(
  delay: number,
  signal: AbortSignal | undefined,
): Promise<void> {
  await new Promise<void>((resolve) => {
    const timer = setTimeout(resolve, delay);
    signal?.addEventListener(
      "abort",
      () => {
        clearTimeout(timer);
        resolve();
      },
      { once: true },
    );
  });
}

/** OpenRouter's reasoning field for a token limit, where 0 turns it off. */
export function reasoningSetting(
  tokens: number,
): { effort: "none" } | { max_tokens: number } {
  return tokens === 0 ? { effort: "none" } : { max_tokens: tokens };
}

// 🔏 Private Functions

/** The `error.message` of a JSON error body, if the body is one. */
function errorMessageIn(body: string): string | undefined {
  try {
    return errorResponseSchema.parse(JSON.parse(body)).error.message;
  } catch {
    return undefined;
  }
}

/** Whether the error's code or name says the network or a timeout failed. */
function isNetworkFailure(failure: FailureShape): boolean {
  return (
    (typeof failure.code === "string" &&
      TRANSIENT_NETWORK_CODES.has(failure.code)) ||
    (typeof failure.name === "string" &&
      TRANSIENT_ERROR_NAMES.has(failure.name))
  );
}

/** Whether an HTTP status is in the 5xx range. */
function isServerStatus(status: number): boolean {
  return (
    status >= HTTP_SERVER_ERROR_FLOOR && status <= HTTP_SERVER_ERROR_CEILING
  );
}

/** Looks through the wrapped cause, or at the message when there is none. */
function isTransientCause(failure: FailureShape, error: object): boolean {
  if (failure.cause !== undefined && failure.cause !== error) {
    return isTransientFailure(failure.cause);
  }

  return error instanceof Error && NETWORK_MESSAGE_PATTERN.test(error.message);
}

/** Whether an HTTP status is worth retrying: a rate limit or a server error. */
function isTransientStatus(status: number): boolean {
  return status === HTTP_TOO_MANY_REQUESTS || isServerStatus(status);
}

/** The HTTP status an error carries, wherever its client put it. */
function statusOf(failure: FailureShape): number | undefined {
  return [failure.status, failure.statusCode, failure.response?.status].find(
    (candidate): candidate is number => typeof candidate === "number",
  );
}
