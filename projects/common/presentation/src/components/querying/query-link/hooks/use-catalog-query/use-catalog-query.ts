import { useQuery } from "@tanstack/react-query";

import { useLoadingCatalog } from "../use-loading-catalog/use-loading-catalog";

import type { QueryCatalog } from "../../../query-bar/query-bar.types";
import type { UseCatalogQueryOptions } from "./use-catalog-query.types";

// 🧩 Hook

/**
 * The bar's catalog: what the query names until the attributes are read, then all. Throws a failed read to the route.
 */
export function useCatalogQuery<TRead, TCatalog extends QueryCatalog>(
  properties: Readonly<UseCatalogQueryOptions<TRead, TCatalog>>,
): TCatalog {
  const { empty, options, query } = properties;

  // 🪝 Hooks
  const { data, error } = useQuery(options);
  const { toLoadingCatalog } = useLoadingCatalog();

  // 🏗 Setup
  if (data === undefined && error) throw error;

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return data ?? toLoadingCatalog(options.select(empty), query);
}

// 🔏 Private Functions
