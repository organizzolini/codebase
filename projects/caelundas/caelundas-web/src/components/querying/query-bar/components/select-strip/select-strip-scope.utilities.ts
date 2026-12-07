import {
  BASE_COLUMNS,
  DEFAULT_COLUMN_IDS,
} from "../../../../layouts/table/table.constants";

import type { EventSelectionInput } from "../../../../../graphql/generated/operations";

// 🌎 Public Functions

/**
 * The ids of the columns the table shows: the link's, else the defaults.
 */
export function getSelectedColumnIds(
  columns: readonly string[] | undefined,
): readonly string[] {
  return columns === undefined || columns.length === 0
    ? DEFAULT_COLUMN_IDS
    : columns;
}

/**
 * The table's selection: the columns shown and, unless colors read every tag, the tags beneath the tag columns shown.
 */
export function toEventSelectInput(
  columns: readonly string[] | undefined,
  isColored: boolean,
): EventSelectionInput {
  const selected = getSelectedColumnIds(columns);
  const baseIds = new Set<string>(BASE_COLUMNS.map((column) => column.id));
  const chosen = selected.filter((id) => baseIds.has(id));

  return isColored
    ? { columns: chosen }
    : { columns: chosen, tags: selected.filter((id) => !baseIds.has(id)) };
}

// 🔏 Private Functions
