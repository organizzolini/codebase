import type { ViewSearch } from "../../../../../layout-strip/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.schemas";
import type { QueryParameters } from "../../../../../layout-strip/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.types";

// 🏷️ Types

/**
 * The link's view keys and their handlers.
 */
export interface UseViewQueryResult {
  /** Whether the link holds the default. */
  isDefault: boolean;
  /** Writes a change to the link. */
  onChange: (selection: Readonly<ViewSearch>) => void;
  /** Clears the link to the default. */
  onReset: () => void;
  /** What the link holds now. */
  value: ViewQuery;
}

/**
 * The link's filter, group and sort.
 */
export type ViewQuery = Pick<QueryParameters, "filter" | "group" | "sort">;
