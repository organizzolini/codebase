import { useCallback } from "react";

import { useQueryCatalog } from "../../../../../../../query-link/hooks/use-query-catalog/use-query-catalog";
import { toDefaultPageSize } from "../../../../../../query-bar.utilities";

import type { UseQueryCatalogResult } from "../../../../../../../query-link/hooks/use-query-catalog/use-query-catalog.types";
import type { QueryPagerProperties } from "../../../../../../../query-pager/query-pager";
import type { QueryBarStripProperties } from "../../../../../../query-bar.types";
import type { UsePagerResult } from "./use-pager.types";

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
      options: Readonly<
        QueryBarStripProperties & { total?: number | undefined }
      >,
    ): Omit<QueryPagerProperties, "className"> =>
      toPagerUsing(setSlice, options),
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
  }: Readonly<QueryBarStripProperties & { total?: number | undefined }>,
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
