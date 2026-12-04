import { createElement, useMemo } from "react";

import { buildTagItems } from "../../../components/calendar-events/event-query-menu/components/event-query-content/components/event-query-tags/event-query-tags.utilities";
import { NUMERIC_TAG_NAME } from "../../../components/calendar-query/calendar-filters/components/event-filter-model/event-filter-fields.constants";
import { TAG_OPERATORS } from "../../../components/calendar-query/calendar-filters/components/event-filter-model/event-filters.constants";
import { TagIcon } from "../../../components/calendar-query/tag-icon/tag-icon";
import { useFilterPicks } from "../use-filter-picks/use-filter-picks";

import { useTimingPicks } from "./hooks/use-timing-picks/use-timing-picks";

import type { CalendarEventRecord } from "../../../components/calendar-display/events-calendar/components/calendar-loader/calendar-records.types";
import type {
  EventQueryItem,
  EventQueryPick,
  EventQuerySections,
  EventQueryTag,
  EventQueryValue,
} from "../../../components/calendar-events/event-query-menu/event-query-menu.types";
import type { UseFilterSectionsResult } from "./use-filter-sections.types";

// 🧩 Hook

/**
 * Builds the Filter by choices of an event.
 */
export function useFilterSections(): UseFilterSectionsResult {
  // 🪝 Hooks
  const { listTimingPicks } = useTimingPicks();

  const { isPickOn, togglePick } = useFilterPicks();

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    /**
     * The rule that adds the tag to its root's values.
     */
    const toTagPick = (tag: Readonly<EventQueryTag>): EventQueryPick => {
      return {
        fieldId: tag.field.id,
        multi: true,
        operator: TAG_OPERATORS.isAnyOf,
        value: tag.id,
      };
    };
    const isTagFilterable = (tag: Readonly<EventQueryTag>): boolean => {
      return (
        tag.value !== undefined &&
        tag.value.isFilterable !== false &&
        !tag.field.values.every((candidate) =>
          NUMERIC_TAG_NAME.test(candidate.name),
        )
      );
    };
    const buildFilterSections = (
      event: Readonly<CalendarEventRecord>,
      query: Readonly<EventQueryValue>,
    ): EventQuerySections => {
      const { filter, onFilterChange } = query;

      const sections: EventQuerySections = {
        tags: buildTagItems(event, query.fields, {
          describe: (tag) => {
            const pick = toTagPick(tag);

            return {
              checked: isPickOn(filter, pick),
              id: tag.id,
              onSelect: () => {
                onFilterChange(togglePick(filter, pick));
              },
            };
          },
          isEnabled: isTagFilterable,
        }),
        timings: [],
      };

      for (const timing of listTimingPicks(event)) {
        const item: EventQueryItem = {
          checked: isPickOn(filter, timing.pick),
          detail: timing.detail,
          icon: createElement(TagIcon, { name: timing.icon }),
          id: timing.id,
          label: timing.label,
          onSelect: () => {
            onFilterChange(togglePick(filter, timing.pick));
          },
        };

        sections.timings.push(item);
      }

      return sections;
    };

    return { buildFilterSections, isTagFilterable };
  }, [isPickOn, listTimingPicks, togglePick]);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
