import type { UseQueryCatalogResult } from "../../../../../../../../../query-link/hooks/use-query-catalog/use-query-catalog.types";
import type { QueryPagerProperties } from "../../../../../../../../../query-pager/query-pager";
import type { QueryBarStripProperties } from "../../../../../../../../query-bar.types";

// 🏷️ Types

/** The query's pager. */
export interface UsePagerResult {
  toPager: (
    options: Readonly<QueryBarStripProperties & { total?: number | undefined }>,
    setSlice: UseQueryCatalogResult["setSlice"],
  ) => Omit<QueryPagerProperties, "className">;
}
