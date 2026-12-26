import { periodDates } from "../src/components/calendar-page/components/index-calendar/hooks/use-calendar-days/calendar-days.utilities";
import {
  OPENING_VIEW_ID,
  VIEWS,
} from "../src/components/query-bar/hooks/use-calendar-query/hooks/use-calendar-catalog/calendar-views.constants";

import type { FilterRule } from "../src/components/calendar-frame/events-api.types";
import type { LayoutName } from "../src/components/query-bar/hooks/use-layout-parameters/layout-names.types";
import type { RelativePeriod } from "@codebase/presentation";

/** The `filter=` search parameter of a link showing one day, or two ends. */
export function dateParameter(first: string, last: string = first): string {
  return `filter=${encodeURIComponent(JSON.stringify([dateRule(first, last)]))}`;
}

/** The date rule of a day, or of a first and last day. */
export function dateRule(first: string, last: string = first): FilterRule {
  return filterRule("date", "BETWEEN", [first, last]);
}

/** The calendar's address for some rules, written as the router writes it. */
export function filterLink(rules: readonly unknown[]): string {
  return `/?filter=${encodeURIComponent(JSON.stringify(rules))}`;
}

/** A rule on a field, such as `filterRule("hour", "BETWEEN", [22, 23])`. */
export function filterRule(
  field: string,
  operator: FilterRule["operator"],
  values: readonly (number | string)[],
): FilterRule {
  return { field, operator, values: values.map(String) };
}

/** The `filter=` parameter of the month holding a day. */
export function monthParameter(day: string): string {
  return periodParameter("table", day);
}

/** The date rule of the month holding a day, as a range layout takes it. */
export function monthRule(day: string): FilterRule {
  return dateRule(...periodDates("table", day));
}

/** The date rule of this week, month or year, as a link keeps it. */
export function periodRule(period: RelativePeriod): FilterRule {
  return filterRule("date", "BETWEEN", [period]);
}

/** The parameters of the Signs view over the month holding a day, as a link naming only days once opened. */
export function signsParameters(day: string): string {
  const {
    filter = [],
    group,
    sort,
  } = VIEWS.find((view) => view.id === OPENING_VIEW_ID)?.search ?? {};
  const entries = { filter: [...filter, monthRule(day)], group, sort };

  return Object.entries(entries)
    .map(
      ([key, value]) => `${key}=${encodeURIComponent(JSON.stringify(value))}`,
    )
    .join("&");
}

/** The `filter=` parameter of the week holding a day. */
export function weekParameter(day: string): string {
  return periodParameter("calendar-week", day);
}

/** The `filter=` parameter of the year holding a day. */
export function yearParameter(day: string): string {
  return dateParameter(`${day.slice(0, 4)}-01-01`, `${day.slice(0, 4)}-12-31`);
}

/** The `filter=` parameter showing the week, month or year holding a day. */
function periodParameter(layout: LayoutName, day: string): string {
  return dateParameter(...periodDates(layout, day));
}
