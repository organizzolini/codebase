import { useMemo } from "react";

import { createEventGroupFields } from "../../../../../../../query-bar/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.utilities";
import {
  GROUP_COLUMN,
  NO_COLUMNS,
  NUMBER_COLUMN,
} from "../../layout-database-table.constants";
import { useTable } from "../use-table/use-table";

import type { LayoutDatabaseTableProperties } from "../../layout-database-table";
import type { UseTableColumnsResult } from "./use-table-columns.types";

// 🧩 Hook

/**
 * The table's columns: the group column for a grouped table, else the number column, then the ones the link names.
 */
export function useTableColumns(
  properties: Readonly<
    Pick<
      LayoutDatabaseTableProperties,
      "columns" | "grouping" | "valuedAttributes"
    >
  >,
): UseTableColumnsResult {
  const {
    columns: columnIds = NO_COLUMNS,
    grouping,
    valuedAttributes,
  } = properties;

  // 🪝 Hooks
  const { resolveColumns } = useTable();

  // 🏗 Setup
  const grouped = grouping.facets.length > 0;

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    columns: useMemo(
      () => [
        grouped ? GROUP_COLUMN : NUMBER_COLUMN,
        ...resolveColumns(columnIds, createEventGroupFields(valuedAttributes)),
      ],
      [columnIds, valuedAttributes, grouped, resolveColumns],
    ),
  };
}
