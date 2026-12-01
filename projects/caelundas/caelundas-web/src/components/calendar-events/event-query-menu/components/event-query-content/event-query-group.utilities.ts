import { createElement } from "react";

import {
  toGroupingChange,
  toGroupValue,
} from "../../../../calendar-query/calendar-group-strip/calendar-group-strip.utilities";
import { getRootGrouping } from "../../../../calendar-query/calendar-group-strip/components/event-group-model/event-group-fields.utilities";
import {
  DERIVED_EDGES,
  DERIVED_GROUPS,
} from "../../../../calendar-query/calendar-group-strip/components/event-group-model/event-groups.constants";
import { TagIcon } from "../../../../calendar-query/tag-icon/tag-icon";
import {
  formatPeriodValue,
  listEventTags,
} from "../../event-query-menu.utilities";

import type { CalendarEventRecord } from "../../../../calendar-display/events-calendar/components/calendar-loader/calendar-records.types";
import type { EventGroupLevel } from "../../../../calendar-query/calendar-group-strip/components/event-group-model/event-groups.types";
import type {
  EventQueryItem,
  EventQuerySections,
  EventQueryValue,
} from "../../event-query-menu.types";

// 🌎 Public Functions

/**
 * The Group by choices of an event: each tag it has and each period of its start and end; one appends its level, or moves it to the end.
 */
export function buildGroupSections(
  event: Readonly<CalendarEventRecord>,
  query: Readonly<EventQueryValue>,
): EventQuerySections {
  const { fields, isDefaultGrouping, onGroupingChange } = query;
  // The default's menu ticks every tag root, so a change edits that list.
  const grouping = isDefaultGrouping ? getRootGrouping(fields) : query.grouping;
  const ticked = toGroupValue(grouping);
  const sections: EventQuerySections = { tags: [], timings: [] };
  const select = (id: string) => (): void => {
    // Without its level, the value is new again, so it is placed last.
    const without: EventGroupLevel[] = [];

    for (const level of grouping) {
      if (!toGroupValue([level]).includes(id)) {
        without.push(level);
      }
    }

    onGroupingChange(
      toGroupingChange([...ticked.filter((value) => value !== id), id], {
        fields,
        grouping: without,
        isDefaultGrouping,
      }),
    );
  };

  for (const tag of listEventTags(event, fields)) {
    const offered =
      tag.value === undefined
        ? tag.field.menus.isGroupable
        : tag.value.isGroupable !== false;

    if (offered) {
      sections.tags.push({
        checked: ticked.includes(tag.id),
        detail: tag.value === undefined ? undefined : tag.field.label,
        icon: tag.icon,
        id: tag.id,
        label: tag.name,
        onSelect: select(tag.id),
      });
    }
  }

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
