import type { QueryCatalog } from "../../../../../../query-bar.types";
import type { MenuAttribute } from "../../../../../attribute-menu/attribute-menu.types";
import type { QueryDrawing } from "../../attribute-query-strip.types";

// 🏷️ Types

/** A strip's menu attributes. */
export interface UseMenuAttributesResult {
  toMenuAttributes: (
    catalog: QueryCatalog,
    drawing: Readonly<QueryDrawing>,
  ) => readonly MenuAttribute[];
}
