import type {
  QueryCatalog,
  QueryState,
} from "../../../../../../query-bar.types";

// 🏷️ Types

/** The bar's catalog and query. */
export interface UseSheetCatalogOptions {
  catalog: QueryCatalog;
  value: QueryState;
}

/** The catalog the bar draws, and its sheet. */
export interface UseSheetCatalogResult {
  /** The catalog with Compact offered. */
  offered: QueryCatalog;
  /** Drawn in the strips' place; none draws the strips. */
  sheet: undefined | { catalog: QueryCatalog; variant: "bottom" | "side" };
}
