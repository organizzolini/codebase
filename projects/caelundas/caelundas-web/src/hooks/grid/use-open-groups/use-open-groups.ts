import { useMemo } from "react";

import { NAME_TINT_PERCENT } from "../../../components/calendar-display/calendar-table/components/table-name-cell/table-name-cell.constants";
import { useNameTint } from "../../colors/use-name-tint/use-name-tint";
import { useCalendarGroups } from "../use-calendar-groups/use-calendar-groups";
import { useDefaultGrouping } from "../use-default-grouping/use-default-grouping";
import { useEventOutline } from "../use-event-outline/use-event-outline";

import type { SubGroups } from "../../../components/calendar-display/events-calendar/components/calendar-group-chip/components/calendar-open-groups/calendar-open-groups.types";
import type {
  CalendarEventGroup,
  CalendarGroupSort,
} from "../../../components/calendar-display/events-calendar/components/calendar-groups/calendar-groups.types";
import type { EventGrouping } from "../../../components/calendar-query/calendar-group-strip/components/event-group-model/event-groups.types";
import type { UseOpenGroupsResult } from "./use-open-groups.types";
import type { CSSProperties } from "react";

// 🧩 Hook

/**
 * Styles and nests the cards of open groups.
 */
export function useOpenGroups(): UseOpenGroupsResult {
  // 🪝 Hooks
  const { isDefaultGrouping } = useDefaultGrouping();

  const { getNameTint } = useNameTint();

  const { groupCalendarEvents } = useCalendarGroups();
  const { getEventOutline } = useEventOutline();

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    const getCardClassName = (isOpen: boolean, nested: boolean): string => {
      if (!isOpen) {
        return "max-w-full min-w-0";
      }

      return `flex min-w-0 flex-col gap-1 rounded-md border p-1 ${nested ? "max-w-full min-w-[min(14rem,100%)] flex-auto" : "w-full"}`;
    };
    const getCardStyle = (color: null | string): CSSProperties => {
      return {
        ...getNameTint(color, NAME_TINT_PERCENT),
        ...getEventOutline(),
      };
    };
    /**
     * The ids open to start with: the one asked for, or none.
     */
    const getInitialOpen = (id: string | undefined): Set<string> => {
      return new Set<string>(id === undefined ? [] : [id]);
    };
    const getSubGroups = (
      group: CalendarEventGroup,
      options: Readonly<{
        colors: ReadonlyMap<string, string> | undefined;
        grouping: EventGrouping | undefined;
        level: number;
        sort: CalendarGroupSort;
      }>,
    ): SubGroups => {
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
    };
    const toggleOpen = (open: ReadonlySet<string>, id: string): Set<string> => {
      const next = new Set(open);

      if (!next.delete(id)) {
        next.add(id);
      }

      return next;
    };

    return {
      getCardClassName,
      getCardStyle,
      getInitialOpen,
      getSubGroups,
      toggleOpen,
    };
  }, [getEventOutline, groupCalendarEvents, getNameTint, isDefaultGrouping]);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
