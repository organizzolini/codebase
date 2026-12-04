import { createElement, useMemo } from "react";

import {
  formatDuration,
  formatEventStamp,
} from "../../../../../components/calendar-display/events-calendar/components/calendar-format/calendar-format.utilities";
import {
  DEFAULT_SORTS,
  SORT_OPTIONS,
  TAG_SORT_PREFIX,
} from "../../../../../components/calendar-query/calendar-sort-strip/calendar-sort-strip.constants";
import {
  flipSortAt,
  toSorts,
  toSortValue,
} from "../../../../../components/calendar-query/calendar-sort-strip/calendar-sort-strip.utilities";
import { TagIcon } from "../../../../../components/calendar-query/tag-icon/tag-icon";
import { useTagItems } from "../use-tag-items/use-tag-items";

import type { CalendarEventRecord } from "../../../../../components/calendar-display/events-calendar/components/calendar-loader/calendar-records.types";
import type {
  EventQueryItem,
  EventQuerySections,
  EventQueryTag,
  EventQueryValue,
  SortChoice,
} from "../../../../../components/calendar-events/event-query-menu/event-query-menu.types";
import type { UseSortSectionsResult } from "./use-sort-sections.types";

// 🧩 Hook

/**
 * Builds the Sort by choices of an event.
 */
export function useSortSections(): UseSortSectionsResult {
  // 🪝 Hooks
  const { buildTagItems } = useTagItems();

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    /**
     * Whether a sort ranks by the tag: its root with tags beneath.
     */
    const isTagSortable = (tag: Readonly<EventQueryTag>): boolean => {
      if (tag.value === undefined) {
        return tag.field.menus.isSortable && tag.field.levels.length > 0;
      }

      return tag.value.isSortable !== false && tag.branch;
    };
    /**
     * What a timing sort shows beside its name: the event's own start.
     */
    const describeTiming = (
      event: Readonly<CalendarEventRecord>,
      key: string,
    ): string | undefined => {
      if (key === "duration") {
        return formatDuration(event.durationMinutes);
      }

      if (key === "start" || key === "end") {
        return formatEventStamp(event[key], event.timezone);
      }

      return undefined;
    };
    /**
     * The start, end and duration of an event, each with its value.
     */
    const listTimingChoices = (
      event: Readonly<CalendarEventRecord>,
      choice: Readonly<SortChoice>,
    ): EventQueryItem[] => {
      const items: EventQueryItem[] = [];

      for (const option of SORT_OPTIONS) {
        const detail = describeTiming(event, option.key);

        if (detail !== undefined) {
          items.push({
            checked: choice.tokens.includes(option.key),
            detail,
            direction:
              choice.sorts[choice.tokens.indexOf(option.key)]?.direction,
            icon: createElement(TagIcon, { name: option.icon }),
            id: option.key,
            label: option.label,
            onSelect: choice.select(option.key),
          });
        }
      }

      return items;
    };
    /**
     * The Sort by choices of an event: its ordering tags, start, end.
     */
    const buildSortSections = (
      event: Readonly<CalendarEventRecord>,
      query: Readonly<EventQueryValue>,
    ): EventQuerySections => {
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
        tags: buildTagItems(event, query.fields, {
          describe: (tag) => {
            const token = `${TAG_SORT_PREFIX}${tag.id}`;

            return {
              checked: choice.tokens.includes(token),
              direction: choice.sorts[choice.tokens.indexOf(token)]?.direction,
              id: token,
              onSelect: choice.select(token),
            };
          },
          isEnabled: isTagSortable,
        }),
        timings: listTimingChoices(event, choice),
      };
    };

    return { buildSortSections, isTagSortable };
  }, [buildTagItems]);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
