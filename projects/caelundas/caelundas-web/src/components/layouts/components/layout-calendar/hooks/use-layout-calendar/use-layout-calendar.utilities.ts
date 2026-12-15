import { toGroupLevelsQuery } from "../../../../../layout-groups-provider/hooks/use-group-levels/use-group-levels.utilities";
import {
  getLayoutDays,
  toDays,
} from "../../../../../query-bar/components/query-data/components/data-days/calendar-days.utilities";
import { CALENDAR_PAGE_SIZE } from "../../../../../query-bar/components/query-data/components/data-loader/calendar-loader.constants";

import type { EventGroupLevelInput } from "../../../../../../graphql/generated/operations";
import type { GridLayoutName } from "../../../../../../hooks/use-layout-parameters/layout-names.types";
import type { GroupLevelsQuery } from "../../../../../layout-groups-provider/hooks/use-group-levels/use-group-levels.types";
import type { EventFilterQuery } from "../../../../../query-bar/components/filter-strip/components/event-filter-model/event-filters.types";
import type { QuerySortLevel } from "../../../../../query-bar/components/sort-strip/sort-strip.types";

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

  return toGroupLevelsQuery({
    days: toDays(read),
    // Each group counts its events on every day, which draws its pill in each cell; an open one reads its events whole, without a selection.
    extras: { days: true },
    filter,
    // The week and day read every event for the hour grid, and group the all-day ones themselves, so they read no groups.
    grouping: layout === "month" ? grouping : [],
    pageSize: CALENDAR_PAGE_SIZE,
    select: undefined,
    sort,
  });
}

// 🔏 Private Functions
