import { createElement } from "react";

import { NUMERIC_TAG_NAME } from "../../../../../query-bar/components/filter-strip/hooks/use-filter-query/event-filter-fields.constants";
import { TAG_OPERATORS } from "../../../../../query-bar/components/filter-strip/hooks/use-filter-query/event-filters.constants";
import { useEventQueryFilterRules } from "../../../../../query-bar/components/group-strip/hooks/use-group-query/hooks/use-group-rules/hooks/use-event-query-filter-rules/use-event-query-filter-rules";
import { TagIcon } from "../../../../../query-bar/components/tag-icon/tag-icon";
import { useEventQueryMenu } from "../use-event-query-menu/use-event-query-menu";
import { useEventQueryTags } from "../use-event-query-tags/use-event-query-tags";

import { useTimingPicks } from "./hooks/use-timing-picks/use-timing-picks";

import type { CalendarEventRecord } from "../../../../../layout-groups-provider/hooks/use-event-pages/hooks/use-page-readers/events-api.types";
import type {
  EventQueryItem,
  EventQueryPick,
  EventQuerySections,
  EventQueryTag,
  EventQueryValue,
} from "../../event-menu.types";
import type { UseEventQueryFilterResult } from "./use-event-query-filter.types";

// 🧩 Hook

/**
 * Builds an event's Filter by choices from its tags and timings, and says which tags can be filtered.
 */
export function useEventQueryFilter(): UseEventQueryFilterResult {
  // 🪝 Hooks
  const { listTimingPicks } = useTimingPicks();
  const { listEventTags } = useEventQueryMenu();
  const { buildTagItems } = useEventQueryTags();
  const { isPickOn, togglePick } = useEventQueryFilterRules();

  // 🏗 Setup

  // 💪 Handlers
  /**
   * The Filter by choices of an event: its tags and timings, each adding, merging or removing a rule.
   */
  function buildFilterSections(
    event: Readonly<CalendarEventRecord>,
    query: Readonly<EventQueryValue>,
  ): EventQuerySections {
    const { filter, onFilterChange } = query;
    const picks = new Map<string, EventQueryPick>();

    const sections: EventQuerySections = {
      onTagsChange: (changes) => {
        let next = filter;

        for (const change of changes) {
          const pick = picks.get(change.id);

          if (pick !== undefined && isPickOn(next, pick) !== change.checked) {
            next = togglePick(next, pick);
          }
        }

        onFilterChange(next);
      },
      tags: buildTagItems(listEventTags(event, query.fields), {
        describe: (tag) => {
          const pick = toTagPick(tag);
          picks.set(tag.id, pick);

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
  }

  // ♻️ Lifecycle

  // 🎁 Result
  return { buildFilterSections, isTagFilterable };
}

// 🔏 Private Functions

/**
 * Whether a filter takes the tag: one the event carries, the menu offers, and is no number.
 */
function isTagFilterable(tag: Readonly<EventQueryTag>): boolean {
  return (
    tag.value !== undefined &&
    tag.value.isFilterable &&
    !tag.field.values.every((candidate) =>
      NUMERIC_TAG_NAME.test(candidate.name),
    )
  );
}

/**
 * The rule that adds the tag to its root's values.
 */
function toTagPick(tag: Readonly<EventQueryTag>): EventQueryPick {
  return {
    fieldId: tag.field.id,
    multi: true,
    operator: TAG_OPERATORS.isAnyOf,
    value: tag.id,
  };
}
