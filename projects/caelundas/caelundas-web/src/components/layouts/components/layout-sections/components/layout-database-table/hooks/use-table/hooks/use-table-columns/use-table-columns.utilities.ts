import { NAME_COLUMN } from "../../../../../../../../../query-bar/query-string.constants";
import {
  BASE_COLUMNS,
  DEFAULT_COLUMN_IDS,
} from "../../../../layout-database-table.constants";

import type { EventGroupField } from "../../../../../../../../../query-bar/hooks/use-group-query/event-groups.types";
import type { TableColumn } from "../../../../layout-database-table.types";

// 🌎 Public Functions

/**
 * The column an id names: a base column or an attribute field.
 */
export function findColumn(
  id: string,
  fields: readonly EventGroupField[],
): TableColumn | undefined {
  // The answer names each event field; the name is no attribute.
  const labels = new Map<string, string>([
    [NAME_COLUMN.slug, NAME_COLUMN.name],
  ]);

  for (const { eventField } of fields) {
    if (eventField) labels.set(eventField.slug, eventField.name);
  }

  // Loops rather than searching callbacks keep the call stacks shallow.
  for (const column of BASE_COLUMNS) {
    if (column.id === id) return { ...column, label: labels.get(id) ?? id };
  }

  for (const field of fields) {
    if (field.id === id) {
      return { id, kind: "attribute", label: field.label, prefix: field.id };
    }
  }

  return undefined;
}

/**
 * The columns a link's ids name, in order; unknown ids are left out and none means the defaults.
 */
export function resolveColumns(
  ids: readonly string[] | undefined,
  fields: readonly EventGroupField[],
): TableColumn[] {
  const columns: TableColumn[] = [];
  const seen = new Set<string>();

  for (const id of ids === undefined || ids.length === 0
    ? DEFAULT_COLUMN_IDS
    : ids) {
    const column = findColumn(id, fields);

    if (column !== undefined && !seen.has(id)) {
      seen.add(id);
      columns.push(column);
    }
  }

  return columns;
}

// 🔏 Private Functions
