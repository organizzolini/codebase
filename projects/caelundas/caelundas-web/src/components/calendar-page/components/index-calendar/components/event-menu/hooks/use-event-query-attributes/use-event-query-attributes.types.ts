import type { EventQueryAttributeRule } from "../../components/event-menu-content/event-menu-content.types";
import type {
  EventQueryAttribute,
  EventQueryItem,
} from "../../event-menu.types";

// 🏷️ Types

/**
 * What event query attributes gives.
 */
export interface UseEventQueryAttributesResult {
  /**
   * The event's attributes as menu rows; the rule decides.
   */
  buildAttributeItems: (
    attributes: readonly EventQueryAttribute[],
    rule: Readonly<EventQueryAttributeRule>,
  ) => EventQueryItem[];
}
