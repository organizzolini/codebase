import type { EventFilterQuery } from "../../../components/querying/query-bar/components/filter-strip/components/event-filter-model/event-filters.types";
import type { ResolvedView } from "../../../components/querying/query-bar/components/view-strip/components/views/views.types";

// 🏷️ Types

/**
 * What the draft opens on besides the link.
 */
export interface UseFilterDraftOptions {
  /** The filter a link naming none stands for. */
  effectiveFilter?: EventFilterQuery | undefined;
  /** The views, whose default one the draft opens on when the link names no filter. */
  views?: readonly ResolvedView[] | undefined;
}

/**
 * The filter tree being edited, and the handler that edits it.
 */
export interface UseFilterDraftResult {
  /** Edits the tree at once; the link follows only when the compiled query changes. */
  onQueryChange: (next: EventFilterQuery) => void;
  /** The tree being edited, which the link catches up with. */
  query: EventFilterQuery;
}
