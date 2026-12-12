import { NAME_TINT_PERCENT } from "../../../components/layouts/layout-database-table/components/table-name-cell/table-name-cell.constants";
import { useNameTint } from "../../layout-database/use-name-tint/use-name-tint";
import { useCalendarGroups } from "../../query-data/use-calendar-groups/use-calendar-groups";
import { useEventOutline } from "../use-event-outline/use-event-outline";

import type {
  CalendarEventGroup,
  CellGroupOrdering,
} from "../../../components/querying/query-bar/components/query-data/components/data-groups/calendar-groups.types";
import type { SubGroups } from "../../../components/querying/query-bar/components/query-data/components/data-groups/components/calendar-open-groups/calendar-open-groups.types";
import type { EventGroupLevelInput } from "../../../graphql/generated/operations";
import type { UseOpenGroupsResult } from "./use-open-groups.types";
import type { CSSProperties } from "react";

// 🧩 Hook

/**
 * Gives the open groups functions.
 */
export function useOpenGroups(): UseOpenGroupsResult {
  // 🪝 Hooks
  const { getNameTint } = useNameTint();
  const { groupCalendarEvents, isDefaultGrouping } = useCalendarGroups();
  const { getEventOutline } = useEventOutline();

  // 🏗 Setup

  // 💪 Handlers
  /**
   * The tint of an open card in its group's color, and the one neutral outline every card shares.
   */
  function getCardStyle(color: null | string): CSSProperties {
    return {
      ...getNameTint(color, NAME_TINT_PERCENT),
      ...getEventOutline(),
    };
  }

  /**
   * The groups nested in a group: the next level that splits its events by a key; none for the default grouping.
   */
  function getSubGroups(
    group: CalendarEventGroup,
    options: Readonly<{
      colors: ReadonlyMap<string, string> | undefined;
      grouping: readonly EventGroupLevelInput[] | undefined;
      level: number;
      sort: CellGroupOrdering;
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

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    getCardClassName,
    getCardStyle,
    getInitialOpen,
    getSubGroups,
    toggleOpen,
  };
}

// 🔏 Private Functions

/**
 * A card's classes: a pill when closed; open, a row-wide box, or inline inside another card.
 */
function getCardClassName(isOpen: boolean, nested: boolean): string {
  if (!isOpen) {
    return "max-w-full min-w-0";
  }

  return `flex min-w-0 flex-col gap-1 rounded-md border p-1 ${nested ? "w-fit max-w-full min-w-[min(14rem,100%)] flex-none" : "w-fit max-w-[min(100%,86rem)]"}`;
}

/**
 * The ids open to start with: the one asked for, or none.
 */
function getInitialOpen(id: string | undefined): Set<string> {
  return new Set<string>(id === undefined ? [] : [id]);
}

/**
 * The open ids with one more opened, or closed again if it was open.
 */
function toggleOpen(open: ReadonlySet<string>, id: string): Set<string> {
  const next = new Set(open);

  if (!next.delete(id)) {
    next.add(id);
  }

  return next;
}
