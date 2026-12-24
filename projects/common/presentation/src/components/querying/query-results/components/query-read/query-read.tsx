import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";

import { toError } from "../../query-results.utilities";

import { findPageTotal } from "./query-read.utilities";

import type { QueryReading, QueryReadOptions } from "./query-read.types";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * Properties for the QueryRead component.
 */
export interface QueryReadProperties<TAnswer> {
  /** Draws what the read holds so far. */
  children: (reading: QueryReading<TAnswer>) => ReactNode;
  /** Told the total once read. */
  onTotal?: ((total: number) => void) | undefined;
  /** By `toLevelOptions` or `toRowsOptions`. */
  options: QueryReadOptions<TAnswer>;
}

// 🧩 Component

/**
 * Reads through the query client. Another page keeps the total while its own answer is awaited.
 */
export function QueryRead<TAnswer extends { total: number }>(
  properties: Readonly<QueryReadProperties<TAnswer>>,
): ReactNode {
  const { children, onTotal, options } = properties;

  // 🪝 Hooks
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

  // 🏁 Early Returns

  // 🎨 Markup
  return children({
    data,
    error: isError ? toError(error) : undefined,
    isLoading: data === undefined && !isError,
    retry,
    total,
  });
}
