import { toCalendarInputQuery } from "../../../../../../../hooks/layout-calendar/use-layout-calendar/use-layout-calendar.utilities";
import { toTableQuery } from "../../../../../../../hooks/layout-database-table/use-table-query/use-table-query.utilities";
import { toTimelineInputQuery } from "../../../../../../../hooks/layouts/use-layout-timeline/use-layout-timeline.utilities";
import { toMetricInputQuery } from "../../../../../../../hooks/metrics/use-layout-metrics/use-layout-metrics.utilities";

import type { CalendarSearch } from "../data-search/calendar-search.types";
import type { GroupTreePlan } from "./calendar-groups.types";
import type { TreeInputs } from "./calendar-reads.types";

// 🌎 Public Functions

/**
 * The tree a layout reads: by the query that layout builds, so its own read has the key this one is kept by; none for the week, the day, or no grouping.
 */
export function planGroupTree(
  search: CalendarSearch,
  inputs: Readonly<TreeInputs>,
): GroupTreePlan | null {
  const { anchor, chosen, compare, days, filter, grouping, open } = inputs;
  const { scale, sort, table } = inputs;
  // A link that names no layout, and no window to measure, reads as the month.
  const layout = search.layout ?? "month";

  if (grouping.length === 0) {
    return null;
  }

  if (layout === "month") {
    return {
      options: { isEveryPage: true, open },
      query: toCalendarInputQuery({ anchor, filter, grouping, layout, sort }),
    };
  }

  if (layout === "timeline") {
    return {
      options: { isEveryPage: true, open },
      query: toTimelineInputQuery({ anchor, filter, grouping, scale, sort }),
    };
  }

  if (layout === "table") {
    return {
      options: { isEveryPage: false, open },
      query: toTableQuery({ ...table, anchor, filter, grouping, sort }),
    };
  }

  // The metric layouts wait for the catalog, which the metrics asked for are named by, not for the numbers.
  if (chosen === null) {
    return null;
  }

  return {
    options: { isEveryPage: false, open },
    query: toMetricInputQuery({
      compare,
      days,
      filter,
      grouping,
      readMetrics: chosen.readMetrics,
      sort,
    }),
  };
}

// 🔏 Private Functions
