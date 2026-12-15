import { toGroupLevelsQuery } from "../../../layout-groups-provider/hooks/use-group-levels/use-group-levels.utilities";
import {
  getLayoutDays,
  toDays,
} from "../../../query-bar/components/query-data/components/data-days/calendar-days.utilities";
import { CALENDAR_PAGE_SIZE } from "../../../query-bar/components/query-data/components/data-loader/calendar-loader.constants";

import type { EventGroupLevelInput } from "../../../../graphql/generated/operations";
import type { TimelineScale } from "../../../../hooks/use-layout-parameters/layout-names.types";
import type { GroupLevelsQuery } from "../../../layout-groups-provider/hooks/use-group-levels/use-group-levels.types";
import type { EventFilterQuery } from "../../../query-bar/components/filter-strip/components/event-filter-model/event-filters.types";
import type { QuerySortLevel } from "../../../query-bar/components/sort-strip/sort-strip.types";

// 🌎 Public Functions

/**
 * What the timeline's groups are read by: the days read, the filter, grouping and sort, and calendar-sized pages. None without a grouping.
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
