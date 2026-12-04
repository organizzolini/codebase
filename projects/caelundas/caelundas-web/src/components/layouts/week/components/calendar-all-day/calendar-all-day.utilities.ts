import { NEXT_ALL_DAY_MODE } from "./calendar-all-day.constants";

import type { CalendarEventGroup } from "../../../../calendar/events-calendar/components/calendar-groups/calendar-groups.types";
import type { CalendarEventRecord } from "../../../../calendar/events-calendar/components/calendar-loader/calendar-records.types";
import type { AllDayMode } from "./calendar-all-day.types";
import type { EventCalendarSegment } from "@codebase/presentation";

// 🌎 Public Functions

/**
 * Names a span of days, `Dec 4`, `Dec 6 – 12` or `Nov 29 – Dec 5`, the month said once.
 */
export function formatSpanLabel(days: readonly string[]): string | undefined {
  const [first, ...rest] = days;

  if (first === undefined) {
    return undefined;
  }

  const last = rest.at(-1) ?? first;
  const [firstMonth, firstDay] = formatMonthAndDay(first);
  const [lastMonth, lastDay] = formatMonthAndDay(last);

  if (first === last) {
    return `${firstMonth} ${firstDay}`;
  }

  return firstMonth === lastMonth
    ? `${firstMonth} ${firstDay} – ${lastDay}`
    : `${firstMonth} ${firstDay} – ${lastMonth} ${lastDay}`;
}

/**
 * The events that run through each day of the section, by the day's start, each once and in order of start.
 */
export function getAllDayRecords(
  segments: readonly EventCalendarSegment<CalendarEventRecord>[],
): Map<number, CalendarEventRecord[]> {
  const byDay = new Map<number, CalendarEventRecord[]>();

  for (const segment of segments) {
    const record = segment.occurrence.event.data;

    if (record !== undefined) {
      const day = segment.day.getTime();

      byDay.set(day, [...(byDay.get(day) ?? []), record]);
    }
  }

  return byDay;
}

/**
 * How many chips fit the row's width: all, or as many as leave room for "+N".
 */
export function getFittingCount(
  widths: readonly number[],
  available: number,
  gaps: Readonly<{ gap: number; moreWidth: number }>,
): number {
  // A row with no width yet, as before it is laid out, hides nothing.
  if (available <= 0) {
    return widths.length;
  }

  let used = 0;

  for (const [index, width] of widths.entries()) {
    used += width + (index === 0 ? 0 : gaps.gap);
  }

  if (used <= available) {
    return widths.length;
  }

  let count = 0;
  let taken = 0;

  for (const width of widths) {
    const next = taken + width + (count === 0 ? 0 : gaps.gap);

    if (next + gaps.gap + gaps.moreWidth > available) {
      break;
    }

    taken = next;
    count += 1;
  }

  return count;
}

/**
 * The state after this one, wrapping from every event back to the slim row.
 */
export function getNextAllDayMode(mode: AllDayMode): AllDayMode {
  return NEXT_ALL_DAY_MODE[mode];
}

/**
 * Reads a link value as a state: `c` and `e` name the ends, anything else the groups.
 */
export function parseAllDayMode(value: unknown): AllDayMode | undefined {
  if (value === "c") {
    return "contracted";
  }

  return value === "e" ? "expanded" : undefined;
}

/**
 * A day's groups as chips in the slim row, and as cards opened from it.
 */
export function partitionGroups(
  groups: readonly CalendarEventGroup[],
  open: ReadonlySet<string>,
): {
  closed: CalendarEventGroup[];
  opened: CalendarEventGroup[];
} {
  const closed: CalendarEventGroup[] = [];
  const opened: CalendarEventGroup[] = [];

  // A loop rather than filter callbacks keeps the call stack shallow.
  for (const group of groups) {
    (open.has(group.id) ? opened : closed).push(group);
  }

  return { closed, opened };
}

/**
 * Writes a state as the link's value: the groups are the default, so none.
 */
export function toAllDaySearch(mode: AllDayMode): "c" | "e" | undefined {
  if (mode === "contracted") {
    return "c";
  }

  return mode === "expanded" ? "e" : undefined;
}

// 🔏 Private Functions

/** A day's short month and its day of the month. */
function formatMonthAndDay(day: string): [string, string] {
  const date = new Date(`${day}T12:00:00.000Z`);

  return [
    date.toLocaleDateString("en-US", { month: "short", timeZone: "UTC" }),
    String(date.getUTCDate()),
  ];
}
