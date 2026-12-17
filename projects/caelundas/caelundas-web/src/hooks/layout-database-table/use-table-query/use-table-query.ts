import { toEventFilterInput } from "../../../components/querying/query-bar/components/query-data/components/data-api/events-api.utilities";

import { toTableQuery } from "./use-table-query.utilities";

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

  // 🏗 Setup
  // The read is named by its value, so it needs no stable identity.
  const query = toTableQuery({
    anchor,
    columnIds: properties.columns,
    filter: toEventFilterInput(filter),
    grouping,
    hasColors: colorOf !== undefined,
    lastDay,
    pageQuery,
    shown: columns,
    sort,
  });

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { query };
}
