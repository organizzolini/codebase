import { toEventSelectInput } from "../../../../../../../../../calendar-frame/events-api.utilities";
import { toMonthSpans } from "../../../../../../../../../layouts/components/layout-calendar/components/calendar-month-grid/calendar-month-grid.utilities";
import { toYearSpans } from "../../../../../../../../../layouts/components/layout-calendar/components/layout-calendar-frame/components/calendar-year-grid/calendar-year-grid.utilities";
import { toSpanningFilter } from "../../../../../../../../../layouts/components/layout-calendar/hooks/use-layout-calendar/calendar-events.utilities";
import {
  CALENDAR_PAGE_SIZE,
  DEFAULT_PAGE_SIZE,
} from "../../../../../../../../../layouts/components/layout-sections/calendar-reads.constants";
import {
  addCalendarDays,
  getLayoutDays,
  getMonthGrid,
  toDays,
  toRangeDates,
} from "../../../../../../hooks/use-calendar-days/calendar-days.utilities";
import { toGroupLevelsQuery } from "../../../use-group-levels/hooks/use-group-level-store/calendar-group-store.utilities";

import type { SortLevelInput } from "../../../../../../../../../../graphql/generated/operations";
import type {
  EventSpan,
  LevelsGrouping,
} from "../../../../../../../../../calendar-frame/events-api.types";
import type { LoadedMetrics } from "../../../../../../../../../layouts/components/layout-database-metrics/hooks/use-metric-values/calendar-metrics.types";
import type { MetricLayoutOptions } from "../../../../../../../../../layouts/components/layout-database-metrics/layout-database-metrics.types";
import type {
  GridLayoutName,
  TimelineScale,
} from "../../../../../../../../../query-bar/hooks/use-layout-parameters/layout-names.types";
import type { GroupLevelsQuery } from "../../../use-group-levels/hooks/use-group-level-store/calendar-group-tree.types";
import type { ToTableQueryOptions } from "./calendar-group-queries.types";
import type { QueryFilterNode } from "@codebase/presentation";

// 🌎 Public Functions

/**
 * What a calendar's groups are read by: the days, grouping and sort, counts per day, month or span, and calendar-sized pages.
 */
export function toCalendarInputQuery(
  options: Readonly<{
    anchor: Date;
    filter?: null | QueryFilterNode | undefined;
    grouping: LevelsGrouping;
    layout: GridLayoutName;
    sort?: readonly SortLevelInput[] | undefined;
  }>,
): GroupLevelsQuery {
  const { anchor, filter, grouping, layout, sort } = options;
  const { read, visible } = getLayoutDays(layout, anchor);
  const shared = {
    filter,
    grouping,
    pageSize: CALENDAR_PAGE_SIZE,
    select: undefined,
    sort,
  };

  // The year counts each group's events per month, for its cells, and per span, for its bars.
  if (layout === "calendar-year") {
    const [first, last] = toDays(visible);

    return toGroupLevelsQuery({
      ...shared,
      days: [first, last],
      extras: {
        periods: {
          by: "month",
          first: first.slice(0, "2026-01".length),
          last: last.slice(0, "2026-01".length),
        },
        spans: toYearSpans(anchor),
      },
    });
  }

  const isMonth = layout === "calendar-month";
  // A week or day column draws what runs through its day, which no event of a day around them does.
  const days = toDays(isMonth ? read : visible);
  const daySpans = isMonth ? [] : listDaySpans(days);

  const query = toGroupLevelsQuery({
    ...shared,
    days,
    // The month counts each group's events per day, for its cells, and per span, for its bars; the week and day, per day's span.
    extras: isMonth
      ? {
          periods: { by: "day", first: days[0], last: days[1] },
          spans: toMonthSpans(getMonthGrid(anchor)),
        }
      : { spans: daySpans },
  });

  // An open group reads only its events that overlap both ends of a span, not every event of the days.
  if (isMonth) {
    return query;
  }

  const ends: [string, string][] = [];

  // A loop rather than a mapping callback keeps the call stacks shallow.
  for (const { first, last } of daySpans) {
    ends.push([first, last]);
  }

  return { ...query, leaf: { filter: toSpanningFilter(query.filter, ends) } };
}

/**
 * What a metric layout's groups are read by: days, grouping, API-orderable sorts, and the metrics to measure.
 */
export function toMetricInputQuery(
  options: Readonly<
    Pick<LoadedMetrics, "days" | "readMetrics"> &
      Pick<MetricLayoutOptions, "compare" | "grouping" | "sort"> & {
        filter?: null | QueryFilterNode | undefined;
        zeroIfEmpty?: readonly string[] | undefined;
      }
  >,
): GroupLevelsQuery {
  const { compare, days, filter, grouping, readMetrics, sort, zeroIfEmpty } =
    options;

  return toGroupLevelsQuery({
    days,
    extras: {
      compareToPrevious: compare,
      metrics: [...readMetrics],
      ...(zeroIfEmpty === undefined ? {} : { zeroIfEmpty: [...zeroIfEmpty] }),
    },
    filter,
    grouping,
    pageSize: CALENDAR_PAGE_SIZE,
    select: undefined,
    sort,
  });
}

/**
 * What the table's groups are read by: its days, grouping, filter, sort, the columns it counts and the page it stands on.
 */
export function toTableQuery(
  options: Readonly<ToTableQueryOptions>,
): GroupLevelsQuery {
  const { anchor, columnIds, hasColors, lastDay, pageQuery, shown } = options;
  const days = toRangeDates(anchor, lastDay);
  const counted: string[] = [];

  // A loop rather than a callback keeps the call stack shallow.
  for (const column of shown) {
    counted.push(column.id);
  }

  return toGroupLevelsQuery({
    days: [days.first, days.last],
    extras: { columns: counted },
    filter: options.filter,
    grouping: options.grouping,
    page: pageQuery?.page,
    pageSize: pageQuery?.size ?? DEFAULT_PAGE_SIZE,
    select: toEventSelectInput(columnIds, hasColors),
    sort: options.sort,
  });
}

/**
 * What the timeline's groups are read by: the days, grouping and sort, and calendar-sized pages.
 */
export function toTimelineInputQuery(
  options: Readonly<{
    anchor: Date;
    filter?: null | QueryFilterNode | undefined;
    grouping: LevelsGrouping;
    scale: TimelineScale;
    sort?: readonly SortLevelInput[] | undefined;
  }>,
): GroupLevelsQuery {
  const { anchor, filter, grouping, scale, sort } = options;
  const { read } = getLayoutDays("timeline", anchor, { scale });

  return toGroupLevelsQuery({
    days: toDays(read),
    // The bars are drawn from every event, so the events are read as the loader reads them, without a selection or counts.
    extras: undefined,
    filter,
    grouping,
    pageSize: CALENDAR_PAGE_SIZE,
    select: undefined,
    sort,
  });
}

// 🔏 Private Functions

/**
 * For each day, the span from the day before to the day after: what runs through it runs through the day.
 */
function listDaySpans([first, last]: readonly [string, string]): EventSpan[] {
  const spans: EventSpan[] = [];

  for (let day = first; day <= last; day = addCalendarDays(day, 1)) {
    spans.push({
      first: addCalendarDays(day, -1),
      last: addCalendarDays(day, 1),
    });
  }

  return spans;
}
