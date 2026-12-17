import { DEFAULT_PAGE_SIZE } from "../../../components/querying/query-bar/components/page-strip/page-strip.constants";
import { toEventSelectInput } from "../../../components/querying/query-bar/components/query-data/components/data-api/events-api.utilities";
import { toRangeDates } from "../../../components/querying/query-bar/components/query-data/components/data-days/calendar-days.utilities";
import { toGroupLevelsQuery } from "../../query-data/use-group-levels/use-group-levels.utilities";

import type { GroupLevelsQuery } from "../../query-data/use-group-levels/use-group-levels.types";
import type { ToTableQueryOptions } from "./use-table-query.types";

// 🌎 Public Functions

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
    grouping: options.grouping,
    page: pageQuery?.page,
    pageSize: pageQuery?.limit ?? DEFAULT_PAGE_SIZE,
    select: toEventSelectInput(columnIds, hasColors),
    sort: options.sort,
  });
}

// 🔏 Private Functions
