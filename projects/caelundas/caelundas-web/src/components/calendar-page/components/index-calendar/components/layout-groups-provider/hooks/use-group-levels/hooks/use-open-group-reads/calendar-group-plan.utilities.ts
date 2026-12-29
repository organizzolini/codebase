import { isPagedLayout } from "../../../../../../../../../query-bar/hooks/use-layout-parameters/layout-names.utilities";
import {
  toCalendarInputQuery,
  toMetricInputQuery,
  toTableQuery,
  toTimelineInputQuery,
} from "../../../use-layout-group-expansion/hooks/use-layout-sync/calendar-group-queries.utilities";

import type { TreeInputs } from "../../../../../../../../../layouts/components/layout-sections/calendar-reads.types";
import type { CalendarSearch } from "../../../../../../../../../query-bar/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.types";
import type {
  GridLayoutName,
  LayoutName,
} from "../../../../../../../../../query-bar/hooks/use-layout-parameters/layout-names.types";
import type { GroupTreePlan } from "../use-group-level-store/calendar-group-tree.types";

// 🌎 Public Functions

/**
 * The tree a layout reads, by the query that layout builds; none for the skyfield or no grouping.
 */
export function planGroupTree(
  search: CalendarSearch,
  inputs: Readonly<TreeInputs>,
): GroupTreePlan | null {
  const { anchor, chosen, compare, days, filter, grouping } = inputs;
  const { scale, sort, table } = inputs;
  // A link that names no layout, and no window to measure, reads as the month.
  const layout = search.layout ?? "calendar-month";

  if (grouping.levels.length === 0 || layout === "skyfield") {
    return null;
  }

  const gridLayout = readGridLayout(layout);

  if (gridLayout !== undefined) {
    return {
      options: { isEveryPage: true },
      query: toCalendarInputQuery({
        anchor,
        filter,
        grouping,
        layout: gridLayout,
        sort,
      }),
    };
  }

  if (layout === "timeline") {
    return {
      options: { isEveryPage: true },
      query: toTimelineInputQuery({
        anchor,
        filter,
        grouping,
        scale,
        sort,
      }),
    };
  }

  if (isPagedLayout(layout)) {
    return {
      options: { isEveryPage: false },
      query: toTableQuery({
        ...table,
        anchor,
        filter,
        grouping,
        sort,
      }),
    };
  }

  // The metric layouts wait for the catalog, which the metrics asked for are named by, not for the numbers.
  if (chosen === null) {
    return null;
  }

  return {
    options: { isEveryPage: false },
    query: toMetricInputQuery({
      compare,
      days,
      filter,
      grouping,
      readMetrics: chosen.readMetrics,
      sort,
      zeroIfEmpty: chosen.zeroIfEmpty,
    }),
  };
}

// 🔏 Private Functions

/** The layout when it is a calendar grid, whose groups are all read one way. */
function readGridLayout(
  layout: LayoutName | undefined,
): GridLayoutName | undefined {
  return layout === "calendar-month" ||
    layout === "calendar-week" ||
    layout === "calendar-day" ||
    layout === "calendar-year"
    ? layout
    : undefined;
}
