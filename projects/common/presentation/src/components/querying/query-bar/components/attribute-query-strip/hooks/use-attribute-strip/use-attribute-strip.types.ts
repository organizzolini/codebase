import type { UseQueryCatalogResult } from "../../../../../query-link/hooks/use-query-catalog/use-query-catalog.types";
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
    edited: Readonly<EditedFilter>,
  ) => number;
  toFacets: (options: Readonly<FacetsContext>) => QueryFacetModel[];
  toWritten: (
    value: QueryState,
    drawing: Readonly<
      QueryDrawing & { setSlice: UseQueryCatalogResult["setSlice"] }
    >,
    next: QueryState,
  ) => QueryState;
}
