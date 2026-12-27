import type {
  AttributeCatalog,
  QueryCatalogLimits,
  QuerySortLevel,
  QueryState,
} from "../../../../query-bar.types";
import type { AttributeStrip } from "../../../attribute-menu/attribute-menu.types";
import type {
  FacetName,
  QueryFacetSource,
} from "../../../facet-actions/facet-actions.types";
import type { ReactElement } from "react";

// 🏷️ Types

/** What closes and opens a level's headings. */
export interface CollapseHandlers {
  onCollapseAll?: ((level: number) => void) | undefined;
  onExpandAll?: ((level: number) => void) | undefined;
}

/** A filter whose values menu is open. */
export interface EditedFilter {
  /** Its place when opened, which another tick may move. */
  at?: number | undefined;
  either: string | undefined;
  field: string;
}

/** What the facets are drawn from. */
export interface FacetsContext {
  /** The place of the filter whose values are open. */
  editedAt: number;
  /** What a choice of operator may not pass. */
  limits: QueryCatalogLimits | undefined;
  /** Each facet's words, by its place in the query. */
  names: readonly FacetName[];
  /** Told a filter's values should open, or close. */
  onValues: (edited: EditedFilter, isOpen: boolean) => void;
  query: QueryState;
  renderValues: (close: () => void, edited: EditedFilter) => ReactElement;
  /** What every facet's actions take. */
  source: Omit<QueryFacetSource, "at">;
  strip: AttributeStrip;
}

/** What the strip and its menus draw of a query. */
export interface QueryDrawing {
  /** What it was drawn from. */
  catalog: AttributeCatalog;
  /** The sorts chosen beside the standing default. */
  chosen: readonly QuerySortLevel[];
  /** Whether something is scored, so relevance sorts. */
  isScored: boolean;
  /** The query, with the standing default sort written last. */
  query: QueryState;
  /** The default sort while it orders the results. */
  standing: QuerySortLevel | undefined;
}
