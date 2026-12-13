import {
  getLayoutDays,
  toDays,
} from "../../../components/querying/query-bar/components/query-data/components/data-days/calendar-days.utilities";
import { CALENDAR_PAGE_SIZE } from "../../../components/querying/query-bar/components/query-data/components/data-loader/calendar-loader.constants";
import { toTableQuery } from "../../query/use-group-query/hooks/use-table-rows/use-table-rows.utilities";

import type { EventFilterQuery } from "../../../components/querying/query-bar/components/filter-strip/components/event-filter-model/event-filters.types";
import type { QuerySortLevel } from "../../../components/querying/query-bar/components/sort-strip/sort-strip.types";
import type { EventGroupLevelInput } from "../../../graphql/generated/operations";
import type { GroupLevelsQuery } from "../../query-data/use-group-levels/use-group-levels.types";
import type { TimelineScale } from "../use-layout-parameters/layout-names.types";

// 🌎 Public Functions

/**
 * What the timeline's groups are read by: the days it reads around the ones it shows, as the loader's flat read has, the filter, grouping and sort, and pages as large as a calendar's. A timeline without a grouping reads nothing.
 */
export function toTimelineQuery(
  options: Readonly<{
    anchor: Date;
    filter?: EventFilterQuery | undefined;
    grouping: readonly EventGroupLevelInput[];
    scale: TimelineScale;
    sort?: readonly QuerySortLevel[] | undefined;
  }>,
): GroupLevelsQuery {
  const { anchor, filter, grouping, scale, sort } = options;
  const { read } = getLayoutDays("timeline", anchor, { scale });

  return {
    ...toTableQuery({
      columns: [],
      days: toDays(read),
      filter,
      grouping,
      isColored: false,
      sort,
    }),
    // The bars are drawn from every event, so the events are read as the loader reads them, without a selection or counts.
    extras: undefined,
    pageSize: CALENDAR_PAGE_SIZE,
    select: undefined,
  };
}

// 🔏 Private Functions
