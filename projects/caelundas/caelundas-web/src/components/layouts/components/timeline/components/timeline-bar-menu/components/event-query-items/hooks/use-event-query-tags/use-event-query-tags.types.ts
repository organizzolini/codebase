import type { EventQueryTagRule } from "../../../../../../../event-menu/components/event-query-content/event-query-content.types";
import type {
  EventQueryItem,
  EventQueryTag,
} from "../../../../../../../event-menu/event-menu.types";

// 🏷️ Types

/**
 * What event query tags gives.
 */
export interface UseEventQueryTagsResult {
  /**
   * The event's tag tree as menu rows; the rule decides.
   */
  buildTagItems: (
    tags: readonly EventQueryTag[],
    rule: Readonly<EventQueryTagRule>,
  ) => EventQueryItem[];
}
