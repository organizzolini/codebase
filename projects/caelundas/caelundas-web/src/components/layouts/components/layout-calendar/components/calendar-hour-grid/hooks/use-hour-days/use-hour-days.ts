import { useCallback, useMemo } from "react";

import { packTimedSegments } from "@codebase/presentation";

import { useOpenPlaces } from "../../../../../../../calendar-page/components/index-calendar/components/calendar-providers/hooks/use-open-places/use-open-places";
import { WEEK_DAYS } from "../../../../../../../calendar-page/components/index-calendar/hooks/use-calendar-days/calendar-days.constants";
import {
  addCalendarDays,
  formatCalendarDate,
  toEventDays,
  toSunday,
} from "../../../../../../../calendar-page/components/index-calendar/hooks/use-calendar-days/calendar-days.utilities";
import { useCalendarDays } from "../../../../../../../calendar-page/components/index-calendar/hooks/use-calendar-days/use-calendar-days";
import { MINUTES_PER_DAY } from "../../../../../../../calendar-page/components/index-calendar/hooks/use-event-format/calendar-format.constants";
import { useKeyedGroups } from "../../../../hooks/use-keyed-groups/use-keyed-groups";
import { MINUTE_MILLISECONDS } from "../../../../hooks/use-layout-calendar/hooks/use-week-edges/use-week-edges.constants";

import { LATEST_START, NO_EVENTS } from "./use-hour-days.constants";

import type { CalendarEventRecord } from "../../../../../../../calendar-frame/events-api.types";
import type { EventGroupNode } from "../../../../../../../query-bar/hooks/use-group-query/event-groups.types";
import type { HourColumn, HourDay } from "../../calendar-hour-grid.types";
import type {
  HourSegments,
  PlacedDay,
  UseHourDaysProperties,
  UseHourDaysResult,
} from "./use-hour-days.types";
import type {
  CalendarEvent,
  EventCalendarSegment,
} from "@codebase/presentation";

// 🧩 Hook

/**
 * Builds each day of the hour grid: whole, or divided into a column for each of its groups.
 */
export function useHourDays(
  properties: Readonly<UseHourDaysProperties>,
): UseHourDaysResult {
  const {
    blocks,
    days,
    events,
    isDivided,
    isStale = false,
    isWeek,
    pending,
    period,
    timeZone,
    view,
  } = properties;
  const [first, last] = days;
  const [firstShown, lastShown] = period;

  // 🪝 Hooks
  const { getZonedMidnight } = useCalendarDays();
  const { toKeyedGroups } = useKeyedGroups();
  const { toPlace } = useOpenPlaces();
  const placed = useMemo(
    () => placeEvents(events, { days: [first, last], isWeek, timeZone }),
    [events, first, isWeek, last, timeZone],
  );
  const blocksByDay = useMemo(
    () => placeBlocks(blocks, timeZone),
    [blocks, timeZone],
  );
  // A day's events are known once its week is read, and the period's with its page.
  const isUnread = useCallback(
    (day: string): boolean =>
      pending.has(toSunday(day)) &&
      (isStale || day < firstShown || day > lastShown),
    [firstShown, isStale, lastShown, pending],
  );

  // 🏗 Setup
  const drawn = useMemo(() => {
    const made: HourDay[] = [];

    // A loop rather than a mapping callback keeps the call stacks shallow.
    for (let day = first; day <= last; day = addCalendarDays(day, 1)) {
      const date = getZonedMidnight(day, timeZone);
      const { present, through } = placed.get(day) ?? NO_EVENTS;
      const segments = toSegments(blocksByDay.get(day) ?? [], date);
      const roots = toKeyedGroups(isDivided ? present : through, view);

      made.push({
        columns: isDivided
          ? divideDay(day, roots, segments)
          : [toColumn({ day, events: [], groups: [], segments })],
        date,
        day,
        // A divided day lists its events in its columns.
        groups: isUnread(day) ? null : isDivided ? [] : roots,
        place: toPlace("all-day", day),
      });
    }

    return made;
  }, [
    blocksByDay,
    first,
    getZonedMidnight,
    isDivided,
    isUnread,
    last,
    placed,
    timeZone,
    toKeyedGroups,
    toPlace,
    view,
  ]);
  const weeks = useMemo(() => {
    const made: UseHourDaysResult["weeks"][number][] = [];

    for (
      let sunday = first;
      isWeek && sunday <= last;
      sunday = addCalendarDays(sunday, WEEK_DAYS)
    ) {
      made.push({
        groups: isUnread(sunday)
          ? null
          : toKeyedGroups(placed.get(sunday)?.weekly ?? [], view),
        place: toPlace("week", sunday),
      });
    }

    return made;
  }, [first, isUnread, isWeek, last, placed, toKeyedGroups, toPlace, view]);

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { days: drawn, weeks };
}

// 🔏 Private Functions

/**
 * A day's columns, one for each innermost group, in order; a day of no groups is one.
 */
function divideDay(
  day: string,
  roots: readonly EventGroupNode[],
  segments: HourSegments,
): HourColumn[] {
  const columns: HourColumn[] = [];
  const paths = listPaths(roots);

  for (const [index, groups] of paths.entries()) {
    const own = new Map<string, EventCalendarSegment<CalendarEventRecord>>();
    const through: CalendarEventRecord[] = [];

    for (const event of groups.at(-1)?.events ?? []) {
      const segment = segments.get(event.id);

      if (segment === undefined) through.push(event);
      // An event of several groups is packed in each.
      else own.set(event.id, { ...segment });
    }

    columns.push({
      ...toColumn({ day, events: through, groups, segments: own }),
      isLast: index === paths.length - 1,
    });
  }

  return columns.length === 0
    ? [toColumn({ day, events: [], groups: [], segments })]
    : columns;
}

