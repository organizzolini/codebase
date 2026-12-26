import { useCallback } from "react";

import { useOpenPlaces } from "../../../../../../../calendar-page/components/index-calendar/components/calendar-providers/hooks/use-open-places/use-open-places";
import { formatCalendarDate } from "../../../../../../../calendar-page/components/index-calendar/hooks/use-calendar-days/calendar-days.utilities";

import type {
  CalendarEventRecord,
  EventSpan,
  LoadedGroup,
} from "../../../../../../../calendar-frame/events-api.types";
import type { UseOpenPlacesResult } from "../../../../../../../calendar-page/components/index-calendar/components/calendar-providers/hooks/use-open-places/use-open-places.types";
import type {
  BandGroupsView,
  DayGroupsView,
} from "../../../../layout-calendar.types";
import type { PlacedGroupsView } from "../../../calendar-open-groups/calendar-open-groups.types";
import type { UseGridViewsResult } from "./use-grid-views.types";

// 🧩 Hook

/**
 * Says what the grid's bars and cells draw of the loaded groups.
 */
export function useGridViews(): UseGridViewsResult {
  // 🪝 Hooks
  const { toPlace } = useOpenPlaces();

  // 🏗 Setup
  const toBandView = useCallback(
    (view: Readonly<BandGroupsView>): PlacedGroupsView =>
      readBandView(view, toPlace),
    [toPlace],
  );

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { findSpanIndex, isCounted, toBandView, toCellView };
}

// 🔏 Private Functions

/**
 * How many events a group has on a day or in a month, none when the API did not count them.
 */
function countInPeriod(group: LoadedGroup, period: string): number {
  // A loop rather than `find` keeps the call stack shallow.
  for (const counted of group.periodCounts ?? []) {
    if (counted.period === period) {
      return counted.count;
    }
  }

  return 0;
}

/**
 * How many events of a group run through a span, none when the API was not asked for it.
 */
function countSpan(
  group: LoadedGroup,
  spans: readonly EventSpan[] | undefined,
  span: Readonly<EventSpan>,
): number {
  return group.spanCounts?.[findSpanIndex(spans, span)] ?? 0;
}

/**
 * Where a span is among those counted, or -1.
 */
function findSpanIndex(
  spans: readonly EventSpan[] | undefined,
  { first, last }: Readonly<EventSpan>,
): number {
  return (
    spans?.findIndex((span) => span.first === first && span.last === last) ?? -1
  );
}

/**
 * Whether the groups read counted every span wanted: another layout's tree may still be on screen.
 */
function isCounted(
  counted: readonly EventSpan[] | undefined,
  wanted: readonly EventSpan[],
): boolean {
  return wanted.every((span) => findSpanIndex(counted, span) !== -1);
}

/**
 * Whether an event is on a day, `2026-03-15`, or in a month, `2026-03`, as the zone has it.
 */
function isOnDay(
  event: CalendarEventRecord,
  day: string,
  timeZone: string,
): boolean {
  return (
    formatCalendarDate(event.start, timeZone).slice(0, day.length) <= day &&
    day <= formatCalendarDate(event.end, timeZone).slice(0, day.length)
  );
}

/**
 * Whether an event runs through a span, as the API counts it.
 */
function isThrough(
  event: CalendarEventRecord,
  span: Readonly<EventSpan>,
  timeZone: string,
): boolean {
  // The days `isOnDay` reads: the API counts an event ending at a midnight on that day.
  return (
    formatCalendarDate(event.start, timeZone) <= span.first &&
    formatCalendarDate(event.end, timeZone) >= span.last
  );
}

/**
 * What a bar draws of the loaded groups: the events through its span, less those another bar draws.
 */
function readBandView(
  view: Readonly<BandGroupsView>,
  toPlace: UseOpenPlacesResult["toPlace"],
): PlacedGroupsView {
  const { colorOf, colors, expanded, failed, timeZone } = view;
  const { kind, leftOut, span, spans } = view;

  return {
    colorOf,
    colors,
    countOf: (group) =>
      countSpan(group, spans, span) -
      (leftOut === undefined ? 0 : countSpan(group, spans, leftOut)),
    expanded,
    failed,
    holds: (event) =>
      isThrough(event, span, timeZone) &&
      (leftOut === undefined || !isThrough(event, leftOut, timeZone)),
    place: toPlace(kind, span.first),
  };
}

/**
 * What a cell, a day or a year's month, draws of the loaded groups: its counted events, less the bars'.
 */
function toCellView(
  period: string,
  view: Readonly<DayGroupsView>,
): PlacedGroupsView {
  const { colorOf, colors, expanded, failed, leftOut, spans, timeZone } = view;

  return {
    colorOf,
    colors,
    // What runs through a wider bar runs through the nearest, so its count holds every bar's.
    countOf: (group) =>
      countInPeriod(group, period) - countSpan(group, spans, leftOut),
    expanded,
    failed,
    holds: (event) =>
      isOnDay(event, period, timeZone) && !isThrough(event, leftOut, timeZone),
    place: period,
  };
}
