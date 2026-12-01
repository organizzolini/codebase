import { NAME_TINT_PERCENT } from "../../../../../calendar-table/components/table-name-cell/table-name-cell.constants";
import { getNameTint } from "../../../../../calendar-table/components/table-name-cell/table-name-cell.utilities";
import {
  groupCalendarEvents,
  isDefaultGrouping,
} from "../../../calendar-groups/calendar-groups.utilities";
import { getEventOutline } from "../calendar-group-list/calendar-group-list.utilities";

import type { EventGrouping } from "../../../../../../calendar-query/calendar-group-strip/components/event-group-model/event-groups.types";
import type {
  CalendarEventGroup,
  CalendarGroupSort,
} from "../../../calendar-groups/calendar-groups.types";
import type { SubGroups } from "./calendar-open-groups.types";
import type { CSSProperties } from "react";

// 🌎 Public Functions

/**
 * The classes of a card: closed, a pill; open, a box that is the width of its row, or inside another card flows inline and wraps with the rest.
 */
export function getCardClassName(isOpen: boolean, nested: boolean): string {
  if (!isOpen) {
    return "max-w-full min-w-0";
  }

  return `flex min-w-0 flex-col gap-1 rounded-md border p-1 ${nested ? "max-w-full min-w-[min(14rem,100%)] flex-auto" : "w-full"}`;
}

/**
 * The tint of an open card in its group's color, and the one neutral outline every card shares.
 */
export function getCardStyle(color: null | string): CSSProperties {
  return {
    ...getNameTint(color, NAME_TINT_PERCENT),
    ...getEventOutline(),
  };
}

/**
 * The ids open to start with: the one asked for, or none.
 */
export function getInitialOpen(id: string | undefined): Set<string> {
  return new Set<string>(id === undefined ? [] : [id]);
}

/**
 * The groups nested in a group: the next level that splits its events by a key; none for the default grouping.
 */
export function getSubGroups(
  group: CalendarEventGroup,
  options: Readonly<{
    colors: ReadonlyMap<string, string> | undefined;
    grouping: EventGrouping | undefined;
    level: number;
    sort: CalendarGroupSort;
  }>,
): SubGroups {
  const { colors, grouping, level, sort } = options;

  // The default grouping lists a level per depth beneath the roots; only a grouping the link names nests.
  if (grouping === undefined || isDefaultGrouping(grouping)) {
    return { groups: [], level };
  }

  for (let next = level + 1; next < grouping.length; next += 1) {
    const groups = groupCalendarEvents(group.events, {
      colors,
      grouping,
      level: next,
      ...sort,
    });

    // A level where no event has a key would be one "Other" group holding them all.
    if (groups.some((candidate) => candidate.key !== null)) {
      return { groups, level: next };
    }
  }

  return { groups: [], level };
}

/**
 * The open ids with one more opened, or closed again if it was open.
 */
export function toggleOpen(open: ReadonlySet<string>, id: string): Set<string> {
  const next = new Set(open);

  if (!next.delete(id)) {
    next.add(id);
  }

  return next;
}
