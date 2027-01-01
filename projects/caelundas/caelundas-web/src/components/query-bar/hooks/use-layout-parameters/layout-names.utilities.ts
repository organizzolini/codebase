import { readWideViewport } from "../../../layouts-skeleton/hooks/use-index-parts/hooks/use-wide-viewport/use-wide-viewport.utilities";

import { METRIC_LAYOUTS, PAGED_LAYOUTS } from "./layout-names.constants";

import type {
  HourLayoutName,
  LayoutName,
  MetricLayoutName,
  PagedLayoutName,
} from "./layout-names.types";

// 🌎 Public Functions

/**
 * The layout to show when the link names none: the table, which reads at a
 * phone's width, or the whole month on anything wider.
 */
export function getDefaultLayout(isWide: boolean): LayoutName {
  return isWide ? "calendar-month" : "table";
}

/**
 * Whether a layout is under the menu's Database, which shows 366 days at most.
 */
export function isDatabaseLayout(layout: LayoutName | undefined): boolean {
  return isPagedLayout(layout) || isMetricLayout(layout);
}

/**
 * Whether a layout draws its days by the hour, each divided by the groups: the week and the day.
 */
export function isHourLayout(
  layout: LayoutName | undefined,
): layout is HourLayoutName {
  return layout === "calendar-week" || layout === "calendar-day";
}

/**
 * Whether a layout measures the events, drawing metrics and not the events.
 */
export function isMetricLayout(
  layout: LayoutName | undefined,
): layout is MetricLayoutName {
  return (
    layout !== undefined &&
    (METRIC_LAYOUTS as readonly string[]).includes(layout)
  );
}

/**
 * Whether a layout lists its events a page at a time: the table, the list and the grid.
 */
export function isPagedLayout(
  layout: LayoutName | undefined,
): layout is PagedLayoutName {
  return (
    layout !== undefined &&
    (PAGED_LAYOUTS as readonly string[]).includes(layout)
  );
}

/**
 * The layout the link names, else the one the page opens on; none without a page to measure.
 */
export function readOpeningLayout(
  named: LayoutName | undefined,
): LayoutName | undefined {
  const isWide = readWideViewport();

  return named ?? (isWide === undefined ? undefined : getDefaultLayout(isWide));
}

// 🔏 Private Functions
