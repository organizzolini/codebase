import { useMemo } from "react";

import { EVENT_COLOR_RULES } from "../../../components/calendar-display/events-calendar/components/calendar-colors/calendar-colors.constants";

import type { EventColorRule } from "../../../components/calendar-display/events-calendar/components/calendar-colors/calendar-colors.types";
import type { CalendarEventRecord } from "../../../components/calendar-display/events-calendar/components/calendar-loader/calendar-records.types";
import type { UseEventColorsResult } from "./use-event-colors.types";

// 🧩 Hook

/**
 * Colors events by the kind their tags fall under.
 */
export function useEventColors(): UseEventColorsResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    const getEventKind = (
      event: CalendarEventRecord,
    ): EventColorRule | null => {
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
    };
    const getEventColor = (event: CalendarEventRecord): null | string => {
      return getEventKind(event)?.color ?? null;
    };
    const colorEvents = (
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
    };

    return { colorEvents, getEventColor, getEventKind };
  }, []);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
