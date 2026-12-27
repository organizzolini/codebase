import type { QueryFacetModel } from "../../../../../query-strip/query-strip.types";
import type {
  QueryCatalog,
  QueryFilterRule,
  QueryState,
} from "../../../../query-bar.types";
import type {
  Attribute,
  AttributeStrip,
} from "../../../attribute-menu/attribute-menu.types";
import type {
  CollapseHandlers,
  EditedFilter,
  FacetsContext,
  QueryDrawing,
} from "../../attribute-query-strip.types";

// 🏷️ Types

/** An attribute strip's drawing. */
export interface UseAttributeStripResult {
  toCollapseHandlers: (
    options: {
      attributes: readonly Attribute[];
      query: QueryState;
      strip: AttributeStrip;
    },
    handlers: Readonly<CollapseHandlers>,
  ) => CollapseHandlers;
  toDrawing: (catalog: QueryCatalog, value: QueryState) => QueryDrawing;
  toEditedAt: (
    rules: readonly QueryFilterRule[],
    options1: Readonly<EditedFilter>,
  ) => number;
  toFacetOrder: (strip: AttributeStrip, options1: QueryState) => number[];
  toFacets: (options: Readonly<FacetsContext>) => QueryFacetModel[];
  toWritten: (
    value: QueryState,
    options1: Readonly<QueryDrawing>,
    next: QueryState,
  ) => QueryState;
}
