import { useCallback } from "react";

import { EVENT_COLOR_RULES } from "../../../components/querying/query-bar/components/query-data/components/data-colors/calendar-colors.constants";

import type { EventColorRule } from "../../../components/querying/query-bar/components/query-data/components/data-colors/calendar-colors.types";
import type { CalendarEventRecord } from "../../../components/querying/query-bar/components/query-data/components/data-loader/calendar-records.types";
import type { UseEventColorsResult } from "./use-event-colors.types";

// 🧩 Hook

/**
 * Gives the event colors functions.
 */
export function useEventColors(): UseEventColorsResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers
  /**
   * The kind of an event: the most specific rule any of its tags falls under,
   * or none when no rule does.
   */
  const getEventKind = useCallback(
    (event: CalendarEventRecord): EventColorRule | null => {
      let kind: EventColorRule | null = null;

      for (const tag of event.tags) {
        for (const rule of EVENT_COLOR_RULES) {
          if (
            rule.path.length > (kind?.path.length ?? -1) &&
            (tag.path === rule.path || tag.path.startsWith(`${rule.path} / `))
          ) {
            kind = rule;
          }
        }
      }

      return kind;
    },
    [],
  );

  /**
   * The color of an event's kind: that of its kind's rule, or none when it has no kind.
   */
  const getEventColor = useCallback(
    (event: CalendarEventRecord): null | string =>
      getEventKind(event)?.color ?? null,
    [getEventKind],
  );

  /**
   * Draws each event in the color `colorOf` gives it, or in none when colors are off so layouts use their default.
   */
  const colorEvents = useCallback(
    (
      events: readonly CalendarEventRecord[],
      enabled: boolean,
      colorOf: (event: CalendarEventRecord) => null | string = getEventColor,
    ): CalendarEventRecord[] => {
      const colored: CalendarEventRecord[] = [];

      // A loop rather than a mapping callback keeps the call stacks shallow.
      for (const event of events) {
        colored.push({ ...event, color: enabled ? colorOf(event) : null });
      }

      return colored;
    },
    [getEventColor],
  );

  // ♻️ Lifecycle

  // 🎁 Result
  return { colorEvents, getEventColor, getEventKind };
}
