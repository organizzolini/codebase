import { toEventSelectInput } from "../../../../../layout-groups-provider/hooks/use-event-pages/hooks/use-page-readers/events-api.utilities";
import { toGroupLevelsQuery } from "../../../../../layout-groups-provider/hooks/use-group-levels/use-group-levels.utilities";
import { DEFAULT_PAGE_SIZE } from "../../../../../query-bar/components/page-strip/page-strip.constants";
import { useRangeDates } from "../../../../hooks/use-range-dates/use-range-dates";

import type { LayoutDatabaseTableProperties } from "../../layout-database-table";
import type { TableColumn } from "../../layout-database-table.types";
import type { UseTableQueryResult } from "./use-table-query.types";

// 🧩 Hook

/**
 * The read of the table's groups: its days, grouping, filter, sort, the columns it counts and the page it stands on.
 */
export function useTableQuery(
  properties: Readonly<LayoutDatabaseTableProperties>,
  columns: readonly TableColumn[],
): UseTableQueryResult {
  const { anchor, colorOf, filter, grouping, lastDay, pageQuery, sort } =
    properties;

  // 🪝 Hooks
  const { getRangeDates } = useRangeDates();

  // 🏗 Setup
  const days = getRangeDates(anchor, lastDay);
  const columnIds: string[] = [];

  // A loop rather than a callback keeps the call stack shallow.
  for (const column of columns) {
    columnIds.push(column.id);
  }
  // The read is named by its value, so it needs no stable identity.
  const query = toGroupLevelsQuery({
    days: [days.first, days.last],
    extras: { columns: columnIds },
    filter,
    grouping,
    page: pageQuery?.page,
    pageSize: pageQuery?.limit ?? DEFAULT_PAGE_SIZE,
    select: toEventSelectInput(properties.columns, colorOf !== undefined),
    sort,
  });

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { query };
}
