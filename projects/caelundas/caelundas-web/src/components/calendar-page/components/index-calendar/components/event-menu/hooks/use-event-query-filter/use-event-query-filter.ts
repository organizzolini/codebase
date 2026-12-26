import { createElement } from "react";

import { AttributeIcon } from "../../../attribute-icon/attribute-icon";
import { useEventQueryAttributes } from "../use-event-query-attributes/use-event-query-attributes";
import { useEventQueryMenu } from "../use-event-query-menu/use-event-query-menu";

import { useEventQueryFilterRules } from "./hooks/use-event-query-filter-rules/use-event-query-filter-rules";
import { useTimingPicks } from "./hooks/use-timing-picks/use-timing-picks";

import type { CalendarEventRecord } from "../../../../../../../calendar-frame/events-api.types";
import type {
  EventQueryAttribute,
  EventQueryItem,
  EventQueryPick,
  EventQuerySections,
  EventQueryValue,
} from "../../event-menu.types";
import type { UseEventQueryFilterResult } from "./use-event-query-filter.types";

// 🧩 Hook

/**
 * Builds an event's Filter by choices from its attributes and timings, and says which attributes can be filtered.
 */
export function useEventQueryFilter(): UseEventQueryFilterResult {
  // 🪝 Hooks
  const { listTimingPicks } = useTimingPicks();
  const { listEventAttributes } = useEventQueryMenu();
  const { buildAttributeItems } = useEventQueryAttributes();
  const { isPickOn, togglePick } = useEventQueryFilterRules();

  // 🏗 Setup

  // 💪 Handlers
  /**
   * The Filter by choices of an event: its attributes and timings, each adding, merging or removing a rule.
   */
  function buildFilterSections(
    event: Readonly<CalendarEventRecord>,
    query: Readonly<EventQueryValue>,
  ): EventQuerySections {
    const { filter, onFilterChange } = query;
    const picks = new Map<string, EventQueryPick>();

    const sections: EventQuerySections = {
      attributes: buildAttributeItems(
        listEventAttributes(event, query.fields),
        {
          describe: (attribute) => {
            const pick = toAttributePick(attribute);
            picks.set(attribute.id, pick);

            return {
              checked: isPickOn(filter, pick),
              id: attribute.id,
              onSelect: () => {
                onFilterChange(togglePick(filter, pick));
              },
            };
          },
          isEnabled: isAttributeFilterable,
        },
      ),
      timings: [],
    };

    for (const timing of listTimingPicks(event)) {
      const item: EventQueryItem = {
        checked: isPickOn(filter, timing.pick),
        detail: timing.detail,
        icon: createElement(AttributeIcon, { name: timing.icon }),
        id: timing.id,
        label: timing.label,
        onSelect: () => {
          onFilterChange(togglePick(filter, timing.pick));
        },
      };

      sections.timings.push(item);
    }

    return sections;
  }

  // ♻️ Lifecycle

  // 🎁 Result
  return { buildFilterSections, isAttributeFilterable };
}

// 🔏 Private Functions

/**
 * Whether a filter takes the attribute: the menu offers the field or value.
 */
function isAttributeFilterable(
  attribute: Readonly<EventQueryAttribute>,
): boolean {
  return attribute.value === undefined
    ? attribute.field.menus.isFilterable
    : attribute.value.isFilterable;
}

/**
 * The rule that adds the attribute to its field's values.
 */
function toAttributePick(
  attribute: Readonly<EventQueryAttribute>,
): EventQueryPick {
  return {
    fieldId: attribute.field.id,
    multi: true,
    operator: "IS_ANY_OF",
    values: [attribute.id],
  };
}