/**
 * Whether days run on both sides of others.
 */
function isThrough(
  [startDay, endDay]: readonly [string, string],
  [first, last]: readonly [string, string],
): boolean {
  return startDay < first && endDay > last;
}

/**
 * The way down to each innermost group, in order.
 */
function listPaths(roots: readonly EventGroupNode[]): EventGroupNode[][] {
  const paths: EventGroupNode[][] = [];
  const unread = roots.map((root) => [root]).toReversed();

  // A loop rather than recursion keeps the call stack flat however deep the grouping goes.
  for (let path = unread.pop(); path !== undefined; path = unread.pop()) {
    const children = path.at(-1)?.children ?? [];

    if (children.length === 0) paths.push(path);

    for (const child of children.toReversed()) unread.push([...path, child]);
  }

  return paths;
}

/**
 * The hours' blocks by the day each is on.
 */
function placeBlocks(
  blocks: readonly CalendarEvent<CalendarEventRecord>[],
  timeZone: string,
): Map<string, CalendarEvent<CalendarEventRecord>[]> {
  const byDay = new Map<string, CalendarEvent<CalendarEventRecord>[]>();

  for (const block of blocks) {
    // A date that is no time is on no day.
    if (!Number.isFinite(block.start.getTime())) continue;

    const day = formatCalendarDate(block.start, timeZone);
    const placed = byDay.get(day);

    if (placed === undefined) byDay.set(day, [block]);
    else placed.push(block);
  }

  return byDay;
}

/**
 * Places an event on each of its days, and apart, where a row draws them, one through a whole week.
 */
function placeEvent(
  event: CalendarEventRecord,
  byDay: ReadonlyMap<string, PlacedDay>,
  { isWeek, span }: Readonly<{ isWeek: boolean; span: [string, string] }>,
): void {
  for (const [day, placed] of byDay) {
    if (isWeek && isThrough(span, placed.week)) {
      placed.weekly.push(event);
      continue;
    }

    if (day >= span[0] && day <= span[1]) placed.present.push(event);
    if (isThrough(span, [day, day])) placed.through.push(event);
  }
}

/**
 * Each day drawn, with the events on it, through it and through its week.
 */
function placeEvents(
  events: readonly CalendarEventRecord[],
  {
    days: [first, last],
    isWeek,
    timeZone,
  }: Readonly<Pick<UseHourDaysProperties, "days" | "isWeek" | "timeZone">>,
): Map<string, PlacedDay> {
  const byDay = new Map<string, PlacedDay>();

  for (let day = first; day <= last; day = addCalendarDays(day, 1)) {
    const sunday = toSunday(day);

    byDay.set(day, {
      present: [],
      through: [],
      week: [sunday, addCalendarDays(sunday, WEEK_DAYS - 1)],
      weekly: [],
    });
  }

  for (const event of events) {
    if (Number.isFinite(event.end.getTime() - event.start.getTime())) {
      // The days are read here, not in each placing, which keeps the call stack shallow.
      placeEvent(event, byDay, { isWeek, span: toEventDays(event, timeZone) });
    }
  }

  return byDay;
}

/**
 * A column with its events packed side by side.
 */
function toColumn({
  day,
  events,
  groups,
  segments,
}: Readonly<
  Pick<HourColumn, "day" | "events" | "groups"> & {
    segments: HourSegments;
  }
>): HourColumn {
  // In the order they start, as the keyboard and a screen reader go through them.
  const packed = [...segments.values()].toSorted(
    (left, right) =>
      left.occurrence.start.getTime() - right.occurrence.start.getTime(),
  );
  let lanes = 1;

  packTimedSegments(packed);

  for (const { columnCount = 1 } of packed) {
    lanes = Math.max(lanes, columnCount);
  }

  return {
    day,
    events,
    groups,
    id: `${day}${groups.at(-1)?.id ?? ""}`,
    isLast: true,
    lanes,
    segments: packed,
  };
}

/**
 * A day's blocks as the event calendar draws them, each by its own event's id.
 */
function toSegments(
  blocks: readonly CalendarEvent<CalendarEventRecord>[],
  date: Date,
): HourSegments {
  const segments = new Map<string, EventCalendarSegment<CalendarEventRecord>>();
  const midnight = date.getTime();

  for (const block of blocks) {
    segments.set(block.data?.id ?? block.id, {
      continuesAfter: false,
      continuesBefore: false,
      day: date,
      // A day of 25 hours ends with the column, whose labels are of 24.
      endMin: Math.min(
        Math.trunc((block.end.getTime() - midnight) / MINUTE_MILLISECONDS),
        MINUTES_PER_DAY,
      ),
      isEnd: true,
      isStart: true,
      occurrence: {
        allDay: false,
        end: block.end,
        event: block,
        eventId: block.id,
        isRecurring: false,
        key: block.id,
        start: block.start,
      },
      startMin: Math.min(
        Math.trunc((block.start.getTime() - midnight) / MINUTE_MILLISECONDS),
        LATEST_START,
      ),
    });
  }

  return segments;
}
