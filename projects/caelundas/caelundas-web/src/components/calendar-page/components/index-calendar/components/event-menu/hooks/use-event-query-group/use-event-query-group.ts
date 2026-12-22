import { createElement, useCallback } from "react";

import { OPEN_EDGE_LABEL } from "../../../../../../../calendar-frame/events-api.constants";
import { isOfferedGroup } from "../../../../../../../query-bar/components/group-strip/hooks/use-group-query/event-group-layouts.utilities";
import {
  DERIVED_EDGES,
  DERIVED_GROUPS,
} from "../../../../../../../query-bar/components/group-strip/hooks/use-group-query/event-groups.constants";
import { useEventGroupFields } from "../../../../../../../query-bar/components/group-strip/hooks/use-group-strip/hooks/use-event-group-fields/use-event-group-fields";
import { useGroupStripChange } from "../../../../../../../query-bar/components/group-strip/hooks/use-group-strip/hooks/use-group-strip-replace/hooks/use-group-strip-change/use-group-strip-change";
import { useGroupLevels } from "../../../../../../../query-bar/hooks/use-group-levels/use-group-levels";
import { TagIcon } from "../../../tag-icon/tag-icon";
import { useEventGroupTags } from "../use-event-group-tags/use-event-group-tags";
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
  const { getRootGrouping } = useEventGroupFields();
  const { listDescendantIds } = useEventGroupTags();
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
      // The default's menu ticks every tag root, so a change edits that list.
      const grouping = isDefaultGrouping
        ? getRootGrouping(fields)
        : query.grouping;
      const ticked = toGroupValue(grouping, fields);
      const sections: EventQuerySections = {
        onTagsChange: (changes) => {
          const next = new Set(ticked);

          for (const change of changes) {
            if (change.checked) {
              next.add(change.id);
            } else {
              next.delete(change.id);
            }
          }

          onGroupingChange(toGroupingChange([...next], { fields, grouping }));
        },
        tags: [],
        timings: [],
      };
      const select = (id: string) => (): void => {
        // Without its level, the value is new again, so it is placed last.
        const without: EventGroupLevelInput[] = [];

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
    [getRootGrouping, listDescendantIds, toGroupingChange, toGroupValue],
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
  const first =
    event.start === null
      ? OPEN_EDGE_LABEL
      : formatPeriodValue(event.start, event.timezone, group.period);
  const final =
    event.end === null
      ? OPEN_EDGE_LABEL
      : formatPeriodValue(event.end, event.timezone, group.period);

  if (group.edge !== "during") {
    return group.edge === "start" ? first : final;
  }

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
