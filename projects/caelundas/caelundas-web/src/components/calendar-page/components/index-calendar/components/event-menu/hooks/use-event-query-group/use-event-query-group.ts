import { createElement, useCallback } from "react";

import { TAG_FIELD_PREFIX } from "../../../../../../../query-bar/components/filter-strip/hooks/use-filter-query/event-filters.constants";
import { isOfferedGroup } from "../../../../../../../query-bar/components/group-strip/hooks/use-group-query/event-group-layouts.utilities";
import {
  DERIVED_EDGES,
  DERIVED_GROUPS,
} from "../../../../../../../query-bar/components/group-strip/hooks/use-group-query/event-groups.constants";
import { useGroupStripChange } from "../../../../../../../query-bar/components/group-strip/hooks/use-group-strip/hooks/use-group-strip-replace/hooks/use-group-strip-change/use-group-strip-change";
import { getDefaultGrouping } from "../../../../../../../query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.utilities";
import { useGroupLevels } from "../../../../../../../query-bar/hooks/use-group-levels/use-group-levels";
import { TagIcon } from "../../../tag-icon/tag-icon";
import { useEventQueryMenu } from "../use-event-query-menu/use-event-query-menu";
import { useEventQueryTags } from "../use-event-query-tags/use-event-query-tags";

import type {
  CalendarEventRecord,
  EventGroupLevelInput,
} from "../../../../../../../calendar-frame/events-api.types";
import type { DerivedGroupDefinition } from "../../../../../../../query-bar/components/group-strip/hooks/use-group-query/event-groups.types";
import type {
  EventQueryItem,
  EventQuerySections,
  EventQueryTag,
  EventQueryValue,
} from "../../event-menu.types";
import type { UseEventQueryGroupResult } from "./use-event-query-group.types";

// 🧩 Hook

/**
 * Gives the Group by choices of an event: its tags and periods, each appending or moving a level.
 */
export function useEventQueryGroup(): UseEventQueryGroupResult {
  // 🪝 Hooks
  const { buildTagItems } = useEventQueryTags();
  const { formatPeriodValue, listEventTags } = useEventQueryMenu();
  const { toGroupingChange } = useGroupStripChange();
  const { toGroupValue } = useGroupLevels();

  // 🏗 Setup

  // 💪 Handlers
  const buildGroupSections = useCallback(
    (
      event: Readonly<CalendarEventRecord>,
      query: Readonly<EventQueryValue>,
    ): EventQuerySections => {
      const { fields, isDefaultGrouping, layout, onGroupingChange } = query;
      // The default's menu ticks its fields, so a change edits that list.
      const grouping = isDefaultGrouping
        ? getDefaultGrouping(fields)
        : query.grouping;
      const ticked = toGroupValue(grouping);
      const sections: EventQuerySections = {
        tags: [],
        timings: [],
      };
      const select = (id: string) => (): void => {
        // Without its level, the value is new again, so it is placed last.
        const without: EventGroupLevelInput[] = [];

        for (const level of grouping) {
          if (!toGroupValue([level]).includes(id)) {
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

      sections.tags = buildTagItems(listEventTags(event, fields), {
        describe: (tag) => {
          // A field's row is its key, as the Group menu's is.
          const id =
            tag.value === undefined
              ? tag.field.id.slice(TAG_FIELD_PREFIX.length)
              : tag.id;

          return {
            checked: ticked.includes(id),
            count: countTag(tag, ticked),
            id,
            onSelect: select(id),
          };
        },
        isEnabled: isTagGroupable,
      });

      for (const group of DERIVED_GROUPS) {
        if (!isOfferedGroup(group.id, layout)) {
          continue;
        }

        const item: EventQueryItem = {
          checked: ticked.includes(group.id),
          detail: detailDerivedGroup(event, group, formatPeriodValue),
          icon: createElement(TagIcon, { name: group.icon }),
          id: group.id,
          label: `${DERIVED_EDGES[group.edge].label} · ${group.periodLabel}`,
          onSelect: select(group.id),
        };

        sections.timings.push(item);
      }

      return sections;
    },
    [toGroupingChange, toGroupValue],
  );

  // ♻️ Lifecycle

  // 🎁 Result
  return { buildGroupSections };
}

// 🔏 Private Functions

/**
 * A field's count: how many of its values are ticked over all of them; none for a value.
 */
function countTag(
  tag: Readonly<EventQueryTag>,
  ticked: readonly string[],
): EventQueryItem["count"] {
  if (tag.value !== undefined) {
    return undefined;
  }

  let picked = 0;

  for (const value of tag.field.values) {
    picked += ticked.includes(value.id) ? 1 : 0;
  }

  return { picked, total: tag.field.values.length };
}

/**
 * A period's detail: its moment's period, or a During group's first and last covered.
 */
function detailDerivedGroup(
  event: Readonly<CalendarEventRecord>,
  group: Readonly<DerivedGroupDefinition>,
  formatPeriodValue: ReturnType<typeof useEventQueryMenu>["formatPeriodValue"],
): string {
  if (group.edge !== "during") {
    const moment = group.edge === "start" ? event.start : event.end;

    return formatPeriodValue(moment, event.timezone, group.period);
  }

  const first = formatPeriodValue(event.start, event.timezone, group.period);
  const final = formatPeriodValue(event.end, event.timezone, group.period);

  return first === final ? first : `${first} – ${final}`;
}

/**
 * Whether a grouping takes the tag: its field or value is not kept out of the Group menu.
 */
function isTagGroupable(tag: Readonly<EventQueryTag>): boolean {
  return tag.value === undefined
    ? tag.field.menus.isGroupable
    : tag.value.isGroupable;
}
