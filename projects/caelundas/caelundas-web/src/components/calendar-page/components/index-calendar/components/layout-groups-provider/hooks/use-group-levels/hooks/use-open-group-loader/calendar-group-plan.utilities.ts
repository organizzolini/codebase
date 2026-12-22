import {
  toCalendarInputQuery,
  toMetricInputQuery,
  toTableQuery,
  toTimelineInputQuery,
} from "../../../use-layout-group-expansion/hooks/use-layout-sync/calendar-group-queries.utilities";

import type { TreeInputs } from "../../../../../../../../../layouts/components/layout-sections/calendar-reads.types";
import type { CalendarSearch } from "../../../../../../../../../query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.types";
import type {
  GridLayoutName,
  LayoutName,
} from "../../../../../../../../../query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-parameters/layout-names.types";
import type { GroupTreePlan } from "../use-group-level-store/calendar-group-tree.types";

// 🌎 Public Functions

/**
 * The tree a layout reads, by the query that layout builds; none for the skyfield or no grouping.
 */
export function planGroupTree(
  search: CalendarSearch,
  inputs: Readonly<TreeInputs>,
): GroupTreePlan | null {
  const {
    anchor,
    chosen,
    compare,
    days,
    filter,
    groupableParents,
    grouping,
    open,
    previews,
  } = inputs;
  const { scale, sort, table } = inputs;
  // A link that names no layout, and no window to measure, reads as the month.
  const layout = search.layout ?? "month";

  if (grouping.length === 0 || layout === "skyfield") {
    return null;
  }

  const gridLayout = readGridLayout(layout);

  if (gridLayout !== undefined) {
    return {
      options: { isEveryPage: true, open },
      query: toCalendarInputQuery({
        anchor,
        filter,
        groupableParents,
        grouping,
        layout: gridLayout,
        sort,
      }),
    };
  }

  if (layout === "timeline") {
    return {
      options: { isEveryPage: true, open },
      query: toTimelineInputQuery({
        anchor,
        filter,
        groupableParents,
        grouping,
        scale,
        sort,
      }),
    };
  }

  if (layout === "table") {
    return {
      options: { isEveryPage: false, open },
      query: toTableQuery({
        ...table,
        anchor,
        filter,
        groupableParents,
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
    options: { isEveryPage: false, open },
    query: toMetricInputQuery({
      compare,
      days,
      filter,
      groupableParents,
      grouping,
      previews,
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
  return layout === "month" || layout === "week" || layout === "day"
    ? layout
    : undefined;
}
