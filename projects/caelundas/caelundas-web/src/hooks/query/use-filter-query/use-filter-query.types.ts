import type { EventFilterQuery } from "../../../components/querying/query-bar/components/filter-strip/components/event-filter-model/event-filters.types";

// 🏷️ Types

/**
 * What the hook needs beyond the link.
 */
export interface UseFilterQueryOptions {
  /** The filter a link naming none stands for: the default view's. */
  effectiveFilter?: EventFilterQuery | undefined;
}

/**
 * The link's committed filter, with the handlers that write or clear it.
 */
export interface UseFilterQueryResult {
  /** Whether the link names no filter, so the default view's stands. */
  isDefault: boolean;
  /** Holds the filter edited, drafts included, and writes its finished rules in place, moving the group levels they own. */
  onChange: (filter: EventFilterQuery) => void;
  /** Drops the filter from the link, so the default view's stands again. */
  onReset: () => void;
  /** The filter the link names, else the default view's, with the unfinished rules being edited. */
  value: EventFilterQuery;
}
