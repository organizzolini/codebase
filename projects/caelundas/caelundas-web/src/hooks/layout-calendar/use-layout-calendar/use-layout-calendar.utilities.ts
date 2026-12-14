import {
  getLayoutDays,
  toDays,
} from "../../../components/querying/query-bar/components/query-data/components/data-days/calendar-days.utilities";
import { CALENDAR_PAGE_SIZE } from "../../../components/querying/query-bar/components/query-data/components/data-loader/calendar-loader.constants";
import { toGroupLevelsQuery } from "../../query-data/use-group-levels/use-group-levels.utilities";

import type { EventFilterQuery } from "../../../components/querying/query-bar/components/filter-strip/components/event-filter-model/event-filters.types";
import type { QuerySortLevel } from "../../../components/querying/query-bar/components/sort-strip/sort-strip.types";
import type { EventGroupLevelInput } from "../../../graphql/generated/operations";
import type { GridLayoutName } from "../../layouts/use-layout-parameters/layout-names.types";
import type { GroupLevelsQuery } from "../../query-data/use-group-levels/use-group-levels.types";

// 🌎 Public Functions

/**
 * What the calendar's groups are read by: the days read, the filter, grouping and sort, counted days, and calendar-sized pages. None without a grouping.
 */
export function toCalendarQuery(
  options: Readonly<{
    anchor: Date;
    filter?: EventFilterQuery | undefined;
    grouping: readonly EventGroupLevelInput[];
    layout: GridLayoutName;
    sort?: readonly QuerySortLevel[] | undefined;
  }>,
): GroupLevelsQuery {
  const { anchor, filter, grouping, layout, sort } = options;
  const { read } = getLayoutDays(layout, anchor);

  return {
    ...toGroupLevelsQuery({
      columns: [],
      days: toDays(read),
      filter,
      // The week and day read every event for the hour grid, and group the all-day ones themselves, so they read no groups.
      grouping: layout === "month" ? grouping : [],
      isColored: false,
      sort,
    }),
    // Each group counts its events on every day, which draws its pill in each cell; an open one reads its events whole, without a selection.
    extras: { days: true },
    pageSize: CALENDAR_PAGE_SIZE,
    select: undefined,
  };
}

// 🔏 Private Functions
