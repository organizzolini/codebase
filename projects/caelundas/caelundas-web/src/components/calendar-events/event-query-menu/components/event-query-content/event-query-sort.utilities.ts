import { createElement } from "react";

import {
  formatDuration,
  formatEventStamp,
} from "../../../../calendar-display/events-calendar/components/calendar-format/calendar-format.utilities";
import {
  DEFAULT_SORTS,
  SORT_OPTIONS,
  TAG_SORT_PREFIX,
} from "../../../../calendar-query/calendar-sort-strip/calendar-sort-strip.constants";
import {
  flipSortAt,
  toSorts,
  toSortValue,
} from "../../../../calendar-query/calendar-sort-strip/calendar-sort-strip.utilities";
import { TagIcon } from "../../../../calendar-query/tag-icon/tag-icon";
import { getTagDepth, listEventTags } from "../../event-query-menu.utilities";

import type { CalendarEventRecord } from "../../../../calendar-display/events-calendar/components/calendar-loader/calendar-records.types";
import type {
  EventQueryItem,
  EventQuerySections,
  EventQueryTag,
  EventQueryValue,
  SortChoice,
} from "../../event-query-menu.types";

// 🔏 Private Functions

/**
 * The Sort by choices of an event: the tags it has that order others, and its start, end and duration; one sorts ascending, or flips a sort it is.
 */
export function buildSortSections(
  event: Readonly<CalendarEventRecord>,
  query: Readonly<EventQueryValue>,
): EventQuerySections {
  const sorts =
    query.sort === undefined || query.sort.length === 0
      ? DEFAULT_SORTS
      : query.sort;
  const tokens = toSortValue(sorts);
  const choice: SortChoice = {
    select: (token: string) => (): void => {
      const index = tokens.indexOf(token);

      query.onSortChange(
        index === -1
          ? toSorts([...tokens, token], sorts)
          : flipSortAt(sorts, index),
      );
    },
    sorts,
    tokens,
  };

  return {
    tags: listTagChoices(event, query, choice),
    timings: listTimingChoices(event, choice),
  };
}

/**
 * What a timing sort shows beside its name: the event's own start, end or duration.
 */
function describeTiming(
  event: Readonly<CalendarEventRecord>,
  key: string,
): string | undefined {
  if (key === "duration") {
    return formatDuration(event.durationMinutes);
  }

  if (key === "start" || key === "end") {
    return formatEventStamp(event[key], event.timezone);
  }

  return undefined;
}

/**
 * Whether the Sort menu offers the tag: its root with tags beneath, or a tag with some beneath it.
 */
function isTagSortable(tag: Readonly<EventQueryTag>): boolean {
  if (tag.value === undefined) {
    return tag.field.menus.isSortable && tag.field.levels.length > 0;
  }

  return tag.value.isSortable !== false && tag.branch;
}

/**
 * The tags of an event a sort can rank by: a root, or a tag with tags beneath it.
 */
function listTagChoices(
  event: Readonly<CalendarEventRecord>,
  query: Readonly<EventQueryValue>,
  choice: Readonly<SortChoice>,
): EventQueryItem[] {
  const items: EventQueryItem[] = [];

  for (const tag of listEventTags(event, query.fields)) {
    const token = `${TAG_SORT_PREFIX}${tag.id}`;

    if (isTagSortable(tag)) {
      items.push({
        checked: choice.tokens.includes(token),
        depth: getTagDepth(tag),
        direction: choice.sorts[choice.tokens.indexOf(token)]?.direction,
        icon: tag.icon,
        id: token,
        label: tag.name,
        onSelect: choice.select(token),
        root: tag.field.label,
      });
    }
  }

  return items;
}

// 🌎 Public Functions

/**
 * The start, end and duration of an event, each with its value.
 */
function listTimingChoices(
  event: Readonly<CalendarEventRecord>,
  choice: Readonly<SortChoice>,
): EventQueryItem[] {
  const items: EventQueryItem[] = [];

  for (const option of SORT_OPTIONS) {
    const detail = describeTiming(event, option.key);

    if (detail !== undefined) {
      items.push({
        checked: choice.tokens.includes(option.key),
        detail,
        direction: choice.sorts[choice.tokens.indexOf(option.key)]?.direction,
        icon: createElement(TagIcon, { name: option.icon }),
        id: option.key,
        label: option.label,
        onSelect: choice.select(option.key),
      });
    }
  }

  return items;
}
