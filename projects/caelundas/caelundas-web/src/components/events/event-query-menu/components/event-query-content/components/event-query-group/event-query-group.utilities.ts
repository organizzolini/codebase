import { createElement } from "react";

import { getRootGrouping } from "../../../../../../querying/query-bar/components/group-strip/components/event-group-model/event-group-fields.utilities";
import {
  DERIVED_EDGES,
  DERIVED_GROUPS,
} from "../../../../../../querying/query-bar/components/group-strip/components/event-group-model/event-groups.constants";
import { listDescendantIds } from "../../../../../../querying/query-bar/components/group-strip/components/event-group-tags/event-group-tags.utilities";
import {
  toGroupingChange,
  toGroupValue,
} from "../../../../../../querying/query-bar/components/group-strip/group-strip.utilities";
import { TagIcon } from "../../../../../../tags/tag-icon/tag-icon";
import { formatPeriodValue } from "../../../../event-query-menu.utilities";
import { buildTagItems } from "../event-query-tags/event-query-tags.utilities";

import type { CalendarEventRecord } from "../../../../../../calendar/events-calendar/components/calendar-loader/calendar-records.types";
import type { EventGroupLevel } from "../../../../../../querying/query-bar/components/group-strip/components/event-group-model/event-groups.types";
import type {
  EventQueryItem,
  EventQuerySections,
  EventQueryTag,
  EventQueryValue,
} from "../../../../event-query-menu.types";

// 🌎 Public Functions

/**
 * The Group by choices of an event: its tags and periods, each appending or moving a level.
 */
export function buildGroupSections(
  event: Readonly<CalendarEventRecord>,
  query: Readonly<EventQueryValue>,
): EventQuerySections {
  const { fields, isDefaultGrouping, onGroupingChange } = query;
  // The default's menu ticks every tag root, so a change edits that list.
  const grouping = isDefaultGrouping ? getRootGrouping(fields) : query.grouping;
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
      count: countTag(tag, ticked),
      id: tag.id,
      onSelect: select(tag.id),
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
}

/**
 * A parent tag's count: how many of the tags beneath it are ticked over all of them; none without tags beneath.
 */
export function countTag(
  tag: Readonly<EventQueryTag>,
  ticked: readonly string[],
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
 * Whether a grouping takes the tag: its root or the tag itself is not kept out of the Group menu.
 */
export function isTagGroupable(tag: Readonly<EventQueryTag>): boolean {
  return tag.value === undefined
    ? tag.field.menus.isGroupable
    : tag.value.isGroupable;
}
