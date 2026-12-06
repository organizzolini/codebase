import { getTagDepth } from "../../../../event-query-menu.utilities";

import type {
  EventQueryItem,
  EventQueryTag,
} from "../../../../event-query-menu.types";
import type { EventQueryTagRule } from "../../event-query-content.types";

// 🌎 Public Functions

/**
 * The event's tag tree as menu rows; the rule decides which are enabled, the rest drawn grayed.
 */
export function buildTagItems(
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
