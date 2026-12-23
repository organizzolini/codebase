import { useCallback, useEffect, useState } from "react";

import { toQueryInput } from "../../../query-bar/query-bar.utilities";
import { toRequest } from "../../query-results.utilities";

import { scrollBackWhenRead } from "./use-results.utilities";

import type { QueryState } from "../../../query-bar/query-bar.types";
import type { QueryResultsMemory } from "../../query-results.types";
import type { UseResultsResult } from "./use-results.types";

// 🧩 Hook

/**
 * What a page of results remembers, and the total of the query it shows.
 */
export function useResults<TRow>(value: QueryState): UseResultsResult<TRow> {
  // 🪝 Hooks
  const [results] = useState<QueryResultsMemory<TRow>>(() => ({
    drawn: new Map(),
    kept: new Set(),
    levels: new Map(),
    rows: new Map(),
  }));
  const [counted, setCounted] = useState<{ scope: string; total: number }>();

  // 🏗 Setup
  // The query apart from its page: what a total is of.
  const scope = toRequest(toQueryInput(value));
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
