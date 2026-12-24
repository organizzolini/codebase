import { useCallback, useEffect, useState } from "react";

import { toQueryInput } from "../../../query-bar/query-bar.utilities";
import { toRequest } from "../../query-results.utilities";

import { scrollBackWhenRead, toReadCache } from "./use-results.utilities";

import type { QueryState } from "../../../query-bar/query-bar.types";
import type {
  QueryResultsAhead,
  QueryResultsMemory,
} from "../../query-results.types";
import type { UseResultsResult } from "./use-results.types";

// 🧩 Hook

/**
 * What a page of results remembers, starting from any read ahead, and the total of the query it shows.
 */
export function useResults<TRow>(
  value: QueryState,
  ahead?: Readonly<QueryResultsAhead<TRow>>,
): UseResultsResult<TRow> {
  // 🪝 Hooks
  const [results] = useState<QueryResultsMemory<TRow>>(() => ({
    drawn: new Map(),
    kept: new Set(),
    levels: toReadCache(ahead?.levels ?? []),
    rows: toReadCache(ahead?.rows ?? []),
  }));
  // The query apart from its page: what a total is of.
  const scope = toRequest(toQueryInput(value));
  const [counted, setCounted] = useState(() => {
    // The first answer read ahead is the top one, which the total is of.
    const top = ahead?.levels[0] ?? ahead?.rows[0];

    return ahead?.request === scope && top
      ? { scope, total: top[1].total }
      : undefined;
  });

  // 🏗 Setup
  const total = counted?.scope === scope ? counted.total : undefined;

  // 💪 Handlers
  const onTotal = useCallback(
    (next: number): void => {
      setCounted((last) =>
        last?.scope === scope && last.total === next
          ? last
          : { scope, total: next },
      );
    },
    [scope],
  );

  // ♻️ Lifecycle
  // After a resize, the readers beneath have asked by now; their answers
  // move rows about, so the resized heading is sought once they are in.
  // Another change of query calls that off.
  const query = JSON.stringify(value);
  useEffect(() => {
    const [kept] = results.kept;
    results.kept.clear();

    return kept === undefined ? undefined : scrollBackWhenRead(kept, results);
  }, [query, results]);

  // 🎁 Result
  return { onTotal, results, total };
}
