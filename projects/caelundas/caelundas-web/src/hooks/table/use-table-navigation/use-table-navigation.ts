import { useMemo } from "react";

import {
  getDayListing,
  getDayRange,
} from "../../../components/calendar-display/calendar-table/calendar-table.utilities";
import {
  addCalendarDays,
  formatCalendarDate,
  parseCalendarDate,
} from "../../../components/calendar-display/events-calendar/components/calendar-window/calendar-window.utilities";

import type { CalendarNavigation } from "../../../components/calendar-controls/calendar-navigation-group/calendar-navigation-group.types";
import type { CalendarEventRecord } from "../../../components/calendar-display/events-calendar/components/calendar-loader/calendar-records.types";
import type { UseTableNavigationResult } from "./use-table-navigation.types";

// 🧩 Hook

/**
 * Steps the table through its days, lists its events and opens or closes its groups.
 */
export function useTableNavigation(): UseTableNavigationResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    /**
     * What the toolbar calls on the table: the days it lists a period at a time, stepped forward or back, and today.
     */
    const createTableNavigation = (
      context: Readonly<{
        anchor: Date;
        dayCount: number;
        onDateChange: (date: Date) => void;
        timeZone: string;
      }>,
    ): CalendarNavigation => {
      const { anchor, dayCount, onDateChange, timeZone } = context;
      const range = getDayRange(
        formatCalendarDate(anchor, timeZone),
        timeZone,
        dayCount,
      );

      return {
        next: () => {
          onDateChange(
            parseCalendarDate(
              addCalendarDays(range.from, dayCount),
              new Date(),
            ),
          );
        },
        prev: () => {
          onDateChange(
            parseCalendarDate(
              addCalendarDays(range.from, -dayCount),
              new Date(),
            ),
          );
        },
        title: `${range.from} – ${addCalendarDays(range.through, -1)}`,
        today: () => {
          onDateChange(new Date());
        },
      };
    };
    /**
     * The events the table lists: those listed within the days from the anchor, in the data's zone.
     */
    const listTableEvents = (
      context: Readonly<{
        anchor: Date;
        dayCount: number;
        events: readonly CalendarEventRecord[];
        timeZone: string;
      }>,
    ): CalendarEventRecord[] => {
      const range = getDayRange(
        formatCalendarDate(context.anchor, context.timeZone),
        context.timeZone,
        context.dayCount,
      );
      const listed: CalendarEventRecord[] = [];

      // A loop rather than a filter callback, which would count as one more frame.
      for (const record of context.events) {
        if (getDayListing(record, range) !== null) {
          listed.push(record);
        }
      }

      return listed;
    };
    /**
     * The open groups with one more opened, or closed again if it was open.
     */
    const toggleExpanded = (
      expanded: ReadonlySet<string>,
      id: string,
    ): Set<string> => {
      const next = new Set(expanded);

      if (!next.delete(id)) {
        next.add(id);
      }

      return next;
    };

    return { createTableNavigation, listTableEvents, toggleExpanded };
  }, []);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
