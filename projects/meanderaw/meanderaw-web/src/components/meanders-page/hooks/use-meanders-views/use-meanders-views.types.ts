import type { MeandersCatalog } from "../../meanders-page.types";
import type { QueryCatalogOption, QueryState } from "@codebase/presentation";

// 🏷️ Types

/** The meanders' views. */
export interface UseMeandersViewsResult {
  /** Makes the views. */
  toViews: (
    catalog: MeandersCatalog,
    value: QueryState,
  ) => QueryCatalogOption[];
}
