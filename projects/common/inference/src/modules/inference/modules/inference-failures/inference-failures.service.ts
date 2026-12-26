import { Injectable } from "@nestjs/common";

import {
  HTTP_SERVER_ERROR_CEILING,
  HTTP_SERVER_ERROR_FLOOR,
  HTTP_TOO_MANY_REQUESTS,
  InferenceMissError,
  NETWORK_MESSAGE_PATTERN,
  TRANSIENT_ERROR_NAMES,
  TRANSIENT_NETWORK_CODES,
} from "../../inference.constants";

import type { FailureShape } from "../../inference.types";

/**
 * Says whether a failed model call is worth retrying, or its batch halving.
 */
@Injectable()
export class InferenceFailuresService {
  // 🏗 Dependency Injection

  constructor() {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Whether the error's code or name says the network or a timeout failed. */
  private isNetworkFailure(failure: FailureShape): boolean {
    return (
      (typeof failure.code === "string" &&
        TRANSIENT_NETWORK_CODES.has(failure.code)) ||
      (typeof failure.name === "string" &&
        TRANSIENT_ERROR_NAMES.has(failure.name))
    );
  }

  /** Whether an HTTP status is in the 5xx range. */
  private isServerStatus(status: number): boolean {
    return (
      status >= HTTP_SERVER_ERROR_FLOOR && status <= HTTP_SERVER_ERROR_CEILING
    );
  }

  /** Looks through the wrapped cause, or at the message when there is none. */
  private isTransientCause(failure: FailureShape, error: object): boolean {
    if (failure.cause !== undefined && failure.cause !== error) {
      return this.isTransientFailure(failure.cause);
    }

    return (
      error instanceof Error && NETWORK_MESSAGE_PATTERN.test(error.message)
    );
  }

  /** Whether an HTTP status is worth retrying: a rate limit or a server error. */
  private isTransientStatus(status: number): boolean {
    return status === HTTP_TOO_MANY_REQUESTS || this.isServerStatus(status);
  }

  /** The HTTP status an error carries, wherever its client put it. */
  private statusOf(failure: FailureShape): number | undefined {
    return [failure.status, failure.statusCode, failure.response?.status].find(
      (candidate): candidate is number => typeof candidate === "number",
    );
  }

  // 🌎 Public Methods

  /** Wraps a thrown non-error value so callers can read its message. */
  public asError(error: unknown): Error {
    return error instanceof Error ? error : new Error(String(error));
  }

  /** Whether the error is an HTTP 5xx, the signal to halve a batch. */
  public isServerFailure(error: unknown): boolean {
    if (typeof error !== "object" || error === null) {
      return false;
    }

    const failure: FailureShape = error;
    const status = this.statusOf(failure);

    return status !== undefined && this.isServerStatus(status);
  }

  /**
   * Whether a retry can help: rate limits, server, network, timeout and schema
   * failures.
   */
  public isTransientFailure(error: unknown): boolean {
    if (error instanceof InferenceMissError) {
      return true;
    }

    if (typeof error !== "object" || error === null) {
      return false;
    }

    const failure: FailureShape = error;
    const status = this.statusOf(failure);

    if (status !== undefined) {
      return this.isTransientStatus(status);
    }

    return (
      this.isNetworkFailure(failure) || this.isTransientCause(failure, error)
    );
  }
}
