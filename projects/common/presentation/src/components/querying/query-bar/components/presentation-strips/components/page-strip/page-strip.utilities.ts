import { setSlice, toDefaultPageSize } from "../../../../query-bar.utilities";

import type { QueryPagerProperties } from "../../../../../query-pager/query-pager";
import type { QueryBarStripProperties } from "../../../../query-bar.types";

// 🌎 Public Functions

/** What pages the results: the page and size shown, and how to move. */
export function toPager({
  catalog,
  onChange,
  total,
  value,
}: Readonly<QueryBarStripProperties & { total?: number | undefined }>): Omit<
  QueryPagerProperties,
  "className"
> {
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

// 🔏 Private Functions
