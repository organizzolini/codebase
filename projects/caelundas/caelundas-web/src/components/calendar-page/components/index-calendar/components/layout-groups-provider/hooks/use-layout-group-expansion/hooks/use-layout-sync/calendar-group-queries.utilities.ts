import { toMonthSpans } from "../../../../../../../../../layouts/components/layout-calendar/components/calendar-month-grid/calendar-month-grid.utilities";
import { toYearSpans } from "../../../../../../../../../layouts/components/layout-calendar/components/layout-calendar-frame/components/calendar-year-grid/calendar-year-grid.utilities";
import {
  CALENDAR_PAGE_SIZE,
  DEFAULT_PAGE_SIZE,
} from "../../../../../../../../../layouts/components/layout-sections/calendar-reads.constants";
import { toEventSelectInput } from "../../../../../../../../../query-bar/query-string.utilities";
import {
  getLayoutDays,
  getMonthGrid,
  toDays,
  toRangeDates,
} from "../../../../../../hooks/use-calendar-days/calendar-days.utilities";
import { toGroupFacetsQuery } from "../../../use-group-facets/hooks/use-group-facet-store/calendar-group-store.utilities";

import type { SortingFacetInput } from "../../../../../../../../../../graphql/generated/operations";
import type { FacetsGrouping } from "../../../../../../../../../calendar-frame/events-api.types";
import type { LoadedMetrics } from "../../../../../../../../../layouts/components/layout-database-metrics/hooks/use-metric-values/calendar-metrics.types";
import type { MetricLayoutOptions } from "../../../../../../../../../layouts/components/layout-database-metrics/layout-database-metrics.types";
import type {
  GridLayoutName,
  HourLayoutName,
  TimelineScale,
} from "../../../../../../../../../query-bar/hooks/use-layout-parameters/layout-names.types";
import type { GroupFacetsQuery } from "../../../use-group-facets/hooks/use-group-facet-store/calendar-group-tree.types";
import type { ToTableQueryOptions } from "./calendar-group-queries.types";
import type { QueryFilterNode } from "@codebase/presentation";

// 🌎 Public Functions

/**
 * What the month's or year's groups are read by: the days, grouping and sort, counts per day, month or span, and calendar-sized pages.
 */
export function toCalendarInputQuery(
  options: Readonly<{
    anchor: Date;
    filter?: null | QueryFilterNode | undefined;
    grouping: FacetsGrouping;
    layout: Exclude<GridLayoutName, HourLayoutName>;
    sort?: readonly SortingFacetInput[] | undefined;
  }>,
): GroupFacetsQuery {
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

    return toGroupFacetsQuery({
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

  const days = toDays(read);

  // The month counts each group's events per day, for its cells, and per span, for its bars.
  return toGroupFacetsQuery({
    ...shared,
    days,
    extras: {
      periods: { by: "day", first: days[0], last: days[1] },
      spans: toMonthSpans(getMonthGrid(anchor)),
    },
  });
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
): GroupFacetsQuery {
  const { compare, days, filter, grouping, readMetrics, sort, zeroIfEmpty } =
    options;

  return toGroupFacetsQuery({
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
): GroupFacetsQuery {
  const { anchor, columnIds, hasColors, lastDay, pageQuery, shown } = options;
  const days = toRangeDates(anchor, lastDay);
  const counted: string[] = [];

  // A loop rather than a callback keeps the call stack shallow.
  for (const column of shown) {
    counted.push(column.id);
  }

  return toGroupFacetsQuery({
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
    grouping: FacetsGrouping;
    scale: TimelineScale;
    sort?: readonly SortingFacetInput[] | undefined;
  }>,
): GroupFacetsQuery {
  const { anchor, filter, grouping, scale, sort } = options;
  const { read } = getLayoutDays("timeline", anchor, { scale });

  return toGroupFacetsQuery({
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
