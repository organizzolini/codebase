import type { Attribute } from "../../../query-bar/components/attribute-menu/attribute-menu.types";
import type { QueryCatalogOption } from "../../../query-bar/query-bar.types";

// 🏷️ Types

/** The picker of the columns left to rows. */
export interface UseShownColumnsResult {
  toShownColumns: (
    columns: readonly QueryCatalogOption[],
    facets: readonly string[],
    attributes: readonly Attribute[],
  ) => readonly QueryCatalogOption[];
}
