import { createElement, useCallback } from "react";

import { TagIcon } from "../../../components/events/tag-icon/tag-icon";
import {
  DEFAULT_SORTS,
  SORT_OPTIONS,
  TAG_SORT_PREFIX,
} from "../../../components/querying/query-bar/components/sort-strip/sort-strip.constants";
import { useEventQueryMenu } from "../../filter-strip/use-event-query-menu/use-event-query-menu";
import { useEventQueryTags } from "../../filter-strip/use-event-query-tags/use-event-query-tags";
import { useCalendarFormat } from "../../query-data/use-calendar-format/use-calendar-format";
import { useSortLevels } from "../use-sort-strip/hooks/use-sort-levels/use-sort-levels";

import type {
  EventQueryItem,
  EventQuerySections,
  EventQueryTag,
  EventQueryValue,
  SortChoice,
} from "../../../components/events/event-query-menu/event-query-menu.types";
import type { CalendarEventRecord } from "../../../components/querying/query-bar/components/query-data/components/data-loader/calendar-records.types";
import type { QuerySortKey } from "../../../components/querying/query-bar/components/sort-strip/sort-strip.types";
import type { UseEventQuerySortResult } from "./use-event-query-sort.types";

// 🧩 Hook

/**
 * Gives the Sort by choices of an event: its ordering tags, start, end and duration.
 */
export function useEventQuerySort(): UseEventQuerySortResult {
  // 🪝 Hooks
  const { buildTagItems } = useEventQueryTags();
  const { listEventTags } = useEventQueryMenu();
  const { formatDuration, formatEventStamp } = useCalendarFormat();
  const { flipSortAt, toSorts, toSortValue } = useSortLevels();

  // 🏗 Setup

  // 💪 Handlers
  const buildSortSections = useCallback(
    (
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
        onTagsChange: (changes) => {
          const next = new Set(tokens);

          for (const change of changes) {
            if (change.checked) {
              next.add(change.id);
            } else {
              next.delete(change.id);
            }
          }

          query.onSortChange(toSorts([...next], sorts));
        },
        tags: buildTagItems(listEventTags(event, query.fields), {
          describe: (tag) => {
            const token = `${TAG_SORT_PREFIX}${tag.id}`;

            return {
              checked: choice.tokens.includes(token),
              direction:
                choice.sorts[choice.tokens.indexOf(token)]?.sortDirection ??
                undefined,
              id: token,
              onSelect: choice.select(token),
            };
          },
          isEnabled: isTagSortable,
        }),
        timings: listTimingChoices(event, choice),
      };
    },
    [flipSortAt, toSorts, toSortValue],
  );

  /**
   * What a timing sort shows beside its name: the event's own start, end or duration.
   */
  function describeTiming(
    event: Readonly<CalendarEventRecord>,
    key: QuerySortKey,
  ): string | undefined {
    if (key === "DURATION") {
      return formatDuration(event.durationMinutes);
    }

    if (key === "START" || key === "END") {
      return formatEventStamp(
        key === "START" ? event.start : event.end,
        event.timezone,
      );
    }

    return undefined;
  }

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
          direction:
            choice.sorts[choice.tokens.indexOf(option.key)]?.sortDirection ??
            undefined,
          icon: createElement(TagIcon, { name: option.icon }),
          id: option.key,
          label: option.label,
          onSelect: choice.select(option.key),
        });
      }
    }

    return items;
  }

  // ♻️ Lifecycle

  // 🎁 Result
  return { buildSortSections };
}

// 🔏 Private Functions

/**
 * Whether a sort ranks by the tag: its root with tags beneath, or a tag with some beneath it.
 */
function isTagSortable(tag: Readonly<EventQueryTag>): boolean {
  if (tag.value === undefined) {
    return tag.field.menus.isSortable && tag.field.levels.length > 0;
  }

  return tag.value.isSortable && tag.branch;
}
