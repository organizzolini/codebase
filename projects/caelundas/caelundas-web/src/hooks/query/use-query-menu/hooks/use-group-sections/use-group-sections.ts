import { createElement, useMemo } from "react";

import {
  DERIVED_EDGES,
  DERIVED_GROUPS,
} from "../../../../../components/calendar-query/calendar-group-strip/components/event-group-model/event-groups.constants";
import { TagIcon } from "../../../../../components/calendar-query/tag-icon/tag-icon";
import { useGroupFields } from "../../../use-event-groups/hooks/use-group-fields/use-group-fields";
import { useGroupTags } from "../../../use-event-groups/hooks/use-group-tags/use-group-tags";
import { useGroupStrip } from "../../../use-group-strip/use-group-strip";
import { useQueryMenu } from "../../use-query-menu";
import { useTagItems } from "../use-tag-items/use-tag-items";

import { useTagSplit } from "./hooks/use-tag-split/use-tag-split";

import type { CalendarEventRecord } from "../../../../../components/calendar-display/events-calendar/components/calendar-loader/calendar-records.types";
import type {
  EventQueryItem,
  EventQuerySections,
  EventQueryValue,
} from "../../../../../components/calendar-events/event-query-menu/event-query-menu.types";
import type { EventGroupLevel } from "../../../../../components/calendar-query/calendar-group-strip/components/event-group-model/event-groups.types";
import type { UseGroupSectionsResult } from "./use-group-sections.types";

// 🧩 Hook

/**
 * Builds the Group by choices of an event.
 */
export function useGroupSections(): UseGroupSectionsResult {
  // 🪝 Hooks

  const { toGroupingChange, toGroupValue } = useGroupStrip();

  const { listLeafIds } = useGroupTags();

  const { isTagGroupable, splitTag } = useTagSplit({ listLeafIds });

  const { getRootGrouping } = useGroupFields();

  const { formatPeriodValue } = useQueryMenu();

  const { buildTagItems } = useTagItems();

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    /**
     * The Group by choices of an event: its tags and periods.
     */
    const buildGroupSections = (
      event: Readonly<CalendarEventRecord>,
      query: Readonly<EventQueryValue>,
    ): EventQuerySections => {
      const { fields, isDefaultGrouping, onGroupingChange } = query;
      // The default's menu ticks every tag root, so a change edits that list.
      const grouping = isDefaultGrouping
        ? getRootGrouping(fields)
        : query.grouping;
      const ticked = toGroupValue(grouping, fields);
      const sections: EventQuerySections = { tags: [], timings: [] };
      const select = (id: string) => (): void => {
        // Without its level, the value is new again, so it is placed last.
        const without: EventGroupLevel[] = [];

        for (const level of grouping) {
          if (!toGroupValue([level], fields).includes(id)) {
            without.push(level);
          }
        }

        onGroupingChange(
          toGroupingChange([...ticked.filter((value) => value !== id), id], {
            fields,
            grouping: without,
          }),
        );
      };

      sections.tags = buildTagItems(event, fields, {
        describe: (tag) => ({
          checked: ticked.includes(tag.id),
          id: tag.id,
          onSelect: select(tag.id),
          split: splitTag(tag, ticked, (next) => {
            onGroupingChange(toGroupingChange(next, { fields, grouping }));
          }),
        }),
        isEnabled: isTagGroupable,
      });

      for (const group of DERIVED_GROUPS) {
        const moment = group.edge === "start" ? event.start : event.end;
        const item: EventQueryItem = {
          checked: ticked.includes(group.id),
          detail: formatPeriodValue(moment, event.timezone, group.period),
          icon: createElement(TagIcon, { name: group.icon }),
          id: group.id,
          label: `${DERIVED_EDGES[group.edge].label} · ${group.periodLabel}`,
          onSelect: select(group.id),
        };

        sections.timings.push(item);
      }

      return sections;
    };

    return { buildGroupSections, isTagGroupable, splitTag };
  }, [
    toGroupingChange,
    toGroupValue,
    listLeafIds,
    getRootGrouping,
    formatPeriodValue,
    buildTagItems,
    splitTag,
    isTagGroupable,
  ]);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
