import { EVENT_COLOR_RULES } from "../../../components/querying/query-bar/components/query-data/components/data-colors/calendar-colors.constants";

import type { EventColorRule } from "../../../components/querying/query-bar/components/query-data/components/data-colors/calendar-colors.types";
import type { CalendarEventRecord } from "../../../components/querying/query-bar/components/query-data/components/data-loader/calendar-records.types";
import type { UseCalendarColorsResult } from "./use-calendar-colors.types";

// 🧩 Hook

/**
 * Gives the calendar colors functions.
 */
export function useCalendarColors(): UseCalendarColorsResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { colorEvents, getEventColor, getEventKind };
}

// 🔏 Private Functions

/**
 * Draws each event in the color `colorOf` gives it, or in none when colors are off so layouts use their default.
 */
function colorEvents(
  events: readonly CalendarEventRecord[],
  enabled: boolean,
  colorOf: (event: CalendarEventRecord) => null | string = getEventColor,
): CalendarEventRecord[] {
  const colored: CalendarEventRecord[] = [];

  // A loop rather than a mapping callback keeps the call stacks shallow.
  for (const event of events) {
    colored.push({ ...event, color: enabled ? colorOf(event) : null });
  }

  return colored;
}

/**
 * The color of an event's kind: that of its kind's rule, or none when it has no kind.
 */
function getEventColor(event: CalendarEventRecord): null | string {
  return getEventKind(event)?.color ?? null;
}

/**
 * The kind of an event: the most specific rule any of its tags falls under,
 * or none when no rule does.
 */
function getEventKind(event: CalendarEventRecord): EventColorRule | null {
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
}
