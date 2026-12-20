import type { EventGroupLevelInput } from "../../../../../layout-groups-provider/hooks/use-group-levels/events-api.types";
import type { EventFilterQuery } from "../../../filter-strip/hooks/use-filter-query/event-filters.types";
import type { LayoutName } from "../../../layout-strip/hooks/use-layout-parameters/layout-names.types";

// 🏷️ Types

/**
 * The filter a grouping edits, and the layout it reads.
 */
export interface UseGroupQueryOptions {
  effectiveFilter?: EventFilterQuery | undefined;
  /**
   * Limits it to this layout's groups; the whole link when absent.
   */
  layout?: LayoutName | undefined;
}

/**
 * The link's grouping, with the handlers that write or clear it.
 */
export interface UseGroupQueryResult {
  /** Whether the link names no grouping the layout offers. */
  isDefault: boolean;
  /** Writes a grouping, and mirrors its tags as filter rules. */
  onChange: (grouping: readonly EventGroupLevelInput[]) => void;
  /** Clears the grouping to the default. */
  onReset: () => void;
  /** The grouping levels the link names, none by default. */
  value: readonly EventGroupLevelInput[];
}
