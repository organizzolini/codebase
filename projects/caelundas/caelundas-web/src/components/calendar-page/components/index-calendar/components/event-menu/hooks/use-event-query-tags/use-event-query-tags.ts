import type { EventQueryTagRule } from "../../components/event-menu-content/event-menu-content.types";
import type { EventQueryItem, EventQueryTag } from "../../event-menu.types";
import type { UseEventQueryTagsResult } from "./use-event-query-tags.types";

// 🧩 Hook

/**
 * Builds the event's tags as menu rows, enabled by the rule and grayed otherwise.
 */
export function useEventQueryTags(): UseEventQueryTagsResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { buildTagItems };
}

// 🔏 Private Functions

/** The event's tags as menu rows; the rule's others are grayed. */
function buildTagItems(
  tags: readonly EventQueryTag[],
  rule: Readonly<EventQueryTagRule>,
): EventQueryItem[] {
  return tags.map((tag) => ({
    ...rule.describe(tag),
    depth: tag.value === undefined ? 0 : 1,
    disabled: !rule.isEnabled(tag),
    icon: tag.icon,
    label: tag.name,
  }));
}
