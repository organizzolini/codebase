import { toEventFilterInput } from "../../../components/querying/query-bar/components/query-data/components/data-api/events-api.utilities";
import {
  getLayoutDays,
  toDays,
} from "../../../components/querying/query-bar/components/query-data/components/data-days/calendar-days.utilities";
import { CALENDAR_PAGE_SIZE } from "../../../components/querying/query-bar/components/query-data/components/data-loader/calendar-loader.constants";
import { toGroupLevelsQuery } from "../../query-data/use-group-levels/use-group-levels.utilities";

import type { EventFilterQuery } from "../../../components/querying/query-bar/components/filter-strip/components/event-filter-model/event-filters.types";
import type { QuerySortLevel } from "../../../components/querying/query-bar/components/sort-strip/sort-strip.types";
import type {
  EventFilterGroupInput,
  EventGroupLevelInput,
} from "../../../graphql/generated/operations";
import type { GroupLevelsQuery } from "../../query-data/use-group-levels/use-group-levels.types";
import type { TimelineScale } from "../use-layout-parameters/layout-names.types";

// 🌎 Public Functions

/**
 * What the timeline's groups are read by, given the filter as the API reads it: the days read, the grouping and sort, and calendar-sized pages.
 */
export function toTimelineInputQuery(
  options: Readonly<{
    anchor: Date;
    filter?: EventFilterGroupInput | null | undefined;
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
  return toTimelineInputQuery({
    ...options,
    filter: toEventFilterInput(options.filter),
  });
}

// 🔏 Private Functions
