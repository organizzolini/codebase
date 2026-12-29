import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";

import { toError } from "../../query-results.utilities";

import { useLevelReads } from "./hooks/use-level-reads/use-level-reads";

import type { QueryPageRead, UseQueryReadResult } from "./use-query-read.types";

// 🧩 Hook

/**
 * Reads through the query client. Another page keeps the total while its own answer is awaited.
 */
export function useQueryRead<TAnswer extends { total: number }>(
  /** By `toLevelOptions` or `toRowsOptions`. */
  options: QueryPageRead<TAnswer>,
  /** Told the total once read. */
  onTotal?: (total: number) => void,
): UseQueryReadResult<TAnswer> {
  // 🪝 Hooks
  const { findPageTotal } = useLevelReads();
  const { data, error, isError, refetch } = useQuery(options);
  const client = useQueryClient();

  // 🏗 Setup
  const total = data?.total ?? findPageTotal(client, options.queryKey);

  // 💪 Handlers
  const retry = (): void => {
    void refetch();
  };

  // ♻️ Lifecycle
  useEffect(() => {
    if (total !== undefined) onTotal?.(total);
  }, [onTotal, total]);

  // 🎁 Result
  return {
    data,
    error: isError ? toError(error) : undefined,
    isLoading: data === undefined && !isError,
    retry,
    total,
  };
}
