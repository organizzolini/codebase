import { createElement } from "react";

import {
  NAME_SEPARATOR,
  OPEN_EDGE_LABEL,
  OPEN_EDGE_TIMES,
  PATH_SEPARATOR,
} from "../../../../../../../calendar-frame/events-api.constants";
import { TAG_FIELD_PREFIX } from "../../../../../../../query-bar/components/filter-strip/hooks/use-filter-query/event-filters.constants";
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
 * Reads an event's tags and local time for the menu: its tag list and depths, and period, hour and weekday values.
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
    getTagDepth,
    listEventTags,
    readLocalHour,
    readLocalWeekday,
  };
}

// 🔏 Private Functions

/**
 * Adds the tags above the one at an index, those whose depth steps down toward the root.
 */
function addTagsAbove(
  values: readonly FacetValueFieldsFragment[],
  index: number,
  ids: Set<string>,
): void {
  let depth = values[index]?.depth ?? 0;

  for (let above = index - 1; above >= 0; above -= 1) {
    const value = values[above];

    if (value !== undefined && value.depth < depth) {
      ids.add(value.id);
      depth = value.depth;
    }
  }
}

/**
 * The ids of a field's tags the event carries, with the tags above them, or nothing when the event has none of the field.
 */
function collectFieldTagIds(
  event: Readonly<CalendarEventRecord>,
  field: Readonly<EventGroupField>,
): Set<string> | undefined {
  let ids: Set<string> | undefined;

  // Loops rather than callbacks keep the call stacks shallow.
  for (const tag of event.tags) {
    const [root = "", ...beneath] = tag.path.split(PATH_SEPARATOR);

    if (root === field.id.slice(TAG_FIELD_PREFIX.length)) {
      ids ??= new Set<string>();

      const path = beneath.join(PATH_SEPARATOR);
      const index = findValueIndex(field.values, tag.id, path);

      if (index !== -1) {
        ids.add(tag.id);
        addTagsAbove(field.values, index, ids);
      }
    }
  }

  return ids;
}

/**
 * Where a tag sits among a field's values, by id and path; -1 when it is not there.
 */
function findValueIndex(
  values: readonly FacetValueFieldsFragment[],
  id: string,
  path: string,
): number {
  // A loop rather than a callback keeps the call stack shallow.
  for (const [index, value] of values.entries()) {
    if (value.id === id && value.path === path) {
      return index;
    }
  }

  return -1;
}

/**
 * How far beneath its tag root a tag sits; 0 for the root itself.
 */
function getTagDepth(tag: Readonly<EventQueryTag>): number {
  return tag.depth ?? tag.value?.depth ?? 0;
}

/**
 * The tags an event carries and those above them, each tag root first and its tags in tree order.
 */
function listEventTags(
  event: Readonly<CalendarEventRecord>,
  fields: readonly EventGroupField[],
): EventQueryTag[] {
  const tags: EventQueryTag[] = [];

  for (const field of fields) {
    const ids = field.id.startsWith(TAG_FIELD_PREFIX)
      ? collectFieldTagIds(event, field)
      : undefined;

    if (ids === undefined) {
      continue;
    }

    tags.push({
      branch: field.levels.length > 0,
      field,
      icon: field.icon,
      id: field.id,
      name: field.label,
    });

    // A tag under several parents is listed once.
    for (const value of field.values) {
      if (ids.delete(value.id)) {
        tags.push(toQueryTag(field, value));
      }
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
    branch: field.nodes.some((node) => node.id === value.id),
    field,
    icon: createElement(TagLead, {
      icon: value.icon ?? undefined,
      id: value.id,
      label: value.names.join(NAME_SEPARATOR),
    }),
    id: value.id,
    name: value.name,
    value,
  };
}
