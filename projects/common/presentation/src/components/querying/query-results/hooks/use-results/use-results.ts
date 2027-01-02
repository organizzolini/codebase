import { useQueryClient } from "@tanstack/react-query";
import { useCallback, useEffect, useState } from "react";

import { toQueryInput } from "../../../query-bar/query-bar.utilities";
import { toRequest } from "../../query-results.utilities";
import { useFacetReads } from "../use-query-read/hooks/use-facet-reads/use-facet-reads";

import { useHeldReads } from "./hooks/use-held-reads/use-held-reads";

import type { QueryState } from "../../../query-link/components/query-language/query-language.types";
import type { QueryResultsMemory } from "../../query-results.types";
import type { UseResultsResult } from "./use-results.types";

// 🧩 Hook

/**
 * What a page of results remembers, and the total of the query it shows: on the first drawing too, if the client holds it.
 */
export function useResults(
  /** What is listed, as the reads name it. */
  noun: string,
  value: QueryState,
): UseResultsResult {
  // 🪝 Hooks
  const { findHeldTotal } = useFacetReads();
  const { scrollBackWhenRead } = useHeldReads();
  const client = useQueryClient();
  const [results] = useState<QueryResultsMemory>(() => ({
    drawn: new Map(),
    kept: new Set(),
    opened: new Set(),
    widths: new Map(),
  }));
  const [counted, setCounted] = useState<{ scope: string; total: number }>();
  // The query apart from its page: what a total is of.
  const scope = toRequest(toQueryInput(value));

  // 🏗 Setup
  // Until the page tells of it, the total of what the client already holds,
  // such as what a server read.
  const total =
    counted?.scope === scope
      ? counted.total
      : findHeldTotal(client, { noun, value }, scope);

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

    return kept === undefined ? undefined : scrollBackWhenRead(kept, client);
  }, [client, query, results]);

  // 🎁 Result
  return { onTotal, results, total };
}
