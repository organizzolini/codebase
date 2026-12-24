import { useQueryClient } from "@tanstack/react-query";

import {
  toLevelOptions,
  toRowsOptions,
  useResults,
} from "@codebase/presentation";

import { NOUN } from "../../../../dictionary-page.constants";
import { readLevel, readRows } from "../../../../dictionary-page.utilities";

import type { UseDictionaryResultsResult } from "./use-dictionary-results.types";
import type { QueryCatalog, QueryState } from "@codebase/presentation";

// 🧩 Hook

/**
 * What the results of the query shown remember, and its total, on the first drawing too.
 */
export function useDictionaryResults(
  catalog: QueryCatalog,
  shown: QueryState,
): UseDictionaryResultsResult {
  // 🪝 Hooks
  const { onTotal, results, total } = useResults(shown);
  const queryClient = useQueryClient();

  // 🏗 Setup
  // Until the page tells of it, the total of what the client already holds,
  // such as what a server read ahead.
  const settings = {
    noun: NOUN,
    pageSizes: catalog.pageSizes,
    value: shown,
  };
  const { queryKey } = shown.grouping?.levels?.length
    ? toLevelOptions({ ...settings, readLevel }, [])
    : toRowsOptions({ ...settings, readRows }, []);
  const held = queryClient.getQueryData<{ total: number }>(queryKey);

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { onTotal, results, total: total ?? held?.total };
}
