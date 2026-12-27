import { ApiError, isPassingFailure } from "@codebase/presentation";

import { queryApi } from "./lexeme-card.constants";

import type { TypedDocumentNode } from "@graphql-typed-document-node/core";

// 🌎 Public Functions

/**
 * Reads the lexico API within a time limit, failing in words a reader may see. A read its caller leaves rejects with the caller's reason.
 */
export async function readApi<
  TResult,
  TVariables extends Record<string, unknown>,
>(
  document: TypedDocumentNode<TResult, TVariables>,
  variables: TVariables,
  read: Readonly<{
    signal?: AbortSignal | undefined;
    /** What a failure says did not answer. */
    subject?: string;
    timeLimit: number;
  }>,
): Promise<TResult> {
  const { signal, subject = "The dictionary", timeLimit } = read;
  const limit = AbortSignal.timeout(timeLimit);

  try {
    return await queryApi(document, variables, {
      signal: signal ? AbortSignal.any([signal, limit]) : limit,
    });
  } catch (error) {
    if (signal?.aborted) throw error;

    throw toReaderError(error, subject, limit.aborted);
  }
}

/** A refusal as it is; any other failure in words that name no host. */
function toReaderError(
  error: unknown,
  subject: string,
  isLate: boolean,
): Error {
  const isPassing = isPassingFailure(error);
  // A refusal has a code; a crash or an unreadable answer is not one.
  if (!isPassing && error instanceof ApiError && error.code !== undefined) {
    return error;
  }

  // Logged here alone: it may name a host, a port or a stack.
  console.error(error);
  const problem = isLate ? "took too long to answer" : "could not answer";

  return new ApiError(
    `${subject} ${problem}. Try again in a moment.`,
    // The one code the query client reads again for; a late answer has none.
    isPassing ? "INTERNAL_SERVER_ERROR" : undefined,
  );
}

// 🔏 Private Functions
