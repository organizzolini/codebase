import { useCallback } from "react";
import { toDefaultPageSize } from "../../../../query-bar.utilities";

import type { QueryPagerProperties } from "../../../../../query-pager/query-pager";
import type { AnyCatalogStripProperties } from "../../../../query-bar.types";
import type { UsePagerResult } from "./use-pager.types";
import { useQueryCatalog } from "../../../../hooks/use-query-catalog/use-query-catalog";
import type { UseQueryCatalogResult } from "../../../../hooks/use-query-catalog/use-query-catalog.types";

// 🧩 Hook

/**
 * Works out the pager of a query's pages.
 */
export function usePager(): UsePagerResult {
  // 🪝 Hooks
  const { setSlice } = useQueryCatalog();

  // 🏗 Setup

  // 💪 Handlers
  const toPager = useCallback(
    (
      strip: Parameters<typeof toPagerUsing>[1],
    ): Omit<QueryPagerProperties, "className"> => toPagerUsing(setSlice, strip),
    [setSlice],
  );

  // ♻️ Lifecycle

  // 🎁 Result
  return { toPager };
}

// 🔏 Private Functions

/** What pages the results: the page and size shown, and how to move. */
function toPagerUsing(
  setSlice: UseQueryCatalogResult["setSlice"],
  {
    catalog,
    onChange,
    total,
    value,
  }: Readonly<AnyCatalogStripProperties & { total?: number | undefined }>,
): Omit<QueryPagerProperties, "className"> {
  const pagination = value.pagination ?? {
    page: 1,
    size: toDefaultPageSize(catalog.pageSizes),
  };

  return {
    onChange: (next) => {
      // Named, so a move from the default size is told from a resize.
      onChange(setSlice({ ...value, pagination }, "pagination", next));
    },
    page: pagination.page,
    size: pagination.size,
    sizes: catalog.pageSizes,
    title: "Page",
    total,
  };
}
