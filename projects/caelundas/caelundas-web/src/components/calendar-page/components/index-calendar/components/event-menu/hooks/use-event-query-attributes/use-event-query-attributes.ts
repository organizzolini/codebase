import type { EventQueryAttributeRule } from "../../components/event-menu-content/event-menu-content.types";
import type {
  EventQueryAttribute,
  EventQueryItem,
} from "../../event-menu.types";
import type { UseEventQueryAttributesResult } from "./use-event-query-attributes.types";

// 🧩 Hook

/**
 * Builds the event's attributes as menu rows, enabled by the rule and grayed otherwise.
 */
export function useEventQueryAttributes(): UseEventQueryAttributesResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { buildAttributeItems };
}

// 🔏 Private Functions

/** The event's attributes as menu rows; the rule's others are grayed. */
function buildAttributeItems(
  attributes: readonly EventQueryAttribute[],
  rule: Readonly<EventQueryAttributeRule>,
): EventQueryItem[] {
  return attributes.map((attribute) => ({
    ...rule.describe(attribute),
    depth: attribute.value === undefined ? 0 : 1,
    disabled: !rule.isEnabled(attribute),
    icon: attribute.icon,
    label: attribute.name,
  }));
}
