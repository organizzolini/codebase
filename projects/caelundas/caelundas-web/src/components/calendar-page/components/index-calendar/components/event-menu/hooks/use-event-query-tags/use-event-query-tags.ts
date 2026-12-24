import { useEventQueryMenu } from "../use-event-query-menu/use-event-query-menu";

import type { EventQueryTagRule } from "../../components/event-menu-content/event-menu-content.types";
import type { EventQueryItem, EventQueryTag } from "../../event-menu.types";
import type { UseEventQueryTagsResult } from "./use-event-query-tags.types";

// 🧩 Hook

/**
 * Builds the event's tag tree as menu rows, enabled by the rule and grayed otherwise.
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
        keywords: [tag.value?.path ?? tag.id, ...(tag.value?.names ?? [])],
        label: tag.name,
      });
    }

    return items;
  }

  // ♻️ Lifecycle

  // 🎁 Result
  return { buildTagItems };
}
