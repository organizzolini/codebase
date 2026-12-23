import { DEFAULT_PAGE_SIZE } from "../../../query-bar/query-bar.constants";

import type {
  QueryReading,
  ReadAnswer,
  ReadAsked,
  ReadFailure,
} from "./query-read.types";

// 🌎 Public Functions

/**
 * A read's key, and its scope: the key without its page. Only what an API is
 * sent counts, never what only the page draws.
 */
export function toReadKeys(asked: Readonly<ReadAsked>): {
  key: string;
  scope: string;
} {
  const { metrics = [], path, query } = asked;
  const { filtering, grouping, selecting, sorting, viewing } = query;
  const rules: unknown[] = [];

  // A rule with no value is never sent; a loop keeps the call stacks shallow.
  for (const rule of filtering?.rules ?? []) {
    if (rule.values.join("").trim() !== "") rules.push(rule);
  }

  const scope = JSON.stringify([
    path,
    metrics,
    rules,
    grouping,
    selecting?.attributes,
    sorting,
    viewing,
  ]);
  const { page = 1, size = DEFAULT_PAGE_SIZE } = query.pagination ?? {};

  return { key: JSON.stringify([scope, page, size]), scope };
}

/** What a read holds now: a cached answer first, else the last. */
export function toReadResult<TAnswer>(
  answer: ReadAnswer<TAnswer> | undefined,
  failure: ReadFailure | undefined,
  asked: Readonly<{
    key: string;
    scope: string;
    settled: TAnswer | undefined;
  }>,
): Omit<QueryReading<TAnswer>, "retry"> {
  const { key, scope, settled } = asked;
  const error = failure?.key === key ? failure.error : undefined;

  return {
    data: settled ?? toKept(answer, scope),
    error,
    isLoading: settled === undefined && answer?.key !== key && !error,
  };
}

// 🔏 Private Functions

/** The last answer's data, when it was of the same query. */
function toKept<TAnswer>(
  answer: ReadAnswer<TAnswer> | undefined,
  scope: string,
): TAnswer | undefined {
  return answer?.scope === scope ? answer.data : undefined;
}
