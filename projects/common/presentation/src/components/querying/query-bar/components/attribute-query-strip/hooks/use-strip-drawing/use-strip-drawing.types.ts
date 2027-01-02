import type { QueryState } from "../../../../../query-link/components/query-language/query-language.types";
import type { QueryCatalog } from "../../../../query-bar.types";
import type {
  AttributeIndex,
  AttributeStrip,
  MenuAttribute,
} from "../../../attribute-menu/attribute-menu.types";
import type { FacetName } from "../../../facet-actions/facet-actions.types";
import type { QueryDrawing } from "../../attribute-query-strip.types";

// 🏷️ Types

/** What a strip draws. */
export interface StripDrawing {
  /** The menus' attributes. */
  attributes: readonly MenuAttribute[];
  /** What is drawn. */
  drawing: QueryDrawing;
  /** The attributes, indexed. */
  index: AttributeIndex;
  /** Each facet's words. */
  names: readonly FacetName[];
  /** The query drawn. */
  query: QueryState;
}

/** A strip's drawing. */
export interface UseStripDrawingResult {
  drawStrip: (
    catalog: QueryCatalog,
    value: QueryState,
    strip: AttributeStrip,
  ) => StripDrawing;
}
