import { toError } from "../../query-results.utilities";

import type { QueryLevelPage } from "../../../query-link/query-link.types";
import type {
  QueryReading,
  ReadAnswer,
  ReadAsked,
  ReadFailure,
} from "./query-read.types";

// 🌎 Public Functions

/** What one level's answer depends on; rows are not read with metrics. */
export function toLevelAsked(
  level: Readonly<QueryLevelPage>,
  read: Readonly<{
    isHeadings: boolean;
    path: readonly string[];
    request: string;
  }>,
): ReadAsked {
  const { isHeadings, path, request } = read;
  const { page, query, size } = level;
  const metrics = isHeadings ? (query.selecting?.metrics ?? []) : [];

  return { metrics, page, path, request, size };
}

/** A read's key, and its scope: the key without its page. */
export function toReadKeys(asked: Readonly<ReadAsked>): {
  key: string;
  scope: string;
} {
  const { metrics = [], page, path, request, size } = asked;
  const scope = JSON.stringify([path, metrics, request]);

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
  const error = failure?.key === key ? toError(failure.error) : undefined;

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
