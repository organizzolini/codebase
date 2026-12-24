import { createElement, useCallback } from "react";

import { SORT_OPTIONS } from "../../../../../../../query-bar/query-string.constants";
import { defaultSort } from "../../../../../../../query-bar/query-string.utilities";
import { useEventFormat } from "../../../../hooks/use-event-format/use-event-format";
import { TagIcon } from "../../../tag-icon/tag-icon";
import { useEventQueryMenu } from "../use-event-query-menu/use-event-query-menu";
import { useEventQueryTags } from "../use-event-query-tags/use-event-query-tags";

import type { SortLevelInput } from "../../../../../../../../graphql/generated/operations";
import type { CalendarEventRecord } from "../../../../../../../calendar-frame/events-api.types";
import type {
  EventQueryItem,
  EventQuerySections,
  EventQueryTag,
  EventQueryValue,
  SortChoice,
} from "../../event-menu.types";
import type { UseEventQuerySortResult } from "./use-event-query-sort.types";

// 🧩 Hook

/**
 * Gives the Sort by choices of an event: its ordering tags, start, end and duration.
 */
export function useEventQuerySort(): UseEventQuerySortResult {
  // 🪝 Hooks
  const { buildTagItems } = useEventQueryTags();
  const { listEventTags } = useEventQueryMenu();
  const { formatDuration, formatEventStamp } = useEventFormat();

  // 🏗 Setup

  // 💪 Handlers
  const buildSortSections = useCallback(
    (
      event: Readonly<CalendarEventRecord>,
      query: Readonly<EventQueryValue>,
    ): EventQuerySections => {
      const sorts =
        query.sort === undefined || query.sort.length === 0
          ? defaultSort()
          : query.sort;
      const tokens = sorts.map((sort) => sort.field);
      const choice: SortChoice = {
        select: (token: string) => (): void => {
          const index = tokens.indexOf(token);

          query.onSortChange(
            index === -1
              ? toSorts([...tokens, token], sorts)
              : sorts.with(index, flip(sorts[index])),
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
          describe: (tag) => ({
            checked: choice.tokens.includes(tag.id),
            direction: choice.sorts[choice.tokens.indexOf(tag.id)]?.order,
            id: tag.id,
            onSelect: choice.select(tag.id),
          }),
          isEnabled: isTagSortable,
        }),
        timings: listTimingChoices(event, choice),
      };
    },
    [],
  );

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
      return formatEventStamp(
        key === "start" ? event.start : event.end,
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

    for (const { icon, name, slug } of SORT_OPTIONS) {
      const detail = describeTiming(event, slug);

      if (detail !== undefined) {
        items.push({
          checked: choice.tokens.includes(slug),
          detail,
          direction: choice.sorts[choice.tokens.indexOf(slug)]?.order,
          icon: createElement(TagIcon, { name: icon }),
          id: slug,
          label: name,
          onSelect: choice.select(slug),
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

/** The level ordering the other way. */
function flip(level: SortLevelInput | undefined): SortLevelInput {
  return {
    field: level?.field ?? "group",
    order: level?.order === "ASCENDING" ? "DESCENDING" : "ASCENDING",
  };
}

/**
 * Whether a sort ranks by the tag: its root with tags beneath, or a tag with some beneath it.
 */
function isTagSortable(tag: Readonly<EventQueryTag>): boolean {
  if (tag.value === undefined) {
    return tag.field.menus.isSortable && tag.field.levels.length > 0;
  }

  return tag.value.isSortable && tag.branch;
}

/** The sorts after a click: those still ticked keep their place and order, newly ticked ones follow, ascending. */
function toSorts(
  next: readonly string[],
  previous: readonly SortLevelInput[],
): SortLevelInput[] {
  const kept = previous.filter((sort) => next.includes(sort.field));
  const fields = new Set(kept.map((sort) => sort.field));

  for (const field of next) {
    if (!fields.has(field)) kept.push({ field, order: "ASCENDING" });
  }

  return kept;
}
