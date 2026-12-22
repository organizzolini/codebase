import { useCallback, useEffect, useState } from "react";

import { toApiQuery, toQueryDefaults } from "../../numbers-page.utilities";

import { scrollBackWhenRead } from "./use-results.utilities";

import type { NumbersCatalog, Results } from "../../numbers-page.types";
import type { UseResultsResult } from "./use-results.types";
import type { QueryState } from "@codebase/presentation";

// 🧩 Hook

/**
 * The query a page of results shows, what it remembers, and its total.
 */
export function useResults(
  catalog: NumbersCatalog,
  value: QueryState,
): UseResultsResult {
  // 🪝 Hooks
  const [results] = useState<Results>(() => ({
    drawn: new Map(),
    kept: new Set(),
    levels: new Map(),
    numbers: new Map(),
  }));
  const [counted, setCounted] = useState<{ scope: string; total: number }>();

  // 🏗 Setup
  const defaults = toQueryDefaults(catalog, value);
  // What is drawn and read; the link keeps only what the reader chose.
  const shown = {
    ...value,
    selecting: value.selecting ?? defaults.selecting,
  };
  // The query apart from its page: what a total is of.
  const { pagination: _pagination, ...counting } = toApiQuery(shown, []);
  const scope = JSON.stringify(counting);
  const total = counted?.scope === scope ? counted.total : undefined;

  // 💪 Handlers
  const handleTotal = useCallback(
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
  return {
    defaultSelecting: defaults.selecting,
    depth: defaults.depth,
    handleTotal,
    results,
    shown,
    total,
  };
}
