import type { EventGrouping } from "../../../calendar-frame/events-api.types";

// 🏷️ Types

/**
 * The link's grouping, with the handlers that write or clear it.
 */
export interface UseGroupQueryResult {
  /** Whether the link names no grouping. */
  isDefault: boolean;
  /** Writes a grouping. */
  onChange: (grouping: EventGrouping) => void;
  /** Clears the grouping to the default. */
  onReset: () => void;
  /** The grouping levels the link names, none by default. */
  value: EventGrouping;
}
