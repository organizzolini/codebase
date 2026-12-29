import { isRelativePeriod, toRelativeRange } from "@codebase/presentation";

import {
  fitScale,
  framedDay,
} from "../../../../../calendar-page/components/index-calendar/hooks/use-calendar-days/calendar-days.utilities";
import { DATE_FIELD } from "../../../../query-string.constants";

import type { LayoutName, TimelineScale } from "../../layout-names.types";
import type { QueryFilterRule } from "@codebase/presentation";

// 🌎 Public Functions

/** The link's days, a word standing for its period around the reader's day. */
export function readDates(
  filter: readonly QueryFilterRule[] | undefined,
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

/** The link's rules but the days: what the strips and the reads take. */
export function readRules(
  filter: readonly QueryFilterRule[] | undefined,
): QueryFilterRule[] {
  const rules: QueryFilterRule[] = [];

  // A loop rather than a callback keeps the call stacks shallow.
  for (const rule of filter ?? []) {
    if (rule.field !== DATE_FIELD) rules.push(rule);
  }

  return rules;
}

// 🔏 Private Functions
