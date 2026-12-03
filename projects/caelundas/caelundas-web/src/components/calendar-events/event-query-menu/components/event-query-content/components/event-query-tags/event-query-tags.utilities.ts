import {
  getTagDepth,
  listEventTags,
} from "../../../../event-query-menu.utilities";

import type { CalendarEventRecord } from "../../../../../../calendar-display/events-calendar/components/calendar-loader/calendar-records.types";
import type { EventGroupField } from "../../../../../../calendar-query/calendar-group-strip/components/event-group-model/event-groups.types";
import type { EventQueryItem } from "../../../../event-query-menu.types";
import type { EventQueryTagRule } from "../../event-query-content.types";

// 🌎 Public Functions

/**
 * The event's tag tree as menu rows; the rule decides which are enabled, the rest drawn grayed.
 */
export function buildTagItems(
  event: Readonly<CalendarEventRecord>,
  fields: readonly EventGroupField[],
  rule: Readonly<EventQueryTagRule>,
): EventQueryItem[] {
  const items: EventQueryItem[] = [];

  for (const tag of listEventTags(event, fields)) {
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

// 🔏 Private Functions
