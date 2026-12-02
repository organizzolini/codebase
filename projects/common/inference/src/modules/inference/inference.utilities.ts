import {
  HTTP_SERVER_ERROR_CEILING,
  HTTP_SERVER_ERROR_FLOOR,
  HTTP_TOO_MANY_REQUESTS,
  InferenceMissError,
  NETWORK_MESSAGE_PATTERN,
  TRANSIENT_ERROR_NAMES,
  TRANSIENT_NETWORK_CODES,
} from "./inference.constants";

import type { FailureShape, TokenUsage } from "./inference.types";

// 🧰 Utilities

/** Sums two token counts. */
export function addUsage(first: TokenUsage, second: TokenUsage): TokenUsage {
  return {
    inputTokens: first.inputTokens + second.inputTokens,
    outputTokens: first.outputTokens + second.outputTokens,
    totalTokens: first.totalTokens + second.totalTokens,
  };
}

/**
 * Whether trying again can help: rate limits, server errors, network or
 * timeout failures, and a response that missed the schema. A rejected key,
 * exhausted credit, or a bad request fails at once.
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

/** Whether the error's code or name says the network or a timeout failed. */
function isNetworkFailure(failure: FailureShape): boolean {
  return (
    (typeof failure.code === "string" &&
      TRANSIENT_NETWORK_CODES.has(failure.code)) ||
    (typeof failure.name === "string" &&
      TRANSIENT_ERROR_NAMES.has(failure.name))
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
  return (
    status === HTTP_TOO_MANY_REQUESTS ||
    (status >= HTTP_SERVER_ERROR_FLOOR && status <= HTTP_SERVER_ERROR_CEILING)
  );
}

/** The HTTP status an error carries, wherever its client put it. */
function statusOf(failure: FailureShape): number | undefined {
  return [failure.status, failure.statusCode, failure.response?.status].find(
    (candidate): candidate is number => typeof candidate === "number",
  );
}
