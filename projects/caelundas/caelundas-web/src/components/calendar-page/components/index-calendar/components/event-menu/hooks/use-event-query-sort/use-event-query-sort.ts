import { createElement, useCallback } from "react";

import { listSortOptions } from "../../../../../../../query-bar/components/select-strip/select-strip.utilities";
import { defaultSort } from "../../../../../../../query-bar/query-string.utilities";
import { useEventFormat } from "../../../../hooks/use-event-format/use-event-format";
import { AttributeIcon } from "../../../attribute-icon/attribute-icon";
import { useEventQueryAttributes } from "../use-event-query-attributes/use-event-query-attributes";
import { useEventQueryMenu } from "../use-event-query-menu/use-event-query-menu";

import type { SortLevelInput } from "../../../../../../../../graphql/generated/operations";
import type { CalendarEventRecord } from "../../../../../../../calendar-frame/events-api.types";
import type {
  EventQueryAttribute,
  EventQueryItem,
  EventQuerySections,
  EventQueryValue,
  SortChoice,
} from "../../event-menu.types";
import type { UseEventQuerySortResult } from "./use-event-query-sort.types";

// 🧩 Hook

/**
 * Gives the Sort by choices of an event: its ordering attributes, start, end and duration.
 */
export function useEventQuerySort(): UseEventQuerySortResult {
  // 🪝 Hooks
  const { buildAttributeItems } = useEventQueryAttributes();
  const { listEventAttributes } = useEventQueryMenu();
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
        attributes: buildAttributeItems(
          listEventAttributes(event, query.fields),
          {
            describe: (attribute) => ({
              checked: choice.tokens.includes(attribute.id),
              direction:
                choice.sorts[choice.tokens.indexOf(attribute.id)]?.order,
              id: attribute.id,
              onSelect: choice.select(attribute.id),
            }),
            isEnabled: isAttributeSortable,
          },
        ),
        timings: listTimingChoices(event, query.fields, choice),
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
    fields: EventQueryValue["fields"],
    choice: Readonly<SortChoice>,
  ): EventQueryItem[] {
    const items: EventQueryItem[] = [];

    for (const { icon, name, slug } of listSortOptions(fields)) {
      const detail = describeTiming(event, slug);

      if (detail !== undefined) {
        items.push({
          checked: choice.tokens.includes(slug),
          detail,
          direction: choice.sorts[choice.tokens.indexOf(slug)]?.order,
          icon: createElement(AttributeIcon, { name: icon }),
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
 * Whether a sort ranks by the attribute: a field, never one of its values.
 */
function isAttributeSortable(
  attribute: Readonly<EventQueryAttribute>,
): boolean {
  return attribute.value === undefined
    ? attribute.field.menus.isSortable
    : attribute.value.isSortable;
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
