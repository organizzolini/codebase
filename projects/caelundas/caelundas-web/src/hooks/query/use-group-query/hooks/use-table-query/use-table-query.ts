import { toGroupLevelsQuery } from "../../../../query-data/use-group-levels/use-group-levels.utilities";
import { useRowBuilders } from "../use-row-builders/use-row-builders";

import type { LayoutDatabaseTableProperties } from "../../../../../components/layouts/layout-database-table/layout-database-table";
import type { TableColumn } from "../../../../../components/layouts/layout-database-table/layout-database-table.types";
import type { GroupLevelsQuery } from "../../../../query-data/use-group-levels/use-group-levels.types";

// 🧩 Hook

/**
 * The read of the table's groups: its days, grouping, filter, sort, the columns it counts and the page it stands on.
 */
export function useTableQuery(
  properties: Readonly<LayoutDatabaseTableProperties>,
  columns: readonly TableColumn[],
): GroupLevelsQuery {
  const { anchor, colorOf, filter, grouping, lastDay, pageQuery, sort } =
    properties;

  // 🪝 Hooks
  const { getRangeDates } = useRowBuilders();

  // 🏗 Setup
  const days = getRangeDates(anchor, lastDay);

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  // The read is named by its value, so it needs no stable identity.
  return toGroupLevelsQuery({
    columns,
    days: [days.first, days.last],
    filter,
    grouping,
    isColored: colorOf !== undefined,
    page: pageQuery,
    selected: properties.columns,
    sort,
  });
}
