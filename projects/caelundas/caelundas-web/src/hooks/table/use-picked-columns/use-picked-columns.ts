import { useMemo } from "react";

import {
  GROUP_COLUMN,
  NUMBER_COLUMN,
} from "../../../components/calendar-display/calendar-table/calendar-table.constants";
import { createEventGroupFields } from "../../../components/calendar-query/calendar-group-strip/components/event-group-model/event-group-fields.utilities";
import { useTableColumns } from "../use-table-columns/use-table-columns";

import type { EventFacet } from "../../../components/calendar-display/events-calendar/components/calendar-loader/calendar-records.types";
import type { UsePickedColumnsResult } from "./use-picked-columns.types";

// 🧩 Hook

/**
 * Resolves the columns the table shows from the ids picked, and how wide they make it.
 */
export function usePickedColumns(
  columnIds: readonly string[],
  facets: readonly EventFacet[],
  grouped: boolean,
): UsePickedColumnsResult {
  // 🪝 Hooks
  const { getTableWidth, resolveColumns } = useTableColumns();

  // 🏗 Setup
  const { columns, fields } = useMemo(() => {
    const groupFields = createEventGroupFields(facets);
    const picked = resolveColumns(columnIds, groupFields);

    return {
      columns: [grouped ? GROUP_COLUMN : NUMBER_COLUMN, ...picked],
      fields: groupFields,
    };
  }, [columnIds, facets, grouped, resolveColumns]);
  const tableStyle = { width: getTableWidth(columns) };

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { columns, fields, tableStyle };
}
