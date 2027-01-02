import type { QueryInputShape } from "../query-link/components/query-language/query-language.types";

// 🌎 Public Functions

/** What was thrown, as an Error. */
export function toError(thrown: unknown): Error {
  return thrown instanceof Error ? thrown : new Error(String(thrown));
}

/**
 * What a query asks of an API, apart from its page: a read's answer depends on
 * this, its path and its page.
 */
export function toRequest(input: QueryInputShape): string {
  const { pagination: _pagination, ...request } = input;

  return JSON.stringify(request);
}

// 🔏 Private Functions
