import { createElement, useCallback } from "react";

import { isOfferedGroup } from "../../../../../../../query-bar/hooks/use-group-query/event-group-layouts.utilities";
import {
  DERIVED_EDGES,
  DERIVED_GROUPS,
} from "../../../../../../../query-bar/hooks/use-group-query/event-groups.constants";
import { defaultGroup } from "../../../../../../../query-bar/query-string.utilities";
import { TagIcon } from "../../../tag-icon/tag-icon";
import { useEventQueryMenu } from "../use-event-query-menu/use-event-query-menu";
import { useEventQueryTags } from "../use-event-query-tags/use-event-query-tags";

import { moveToEnd } from "./use-event-query-group.utilities";

import type { CalendarEventRecord } from "../../../../../../../calendar-frame/events-api.types";
import type { DerivedGroupDefinition } from "../../../../../../../query-bar/hooks/use-group-query/event-groups.types";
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

  // 🏗 Setup

  // 💪 Handlers
  const buildGroupSections = useCallback(
    (
      event: Readonly<CalendarEventRecord>,
      query: Readonly<EventQueryValue>,
    ): EventQuerySections => {
      const { fields, isDefaultGrouping, layout, onGroupingChange } = query;
      // The default ticks its fields, so a change edits that list.
      const grouping = isDefaultGrouping
        ? defaultGroup(fields)
        : query.grouping;
      const ticked = grouping.flat();
      const sections: EventQuerySections = {
        tags: [],
        timings: [],
      };
      const select = (id: string) => (): void => {
        onGroupingChange(moveToEnd(grouping, id, fields));
      };
      sections.tags = buildTagItems(listEventTags(event, fields), {
        describe: (tag) => ({
          checked: ticked.includes(tag.id),
          count: countTag(tag, ticked),
          id: tag.id,
          onSelect: select(tag.id),
        }),
        isEnabled: isTagGroupable,
      });

      for (const group of DERIVED_GROUPS) {
        const slug = group.id.replace("-", "_");

        if (!isOfferedGroup(slug, layout)) {
          continue;
        }

        const item: EventQueryItem = {
          checked: ticked.includes(slug),
          detail: detailDerivedGroup(event, group, formatPeriodValue),
          icon: createElement(TagIcon, { name: group.icon }),
          id: slug,
          label: `${DERIVED_EDGES[group.edge].label} · ${group.periodLabel}`,
          onSelect: select(slug),
        };

        sections.timings.push(item);
      }

      return sections;
    },
    [],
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
