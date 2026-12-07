import type { EventQueryTagRule } from "../../../components/events/event-query-menu/components/event-query-content/event-query-content.types";
import type {
  EventQueryItem,
  EventQueryTag,
} from "../../../components/events/event-query-menu/event-query-menu.types";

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
