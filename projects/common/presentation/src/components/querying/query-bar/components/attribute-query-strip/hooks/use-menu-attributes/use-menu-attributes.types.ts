import type { QueryCatalog } from "../../../../query-bar.types";
import type {
  AttributeIndex,
  AttributeStrip,
  MenuAttribute,
} from "../../../attribute-menu/attribute-menu.types";
import type { QueryDrawing } from "../../attribute-query-strip.types";
import type { ReactNode } from "react";

// 🏷️ Types

/** A strip's menu attributes. */
export interface UseMenuAttributesResult {
  isStripOffered: (
    catalog: QueryCatalog,
    index: Pick<AttributeIndex, "offered">,
    strip: AttributeStrip,
  ) => boolean;
  toMenuAttributes: (
    catalog: QueryCatalog,
    drawing: Readonly<QueryDrawing>,
  ) => readonly MenuAttribute[];
  toMenuIcon: (
    catalog: QueryCatalog,
  ) => (attribute: MenuAttribute) => ReactNode;
}
