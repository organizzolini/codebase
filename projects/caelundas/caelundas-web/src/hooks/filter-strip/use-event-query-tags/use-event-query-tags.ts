import { useEventQueryMenu } from "../use-event-query-menu/use-event-query-menu";

import type { EventQueryTagRule } from "../../../components/events/event-query-menu/components/event-query-content/event-query-content.types";
import type {
  EventQueryItem,
  EventQueryTag,
} from "../../../components/events/event-query-menu/event-query-menu.types";
import type { UseEventQueryTagsResult } from "./use-event-query-tags.types";

// 🧩 Hook

/**
 * Gives the event query tags functions.
 */
export function useEventQueryTags(): UseEventQueryTagsResult {
  // 🪝 Hooks
  const { getTagDepth } = useEventQueryMenu();

  // 🏗 Setup

  // 💪 Handlers
  /**
   * The event's tag tree as menu rows; the rule decides which are enabled, the rest drawn grayed.
   */
  function buildTagItems(
    tags: readonly EventQueryTag[],
    rule: Readonly<EventQueryTagRule>,
  ): EventQueryItem[] {
    const items: EventQueryItem[] = [];

    for (const tag of tags) {
      items.push({
        ...rule.describe(tag),
        depth: getTagDepth(tag),
        disabled: !rule.isEnabled(tag),
        icon: tag.icon,
        label: tag.name,
      });
    }

    return items;
  }

  // ♻️ Lifecycle

  // 🎁 Result
  return { buildTagItems };
}
