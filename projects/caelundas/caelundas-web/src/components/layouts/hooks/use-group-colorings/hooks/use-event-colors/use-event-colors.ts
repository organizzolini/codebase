import { useCallback } from "react";

import { EVENT_COLOR_RULES } from "../../calendar-colors.constants";

import type { CalendarEventRecord } from "../../../../../calendar-frame/events-api.types";
import type { EventColorRule } from "../../calendar-colors.types";
import type { UseEventColorsResult } from "./use-event-colors.types";

// 🧩 Hook

/**
 * Finds each event's kind and kind color, and colors the events, or leaves them uncolored when colors are off.
 */
export function useEventColors(): UseEventColorsResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers
  /**
   * An event's kind: the last rule its attributes match, else none.
   */
  const getEventKind = useCallback(
    (event: CalendarEventRecord): EventColorRule | null => {
      const ids = new Set<string | undefined>();

      for (const attribute of event.attributes) {
        ids.add(attribute.id);
        ids.add(attribute.path.split("_", 1)[0]);
      }

      let kind: EventColorRule | null = null;

      for (const rule of EVENT_COLOR_RULES) {
        if (
          ids.has(rule.path) &&
          (rule.without === undefined || !ids.has(rule.without))
        ) {
          kind = rule;
        }
      }

      return kind;
    },
    [],
  );

  /**
   * An event's kind color, or none when it has no kind.
   */
  const getEventColor = useCallback(
    (event: CalendarEventRecord): null | string =>
      getEventKind(event)?.color ?? null,
    [getEventKind],
  );

  /**
   * Colors each event by `colorOf`; none when off, so layouts default.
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
