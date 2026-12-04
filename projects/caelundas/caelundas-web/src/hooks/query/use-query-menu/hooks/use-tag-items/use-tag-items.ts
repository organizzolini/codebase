import { useMemo } from "react";

import { useQueryMenu } from "../../use-query-menu";

import type { CalendarEventRecord } from "../../../../../components/calendar-display/events-calendar/components/calendar-loader/calendar-records.types";
import type { EventQueryTagRule } from "../../../../../components/calendar-events/event-query-menu/components/event-query-content/event-query-content.types";
import type { EventQueryItem } from "../../../../../components/calendar-events/event-query-menu/event-query-menu.types";
import type { EventGroupField } from "../../../../../components/calendar-query/calendar-group-strip/components/event-group-model/event-groups.types";
import type { UseTagItemsResult } from "./use-tag-items.types";

// 🧩 Hook

/**
 * Builds the menu rows of an event's tag tree.
 */
export function useTagItems(): UseTagItemsResult {
  // 🪝 Hooks
  const { getTagDepth, listEventTags } = useQueryMenu();

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    /**
     * The event's tag tree as menu rows.
     */
    const buildTagItems = (
      event: Readonly<CalendarEventRecord>,
      fields: readonly EventGroupField[],
      rule: Readonly<EventQueryTagRule>,
    ): EventQueryItem[] => {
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
    };

    return { buildTagItems };
  }, [getTagDepth, listEventTags]);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
