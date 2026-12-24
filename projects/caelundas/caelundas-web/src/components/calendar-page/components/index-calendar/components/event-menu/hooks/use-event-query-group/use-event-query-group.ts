import { createElement, useCallback } from "react";

import { isOfferedGroup } from "../../../../../../../query-bar/hooks/use-group-query/event-group-layouts.utilities";
import {
  DERIVED_EDGES,
  DERIVED_GROUPS,
} from "../../../../../../../query-bar/hooks/use-group-query/event-groups.constants";
import { TagIcon } from "../../../tag-icon/tag-icon";
import { useEventGroupTags } from "../use-event-group-tags/use-event-group-tags";
import { useEventQueryMenu } from "../use-event-query-menu/use-event-query-menu";
import { useEventQueryTags } from "../use-event-query-tags/use-event-query-tags";

import {
  addPick,
  expandLevel,
  moveToEnd,
  removePick,
  toLinkGrouping,
  toRootGrouping,
} from "./use-event-query-group.utilities";

import type {
  CalendarEventRecord,
  EventGrouping,
} from "../../../../../../../calendar-frame/events-api.types";
import type { DerivedGroupDefinition } from "../../../../../../../query-bar/hooks/use-group-query/event-groups.types";
import type {
  EventQueryItem,
  EventQuerySections,
  EventQueryTag,
  EventQueryValue,
} from "../../event-menu.types";
import type { UseEventGroupTagsResult } from "../use-event-group-tags/use-event-group-tags.types";
import type { UseEventQueryGroupResult } from "./use-event-query-group.types";

// 🧩 Hook

/**
 * Gives the Group by choices of an event: its tags and periods, each appending or moving a level.
 */
export function useEventQueryGroup(): UseEventQueryGroupResult {
  // 🪝 Hooks
  const { buildTagItems } = useEventQueryTags();
  const { formatPeriodValue, listEventTags } = useEventQueryMenu();
  const { listChildTags, listDescendantIds } = useEventGroupTags();

  // 🏗 Setup

  // 💪 Handlers
  const buildGroupSections = useCallback(
    (
      event: Readonly<CalendarEventRecord>,
      query: Readonly<EventQueryValue>,
    ): EventQuerySections => {
      const { fields, isDefaultGrouping, layout, onGroupingChange } = query;
      const context = { fields, listChildTags };
      // The default ticks, and a change edits, the tags beneath each root.
      const grouping = isDefaultGrouping
        ? toRootGrouping(fields).map((level) => expandLevel(level, context))
        : query.grouping;
      const ticked = grouping.flat();
      const write = (next: EventGrouping): void => {
        onGroupingChange(toLinkGrouping(next, fields));
      };
      const sections: EventQuerySections = {
        onTagsChange: (changes) => {
          let next = grouping;

          for (const change of changes) {
            next = (change.checked ? addPick : removePick)(
              next,
              change.id,
              context,
            );
          }

          write(next);
        },
        tags: [],
        timings: [],
      };
      const select = (id: string) => (): void => {
        write(moveToEnd(grouping, id, context));
      };
      sections.tags = buildTagItems(listEventTags(event, fields), {
        describe: (tag) => ({
          checked: ticked.includes(tag.id),
          count: countTag(tag, ticked, listDescendantIds),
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
    [listChildTags, listDescendantIds],
  );

  // ♻️ Lifecycle

  // 🎁 Result
  return { buildGroupSections };
}

// 🔏 Private Functions

/**
 * A parent tag's count: how many of the tags beneath it are ticked over all of them; none without tags beneath.
 */
function countTag(
  tag: Readonly<EventQueryTag>,
  ticked: readonly string[],
  listDescendantIds: UseEventGroupTagsResult["listDescendantIds"],
): EventQueryItem["count"] {
  const below = listDescendantIds(tag.field.values, tag.value?.path ?? "");

  return below.length === 0
    ? undefined
    : {
        picked: below.filter((id) => ticked.includes(id)).length,
        total: below.length,
      };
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
 * Whether a grouping takes the tag: its root or the tag itself is not kept out of the Group menu.
 */
function isTagGroupable(tag: Readonly<EventQueryTag>): boolean {
  return tag.value === undefined
    ? tag.field.menus.isGroupable
    : tag.value.isGroupable;
}
