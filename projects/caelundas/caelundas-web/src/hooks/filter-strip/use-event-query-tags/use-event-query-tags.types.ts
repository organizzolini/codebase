import type { EventQueryTagRule } from "../../../components/events/event-menu/components/event-menu-content/event-menu-content.types";
import type {
  EventQueryItem,
  EventQueryTag,
} from "../../../components/events/event-menu/event-menu.types";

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
