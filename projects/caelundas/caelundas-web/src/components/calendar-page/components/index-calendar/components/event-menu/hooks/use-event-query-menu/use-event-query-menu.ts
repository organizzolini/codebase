import { createElement } from "react";

import {
  NAME_SEPARATOR,
  OPEN_EDGE_LABEL,
  OPEN_EDGE_TIMES,
} from "../../../../../../../calendar-frame/events-api.constants";
import { useCalendarDays } from "../../../../hooks/use-calendar-days/use-calendar-days";
import { TagLead } from "../../../tag-lead/tag-lead";
import { PERIOD_FORMATTERS } from "../../event-menu.constants";

import type { FacetValueFieldsFragment } from "../../../../../../../../graphql/generated/operations";
import type { CalendarEventRecord } from "../../../../../../../calendar-frame/events-api.types";
import type {
  DerivedPeriodId,
  EventGroupField,
} from "../../../../../../../query-bar/components/group-strip/hooks/use-group-query/event-groups.types";
import type { EventQueryTag } from "../../event-menu.types";
import type { UseEventQueryMenuResult } from "./use-event-query-menu.types";

// 🧩 Hook

/**
 * Reads an event's tags and local time for the menu: its tag list, and period, hour and weekday values.
 */
export function useEventQueryMenu(): UseEventQueryMenuResult {
  // 🪝 Hooks
  const { formatCalendarDate } = useCalendarDays();

  // 🏗 Setup

  // 💪 Handlers
  /**
   * Writes a moment's period in a zone as the menu shows it, such as "December 2026" or "3 PM".
   */
  function formatPeriodValue(
    date: Date,
    timeZone: string,
    period: DerivedPeriodId,
  ): string {
    return OPEN_EDGE_TIMES.has(date.getTime())
      ? OPEN_EDGE_LABEL
      : PERIOD_FORMATTERS[period](
          formatCalendarDate(date, timeZone),
          date,
          timeZone,
        );
  }

  /**
   * The day of the week, Sunday 0, an instant falls on within a zone.
   */
  function readLocalWeekday(date: Date, timeZone: string): number {
    return new Date(
      `${formatCalendarDate(date, timeZone)}T12:00:00.000Z`,
    ).getUTCDay();
  }

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    formatPeriodValue,
    listEventTags,
    readLocalHour,
    readLocalWeekday,
  };
}

// 🔏 Private Functions

/**
 * The tags an event carries, each tag field first and its values in rank order.
 */
function listEventTags(
  event: Readonly<CalendarEventRecord>,
  fields: readonly EventGroupField[],
): EventQueryTag[] {
  const carried = new Set<string>();
  const tags: EventQueryTag[] = [];

  for (const tag of event.tags) {
    carried.add(tag.id);
  }

  // Loops rather than callbacks keep the call stacks shallow.
  for (const field of fields) {
    let isListed = false;

    for (const value of field.values) {
      if (!carried.has(value.id)) {
        continue;
      }

      if (!isListed) {
        isListed = true;
        tags.push({ field, icon: field.icon, id: field.id, name: field.label });
      }

      tags.push(toQueryTag(field, value));
    }
  }

  return tags;
}

/**
 * The hour of day, 0 to 23, an instant falls in within a zone.
 */
function readLocalHour(date: Date, timeZone: string): number {
  return Number(
    new Intl.DateTimeFormat("en-US", {
      hour: "numeric",
      hourCycle: "h23",
      timeZone,
    }).format(date),
  );
}

/**
 * One tag as a menu offers it, with its lead symbol.
 */
function toQueryTag(
  field: EventGroupField,
  value: FacetValueFieldsFragment,
): EventQueryTag {
  return {
    field,
    icon: createElement(TagLead, {
      icon: value.icon ?? undefined,
      id: value.id,
      label: `${field.label}${NAME_SEPARATOR}${value.name}`,
    }),
    id: value.id,
    name: value.name,
    value,
  };
}
