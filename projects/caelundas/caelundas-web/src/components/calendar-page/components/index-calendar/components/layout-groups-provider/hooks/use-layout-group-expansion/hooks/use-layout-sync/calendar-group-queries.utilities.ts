import { toEventSelectInput } from "../../../../../../../../../calendar-frame/events-api.utilities";
import { toMonthSpans } from "../../../../../../../../../layouts/components/layout-calendar/components/calendar-month-grid/calendar-month-grid.utilities";
import { toSpanningFilter } from "../../../../../../../../../layouts/components/layout-calendar/hooks/use-layout-calendar/calendar-events.utilities";
import { CALENDAR_PAGE_SIZE } from "../../../../../../../../../layouts/components/layout-sections/calendar-reads.constants";
import { DEFAULT_PAGE_SIZE } from "../../../../../../../../../query-bar/components/layout-strips/components/page-strip/page-strip.constants";
import {
  addCalendarDays,
  getLayoutDays,
  getMonthGrid,
  toDays,
  toRangeDates,
} from "../../../../../../hooks/use-calendar-days/calendar-days.utilities";
import { toGroupLevelsQuery } from "../../../use-group-levels/hooks/use-group-level-store/calendar-group-store.utilities";

import type { EventSpanInput } from "../../../../../../../../../../graphql/generated/operations";
import type {
  EventFilterGroupInput,
  EventGroupLevelInput,
} from "../../../../../../../../../calendar-frame/events-api.types";
import type { MetricLayoutOptions } from "../../../../../../../../../layouts/components/layout-database-metrics/layout-database-metrics.types";
import type {
  GridLayoutName,
  TimelineScale,
} from "../../../../../../../../../query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-parameters/layout-names.types";
import type { QuerySortLevel } from "../../../../../../../../../query-bar/components/sort-strip/sort-strip.types";
import type { LoadedMetrics } from "../../../../../calendar-providers/components/metric-catalog-provider/calendar-metrics.types";
import type { GroupLevelsQuery } from "../../../use-group-levels/hooks/use-group-level-store/calendar-group-tree.types";
import type { ToTableQueryOptions } from "./calendar-group-queries.types";

// 🌎 Public Functions

/**
 * What a calendar's groups are read by: the days, grouping and sort, counts per day or per span, and calendar-sized pages.
 */
export function toCalendarInputQuery(
  options: Readonly<{
    anchor: Date;
    filter?: EventFilterGroupInput | null | undefined;
    groupableParents?: readonly string[] | undefined;
    grouping: readonly EventGroupLevelInput[];
    layout: GridLayoutName;
    sort?: readonly QuerySortLevel[] | undefined;
  }>,
): GroupLevelsQuery {
  const { anchor, filter, groupableParents, grouping, layout, sort } = options;
  const { read, visible } = getLayoutDays(layout, anchor);
  const isMonth = layout === "month";
  // A week or day column draws what runs through its day, which no event of a day around them does.
  const days = toDays(isMonth ? read : visible);
  const daySpans: EventSpanInput[] = [];

  if (!isMonth) {
    for (let day = days[0]; day <= days[1]; day = addCalendarDays(day, 1)) {
      daySpans.push({
        first: addCalendarDays(day, -1),
        last: addCalendarDays(day, 1),
      });
    }
  }

  const query = toGroupLevelsQuery({
    days,
    // The month counts each group's events per day, for its cells, and per span, for its bars; the week and day, per day's span.
    extras: isMonth
      ? { days: true, spans: toMonthSpans(getMonthGrid(anchor)) }
      : { spans: daySpans },
    filter,
    groupableParents,
    grouping,
    pageSize: CALENDAR_PAGE_SIZE,
    select: undefined,
    sort,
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
        filter?: EventFilterGroupInput | null | undefined;
        groupableParents?: readonly string[] | undefined;
        previews?: readonly string[] | undefined;
        zeroIfEmpty?: readonly string[] | undefined;
      }
  >,
): GroupLevelsQuery {
  const {
    compare,
    days,
    filter,
    groupableParents,
    grouping,
    previews,
    readMetrics,
    sort,
    zeroIfEmpty,
  } = options;

  return toGroupLevelsQuery({
    days,
    extras: {
      compareToPrevious: compare,
      metrics: [...readMetrics],
      ...(previews && previews.length > 0 ? { previews: [...previews] } : {}),
      ...(zeroIfEmpty === undefined ? {} : { zeroIfEmpty: [...zeroIfEmpty] }),
    },
    filter,
    groupableParents,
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
    groupableParents: options.groupableParents,
    grouping: options.grouping,
    page: pageQuery?.page,
    pageSize: pageQuery?.limit ?? DEFAULT_PAGE_SIZE,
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
    filter?: EventFilterGroupInput | null | undefined;
    groupableParents?: readonly string[] | undefined;
    grouping: readonly EventGroupLevelInput[];
    scale: TimelineScale;
    sort?: readonly QuerySortLevel[] | undefined;
  }>,
): GroupLevelsQuery {
  const { anchor, filter, groupableParents, grouping, scale, sort } = options;
  const { read } = getLayoutDays("timeline", anchor, { scale });

  return toGroupLevelsQuery({
    days: toDays(read),
    // The bars are drawn from every event, so the events are read as the loader reads them, without a selection or counts.
    extras: undefined,
    filter,
    groupableParents,
    grouping,
    pageSize: CALENDAR_PAGE_SIZE,
    select: undefined,
    sort,
  });
}

// 🔏 Private Functions
