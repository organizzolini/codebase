import { useMemo } from "react";

import { WEEK_DAYS } from "../../../../../../../calendar-page/components/index-calendar/hooks/use-calendar-days/calendar-days.constants";
import { COLUMN_WIDTH, LANE_WIDTH } from "../../calendar-hour-grid.constants";

import type {
  GridGeometry,
  GridSpan,
  HeadingSpan,
  HourColumn,
} from "../../calendar-hour-grid.types";
import type {
  UseGridGeometryProperties,
  UseGridGeometryResult,
} from "./use-grid-geometry.types";

// 🧩 Hook

/**
 * Lays the days' columns side by side, each wide enough for its events, and every day at least its share of the page.
 */
export function useGridGeometry(
  properties: Readonly<UseGridGeometryProperties>,
): UseGridGeometryResult {
  const { days, dayWidth, levels } = properties;

  // 🪝 Hooks

  // 🏗 Setup
  const geometry = useMemo((): GridGeometry => {
    const columns: GridSpan[] = [];
    const daySpans: GridSpan[] = [];
    const headings: HeadingSpan[][] = Array.from({ length: levels }, () => []);
    let start = 0;

    for (const day of days) {
      const dayStart = start;
      const stretch = getStretch(day.columns, dayWidth);

      for (const column of day.columns) {
        const span = {
          id: column.id,
          start,
          width: getColumnWidth(column) * stretch,
        };

        columns.push(span);
        addHeadings(headings, column, span);
        start += span.width;
      }

      daySpans.push({ id: day.day, start: dayStart, width: start - dayStart });
    }

    return {
      columns,
      days: daySpans,
      headings,
      weeks: joinWeeks(daySpans),
      width: start,
    };
  }, [days, dayWidth, levels]);

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { geometry };
}

// 🔏 Private Functions

/**
 * Widens each facet's last cell by a column of the same group, or starts a new one.
 */
function addHeadings(
  headings: readonly HeadingSpan[][],
  column: HourColumn,
  span: GridSpan,
): void {
  for (const [level, row] of headings.entries()) {
    const group = column.groups[level];
    const id = `${column.day}${group?.id ?? ""}`;
    const last = row.at(-1);

    if (last?.id === id) {
      last.width += span.width;
      last.isLast = column.isLast;
    } else {
      row.push({ ...span, group, id, isLast: column.isLast });
    }
  }
}

/**
 * The least width a column's events read at.
 */
function getColumnWidth({ lanes }: HourColumn): number {
  return Math.max(COLUMN_WIDTH, lanes * LANE_WIDTH);
}

/**
 * What the columns are widened by to fill their day; a whole day is its day's width.
 */
function getStretch(columns: readonly HourColumn[], dayWidth: number): number {
  let least = 0;
  let isWhole = false;

  for (const column of columns) {
    least += getColumnWidth(column);
    isWhole ||= column.groups.length === 0;
  }

  return isWhole ? dayWidth / least : Math.max(1, dayWidth / least);
}

/**
 * The days by sevens, the first a Sunday.
 */
function joinWeeks(days: readonly GridSpan[]): GridSpan[] {
  const weeks: GridSpan[] = [];

  for (const [index, { id, start, width }] of days.entries()) {
    const week = weeks.at(-1);

    if (week === undefined || index % WEEK_DAYS === 0) {
      weeks.push({ id, start, width });
    } else {
      week.width += width;
    }
  }

  return weeks;
}
