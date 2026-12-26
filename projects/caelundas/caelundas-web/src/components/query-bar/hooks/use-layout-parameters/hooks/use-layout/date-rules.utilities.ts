import { isRelativePeriod, toRelativeRange } from "@codebase/presentation";

import {
  fitScale,
  framedDay,
  snapDates,
} from "../../../../../calendar-page/components/index-calendar/hooks/use-calendar-days/calendar-days.utilities";
import { DATE_FIELD } from "../../../../query-string.constants";
import { toQueryRules } from "../../../use-calendar-query/use-calendar-query.utilities";
import { DEFAULT_TIMELINE_SCALE } from "../../layout-names.constants";

import { CALENDAR_PERIODS } from "./use-layout.constants";

import type { FilterRule } from "../../../../../calendar-frame/events-api.types";
import type { LayoutName, TimelineScale } from "../../layout-names.types";
import type { CalendarSearch } from "../use-layout-query/calendar-search.types";
import type { LinkDays } from "./use-layout.types";
import type { QueryFilterRule } from "@codebase/presentation";

// 🌎 Public Functions

/** The link's days, a word standing for its period around the reader's day. */
export function readDates(
  filter: readonly FilterRule[] | undefined,
): readonly [string, string] | undefined {
  // A loop rather than a callback keeps the call stacks shallow.
  for (const { field, values } of filter ?? []) {
    const [first, last] = values;

    if (field !== DATE_FIELD || first === undefined) continue;

    if (isRelativePeriod(first)) {
      const { from, to } = toRelativeRange(first, new Date());

      return [from, to];
    }

    if (last !== undefined) return [first, last];
  }

  return undefined;
}

/** What a shown layout takes of the link's days: the day it opens on, a range's last and scale. */
// Takes the days read, so reading them is the caller's call and no deeper.
export function readDateView(
  dates: readonly [string, string] | undefined,
  layout: LayoutName | undefined,
): Readonly<{ day?: string; lastDay?: string; scale?: TimelineScale }> {
  if (dates === undefined) return {};

  const [first, lastDay] = dates;
  const isCalendar =
    layout === "calendar-day" ||
    layout === "calendar-week" ||
    layout === "calendar-month" ||
    layout === "calendar-year";

  return isCalendar
    ? { day: framedDay(dates) }
    : { day: first, lastDay, scale: fitScale(dates) };
}

/** The link's date rule as written, a word unresolved, or nothing. */
export function readLinkDays(
  filter: readonly FilterRule[] | undefined,
): LinkDays | undefined {
  for (const { field, values } of filter ?? []) {
    const [first, last] = values;

    if (field !== DATE_FIELD || first === undefined) continue;

    if (isRelativePeriod(first)) return [first];

    if (last !== undefined) return [first, last];
  }

  return undefined;
}

/** The link's rules but the days: what the strips and the reads take. */
export function readRules(
  filter: readonly FilterRule[] | undefined,
): FilterRule[] {
  return filter?.filter(({ field }) => field !== DATE_FIELD) ?? [];
}

/** The timeline's scale over the link's days. */
export function readTimelineScale(
  filter: readonly FilterRule[] | undefined,
): TimelineScale {
  const dates = readDates(filter);

  return dates === undefined ? DEFAULT_TIMELINE_SCALE : fitScale(dates);
}

/** A link's days as a layout draws them: a word kept where it draws that period. */
export function snapLinkDays(layout: LayoutName, days: LinkDays): LinkDays {
  if (days.length === 2) return snapDates(layout, days);

  const [period] = days;
  const drawn = CALENDAR_PERIODS[layout];

  if (drawn === undefined || drawn === period) return days;

  const { from, to } = toRelativeRange(period, new Date());

  return snapDates(layout, [from, to]);
}

/** The rule keeping the events that run on these days. */
export function toDateRule(dates: LinkDays): FilterRule {
  return { field: DATE_FIELD, operator: "BETWEEN", values: [...dates] };
}

/** The link showing these days, from their first page. */
export function toDatesSearch(
  previous: Readonly<CalendarSearch>,
  dates: LinkDays,
): CalendarSearch {
  const rules = previous.filter?.filter(({ field }) => field !== DATE_FIELD);

  return {
    ...previous,
    filter: [...(rules ?? []), toDateRule(dates)],
    page: undefined,
  };
}

/** A link's rules as the strips' state spells them, apart from its days. */
export function toFilterEdit(filter: readonly FilterRule[]): Readonly<{
  dates: null | readonly [string, string];
  rules: QueryFilterRule[];
}> {
  return {
    dates: readDates(filter) ?? null,
    rules: toQueryRules(readRules(filter)),
  };
}

// 🔏 Private Functions
