import type {
  QuerySortFacet,
  QueryState,
} from "../../../query-link/components/query-language/query-language.types";
import type { QueryCatalog } from "../../query-bar.types";
import type { AttributeStrip } from "../attribute-menu/attribute-menu.types";
import type {
  FacetName,
  QueryFacetSource,
} from "../facet-actions/facet-actions.types";
import type { ReactElement } from "react";

// 🏷️ Types

/** What closes and opens a facet's headings. */
export interface CollapseHandlers {
  canCollapse?: ((level: number) => boolean) | undefined;
  canExpand?: ((level: number) => boolean) | undefined;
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
  /** Whose limits choices may not pass, and whose icons are drawn. */
  catalog: Pick<QueryCatalog, "limits" | "toIcon">;
  /** The place of the filter whose values are open. */
  editedAt: number;
  /** Whether a page's own facet, such as the days, comes first. */
  isFollowing: boolean;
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
  catalog: QueryCatalog;
  /** The sorts chosen beside the standing default. */
  chosen: readonly QuerySortFacet[];
  /** The default facets, while they stand for a grouping of none. */
  grouped: readonly string[] | undefined;
  /** Whether something is scored, so relevance sorts. */
  isScored: boolean;
  /** The query, with the standing defaults written in. */
  query: QueryState;
  /** The default sort while it orders the results. */
  standing: QuerySortFacet | undefined;
}
