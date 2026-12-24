import { hashKey, useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";

import { toError } from "../../query-results.utilities";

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
 * Reads through the query client. Another page keeps the last answer until its own arrives.
 */
export function QueryRead<TAnswer extends { total: number }>(
  properties: Readonly<QueryReadProperties<TAnswer>>,
): ReactNode {
  const { children, onTotal, options } = properties;

  // 🪝 Hooks
  const { data, error, isError, refetch } = useQuery(options);
  const [last, setLast] = useState<{ data: TAnswer; scope: string }>();

  // 🏗 Setup
  // The key without its page: what a last page's answer may stand in for.
  const scope = hashKey(options.queryKey.slice(0, 3));
  if (data !== undefined && (last?.data !== data || last.scope !== scope)) {
    setLast({ data, scope });
  }
  const held = data ?? (last?.scope === scope ? last.data : undefined);
  const total = held?.total;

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
    data: held,
    error: isError ? toError(error) : undefined,
    isLoading: data === undefined && !isError,
    retry,
  });
}
