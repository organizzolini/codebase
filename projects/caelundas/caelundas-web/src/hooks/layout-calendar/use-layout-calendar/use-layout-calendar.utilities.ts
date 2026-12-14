import {
  getLayoutDays,
  toDays,
} from "../../../components/querying/query-bar/components/query-data/components/data-days/calendar-days.utilities";
import { CALENDAR_PAGE_SIZE } from "../../../components/querying/query-bar/components/query-data/components/data-loader/calendar-loader.constants";
import { toTableQuery } from "../../query/use-group-query/hooks/use-table-rows/use-table-rows.utilities";

import type { EventFilterQuery } from "../../../components/querying/query-bar/components/filter-strip/components/event-filter-model/event-filters.types";
import type { QuerySortLevel } from "../../../components/querying/query-bar/components/sort-strip/sort-strip.types";
import type { EventGroupLevelInput } from "../../../graphql/generated/operations";
import type { GridLayoutName } from "../../layouts/use-layout-parameters/layout-names.types";
import type { GroupLevelsQuery } from "../../query-data/use-group-levels/use-group-levels.types";

// 🌎 Public Functions

/**
 * What the calendar's groups are read by: the days it reads around the ones it shows, as the loader's flat read has, the filter, grouping and sort, the events counted on each day, and pages as large as a calendar's. A calendar without a grouping reads nothing, as the week and the day do.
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
    ...toTableQuery({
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
