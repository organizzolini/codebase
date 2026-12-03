import { createElement } from "react";

import { toSplitLevel } from "../../../../../../calendar-query/branch-split-button/branch-split-button.utilities";
import {
  toGroupingChange,
  toGroupValue,
} from "../../../../../../calendar-query/calendar-group-strip/calendar-group-strip.utilities";
import { listLeafIds } from "../../../../../../calendar-query/calendar-group-strip/components/event-group-model/components/event-group-tags/event-group-tags.utilities";
import { getRootGrouping } from "../../../../../../calendar-query/calendar-group-strip/components/event-group-model/event-group-fields.utilities";
import {
  DERIVED_EDGES,
  DERIVED_GROUPS,
} from "../../../../../../calendar-query/calendar-group-strip/components/event-group-model/event-groups.constants";
import { TagIcon } from "../../../../../../calendar-query/tag-icon/tag-icon";
import { formatPeriodValue } from "../../../../event-query-menu.utilities";
import { buildTagItems } from "../event-query-tags/event-query-tags.utilities";

import type { CalendarEventRecord } from "../../../../../../calendar-display/events-calendar/components/calendar-loader/calendar-records.types";
import type { EventGroupLevel } from "../../../../../../calendar-query/calendar-group-strip/components/event-group-model/event-groups.types";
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
}

/**
 * Whether a grouping takes the tag: its root or the tag itself is not kept out of the Group menu.
 */
export function isTagGroupable(tag: Readonly<EventQueryTag>): boolean {
  return tag.value === undefined
    ? tag.field.menus.isGroupable
    : tag.value.isGroupable !== false;
}

/**
 * A parent tag's split button: every leaf picked, or cleared when all are; none without leaves.
 */
export function splitTag(
  tag: Readonly<EventQueryTag>,
  ticked: readonly string[],
  apply: (next: string[]) => void,
): EventQueryItem["split"] {
  const leaves = listLeafIds(tag.field.values, tag.value?.path ?? "");

  if (leaves.length === 0) {
    return undefined;
  }

  const picked = leaves.filter((leaf) => ticked.includes(leaf)).length;
  const level = toSplitLevel(picked, leaves.length);

  return {
    level,
    onToggle: () => {
      apply(
        level === "all"
          ? ticked.filter((id) => !leaves.includes(id))
          : [...new Set([...ticked, ...leaves])],
      );
    },
    picked,
    total: leaves.length,
  };
}

// 🔏 Private Functions
