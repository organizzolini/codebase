import type {
  AnyQueryCatalog,
  AttributeCatalog,
  QueryState,
} from "../../../../../../query-bar.types";

// 🏷️ Types

/** The bar's catalog and query. */
export interface UseSheetCatalogOptions {
  catalog: AnyQueryCatalog;
  value: QueryState;
}

/** The catalog the bar draws, and its sheet. */
export interface UseSheetCatalogResult {
  /** The shared catalog with Compact offered; none of an old one. */
  offered: AttributeCatalog | undefined;
  /** Drawn in the strips' place; none draws the strips. */
  sheet: undefined | { catalog: AttributeCatalog; variant: "bottom" | "side" };
}
