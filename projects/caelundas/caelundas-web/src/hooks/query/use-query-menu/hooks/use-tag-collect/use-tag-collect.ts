import { createElement, useMemo } from "react";

import { TagLead } from "../../../../../components/calendar-events/tag-lead/tag-lead";

import type {
  CalendarEventRecord,
  EventFacetValue,
} from "../../../../../components/calendar-display/events-calendar/components/calendar-loader/calendar-records.types";
import type { EventQueryTag } from "../../../../../components/calendar-events/event-query-menu/event-query-menu.types";
import type { EventGroupField } from "../../../../../components/calendar-query/calendar-group-strip/components/event-group-model/event-groups.types";
import type { UseTagCollectResult } from "./use-tag-collect.types";

// 🧩 Hook

/**
 * Collects the tags of a field and wraps them for the query.
 */
export function useTagCollect(): UseTagCollectResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    /**
     * Adds the tags above the one at an index.
     */
    const addTagsAbove = (
      values: readonly EventFacetValue[],
      index: number,
      ids: Set<string>,
    ): void => {
      let depth = values[index]?.depth ?? 0;

      for (let above = index - 1; above >= 0; above -= 1) {
        const value = values[above];

        if (value !== undefined && value.depth < depth) {
          ids.add(value.id);
          depth = value.depth;
        }
      }
    };
    /**
     * The ids of a field's tags the event carries.
     */
    const collectFieldTagIds = (
      event: Readonly<CalendarEventRecord>,
      field: Readonly<EventGroupField>,
    ): Set<string> | undefined => {
      let ids: Set<string> | undefined;

      // Loops rather than callbacks keep the call stacks shallow.
      for (const tag of event.tags) {
        const [root = "", ...beneath] = tag.path.split(" / ");

        if (root === field.label) {
          ids ??= new Set<string>();

          const path = beneath.join(" / ");
          const index = field.values.findIndex(
            (value) => value.id === tag.id && value.path === path,
          );

          if (index !== -1) {
            ids.add(tag.id);
            addTagsAbove(field.values, index, ids);
          }
        }
      }

      return ids;
    };
    /**
     * One tag as a menu offers it, with its lead symbol.
     */
    const toQueryTag = (
      field: EventGroupField,
      value: EventFacetValue,
    ): EventQueryTag => {
      return {
        branch: field.nodes.some((node) => node.id === value.id),
        field,
        icon: createElement(TagLead, {
          icon: value.icon ?? undefined,
          id: value.id,
          label: value.name,
        }),
        id: value.id,
        name: value.name,
        value,
      };
    };

    return { collectFieldTagIds, toQueryTag };
  }, []);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
