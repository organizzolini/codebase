import { useMemo } from "react";

import {
  GROUP_COLUMN,
  NO_COLUMNS,
  NUMBER_COLUMN,
} from "../../../../../components/layouts/layout-database-table/layout-database-table.constants";
import { createEventGroupFields } from "../../../../../components/querying/query-bar/components/query-data/components/data-search/calendar-search.utilities";
import { useTable } from "../../../../layout-database-table/use-table/use-table";

import type { LayoutDatabaseTableProperties } from "../../../../../components/layouts/layout-database-table/layout-database-table";
import type { TableColumn } from "../../../../../components/layouts/layout-database-table/layout-database-table.types";

// 🧩 Hook

/**
 * The table's columns: the group column for a grouped table, else the number column, then the ones the link names.
 */
export function useTableColumns(
  properties: Readonly<
    Pick<LayoutDatabaseTableProperties, "columns" | "facets" | "grouping">
  >,
): readonly TableColumn[] {
  const { columns: columnIds = NO_COLUMNS, facets, grouping } = properties;

  // 🪝 Hooks
  const { resolveColumns } = useTable();

  // 🏗 Setup
  const grouped = grouping.length > 0;

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return useMemo(
    () => [
      grouped ? GROUP_COLUMN : NUMBER_COLUMN,
      ...resolveColumns(columnIds, createEventGroupFields(facets)),
    ],
    [columnIds, facets, grouped, resolveColumns],
  );
}
