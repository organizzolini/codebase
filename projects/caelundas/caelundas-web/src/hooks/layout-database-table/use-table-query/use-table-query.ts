import { DEFAULT_PAGE_SIZE } from "../../../components/querying/query-bar/components/page-strip/page-strip.constants";
import { toEventSelectInput } from "../../../components/querying/query-bar/components/query-data/components/data-api/events-api.utilities";
import { toGroupLevelsQuery } from "../../query-data/use-group-levels/use-group-levels.utilities";
import { useRangeDates } from "../../query-data/use-range-dates/use-range-dates";

import type { LayoutDatabaseTableProperties } from "../../../components/layouts/layout-database-table/layout-database-table";
import type { TableColumn } from "../../../components/layouts/layout-database-table/layout-database-table.types";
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
