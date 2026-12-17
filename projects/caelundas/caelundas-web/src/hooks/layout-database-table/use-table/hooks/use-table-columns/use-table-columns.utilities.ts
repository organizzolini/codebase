import {
  BASE_COLUMNS,
  DEFAULT_COLUMN_IDS,
} from "../../../../../components/layouts/layout-database-table/layout-database-table.constants";

import type { TableColumn } from "../../../../../components/layouts/layout-database-table/layout-database-table.types";
import type { EventGroupField } from "../../../../../components/querying/query-bar/components/group-strip/components/event-group-model/event-groups.types";

// 🌎 Public Functions

/**
 * The column an id names: a base column, a tag root, or a tag with tags beneath it.
 */
export function findColumn(
  id: string,
  fields: readonly EventGroupField[],
): TableColumn | undefined {
  // Loops rather than searching callbacks keep the call stacks shallow.
  for (const column of BASE_COLUMNS) {
    if (column.id === id) {
      return column;
    }
  }

  for (const field of fields) {
    if (field.id === id) {
      return { id, kind: "tag", label: field.label, prefix: field.label };
    }

    for (const node of field.nodes) {
      if (node.id === id) {
        // A node's path starts beneath its root, an event tag's path at it.
        return {
          id,
          kind: "tag",
          label: [field.label, ...node.path.split(" / ")].join(" › "),
          name: node.name,
          prefix: `${field.label} / ${node.path}`,
        };
      }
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
