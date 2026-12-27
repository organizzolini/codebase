import type { QueryFacetModel } from "../../../../../../../query-strip/query-strip.types";
import type {
  AttributeCatalog,
  QueryFilterRule,
  QueryState,
} from "../../../../../../query-bar.types";
import type {
  Attribute,
  AttributeStrip,
  MenuAttribute,
} from "../../../../../attribute-menu/attribute-menu.types";
import type {
  CollapseHandlers,
  EditedFilter,
  FacetsContext,
  QueryDrawing,
} from "../../attribute-query-strip.types";

// 🏷️ Types

/** DOCT:use-attribute-strip */
export interface UseAttributeStripResult {
  toCollapseHandlers: (
    options: {
      attributes: readonly Attribute[];
      query: QueryState;
      strip: AttributeStrip;
    },
    handlers: Readonly<CollapseHandlers>,
  ) => CollapseHandlers;
  toDrawing: (catalog: AttributeCatalog, value: QueryState) => QueryDrawing;
  toEditedAt: (
    rules: readonly QueryFilterRule[],
    options1: Readonly<EditedFilter>,
  ) => number;
  toFacetOrder: (strip: AttributeStrip, options1: QueryState) => number[];
  toFacets: (options: Readonly<FacetsContext>) => QueryFacetModel[];
  toMenuAttributes: (
    catalog: AttributeCatalog,
    options1: Readonly<QueryDrawing>,
  ) => readonly MenuAttribute[];
  toWritten: (
    value: QueryState,
    options1: Readonly<QueryDrawing>,
    next: QueryState,
  ) => QueryState;
}
