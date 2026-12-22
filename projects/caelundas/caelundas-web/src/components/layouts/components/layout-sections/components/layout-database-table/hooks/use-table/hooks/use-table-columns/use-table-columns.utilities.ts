import { PATH_SEPARATOR } from "../../../../../../../../../calendar-frame/events-api.constants";
import { TAG_FIELD_PREFIX } from "../../../../../../../../../query-bar/components/filter-strip/hooks/use-filter-query/event-filters.constants";
import {
  BASE_COLUMNS,
  DEFAULT_COLUMN_IDS,
} from "../../../../layout-database-table.constants";

import type { EventGroupField } from "../../../../../../../../../query-bar/components/group-strip/hooks/use-group-query/event-groups.types";
import type { TableColumn } from "../../../../layout-database-table.types";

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
    const root = field.id.replace(TAG_FIELD_PREFIX, "");

    if (field.id === id) {
      return { id, kind: "tag", label: field.label, prefix: root };
    }

    for (const node of field.nodes) {
      if (node.id === id) {
        // A node's path starts beneath its root, an event tag's path at it.
        return {
          id,
          kind: "tag",
          label: [field.label, ...node.names].join(" › "),
          name: node.name,
          prefix: `${root}${PATH_SEPARATOR}${node.path}`,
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
