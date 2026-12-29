import { renderHook } from "@testing-library/react";

import { useCalendarDays } from "../src/components/calendar-page/components/index-calendar/hooks/use-calendar-days/use-calendar-days";
import {
  OPENING_VIEW_ID,
  VIEWS,
} from "../src/components/query-bar/hooks/use-calendar-query/hooks/use-calendar-catalog/calendar-views.constants";

import type { LayoutName } from "../src/components/query-bar/hooks/use-layout-parameters/layout-names.types";
import type {
  QueryFilterRule,
  QueryOperator,
  RelativePeriod,
} from "@codebase/presentation";

// The app's own framing of a period, so a test's link names the days it draws.
const { periodDates } = renderHook(() => useCalendarDays()).result.current;

/** The metrics the tests' links name. */
const METRIC_NAMES: ReadonlySet<string> = new Set([
  "events",
  "first-start",
  "progressive-events",
  "total-duration",
  "unique-attributes",
  "unique-names",
  "unknown-slug",
]);

/** The `filtering=` search parameter of a link showing one day, or two ends. */
export function dateParameter(first: string, last: string = first): string {
  return filteringParameter([dateRule(first, last)]);
}

/** The date rule of a day, or of a first and last day. */
export function dateRule(first: string, last: string = first): QueryFilterRule {
  return filterRule("date", "BETWEEN", [first, last]);
}

/** A rule keeping what does not match, such as `excludingRule("body", "IS", ["body-mars"])`. */
export function excludingRule(
  field: string,
  operator: QueryOperator,
  values: readonly (number | string)[],
): QueryFilterRule {
  return { ...filterRule(field, operator, values), negated: true };
}

/** The `filtering=` search parameter holding some rules. */
export function filteringParameter(rules: readonly unknown[]): string {
  return `filtering=${encodeURIComponent(JSON.stringify({ rules }))}`;
}

/** The calendar's address for some rules, written as the router writes it. */
export function filterLink(rules: readonly unknown[]): string {
  return `/?${filteringParameter(rules)}`;
}

/** A rule on a field, such as `filterRule("hour", "BETWEEN", [22, 23])`. */
export function filterRule(
  field: string,
  operator: QueryOperator,
  values: readonly (number | string)[],
): QueryFilterRule {
  return { field, operator, values: values.map(String) };
}

/** The `filtering=` parameter of the month holding a day. */
export function monthParameter(day: string): string {
  return periodParameter("table", day);
}

/** The date rule of the month holding a day, as a range layout takes it. */
export function monthRule(day: string): QueryFilterRule {
  return dateRule(...periodDates("table", day));
}

/** The date rule of this week, month or year, as a link keeps it. */
export function periodRule(period: RelativePeriod): QueryFilterRule {
  return filterRule("date", "BETWEEN", [period]);
}

/** The `selecting=` search parameter of these names: columns and attributes apart from metrics. */
export function selectingParameter(names: readonly string[]): string {
  const metrics = names.filter((name) => METRIC_NAMES.has(name));
  const attributes = names.filter((name) => !METRIC_NAMES.has(name));
  const selecting = {
    attributes,
    ...(metrics.length === 0 ? {} : { metrics }),
  };

  return `selecting=${encodeURIComponent(JSON.stringify(selecting))}`;
}

/** The parameters of the Signs view over the month holding a day, as a link naming only days once opened. */
export function signsParameters(day: string): string {
  const { filtering, grouping, sorting } =
    VIEWS.find((view) => view.id === OPENING_VIEW_ID)?.search ?? {};
  const rules = [...(filtering?.rules ?? []), monthRule(day)];
  const entries = { filtering: { rules }, grouping, sorting };

  return Object.entries(entries)
    .map(
      ([key, value]) => `${key}=${encodeURIComponent(JSON.stringify(value))}`,
    )
    .join("&");
}

/** The `sorting=` search parameter holding some levels. */
export function sortingParameter(levels: readonly object[]): string {
  return `sorting=${encodeURIComponent(JSON.stringify({ levels }))}`;
}

/** The `filtering=` parameter of the week holding a day. */
export function weekParameter(day: string): string {
  return periodParameter("calendar-week", day);
}

/** The `filtering=` parameter of the year holding a day. */
export function yearParameter(day: string): string {
  return dateParameter(`${day.slice(0, 4)}-01-01`, `${day.slice(0, 4)}-12-31`);
}

/** The `filtering=` parameter showing the week, month or year holding a day. */
function periodParameter(layout: LayoutName, day: string): string {
  return dateParameter(...periodDates(layout, day));
}
