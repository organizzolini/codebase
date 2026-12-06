import { useMemo } from "react";

import { moveListItem } from "../../../../../components/controls/chip/components/chip-menu/chip-menu.utilities";
import {
  DEFAULT_COLUMN_IDS,
  NO_COLUMNS,
} from "../../../../../components/layouts/table/table.constants";
import { resolveColumns } from "../../../../../components/layouts/table/table.utilities";
import { createEventGroupFields } from "../../../../../components/querying/query-bar/components/group-strip/components/event-group-model/event-group-fields.utilities";
import { useSelecting } from "../use-selecting/use-selecting";

import { createColumnItems, toColumnIds } from "./use-select-strip.utilities";

import type { FacetFieldsFragment } from "../../../../../graphql/generated/operations";
import type { UseSelectStripResult } from "./use-select-strip.types";

// 🧩 Hook

/**
 * Resolves the table's columns from the link and the facets, and writes the moves, removals and picks made in the Select strip.
 */
export function useSelectStrip(
  facets: readonly FacetFieldsFragment[] = [],
): UseSelectStripResult {
  // 🪝 Hooks
  const { columns = NO_COLUMNS, handleColumnsChange } = useSelecting(facets);
  const fields = useMemo(() => createEventGroupFields(facets), [facets]);
  const items = useMemo(() => createColumnItems(fields), [fields]);

  // 🏗 Setup
  const ids = columns.length === 0 ? DEFAULT_COLUMN_IDS : columns;
  const shown = useMemo(() => resolveColumns(ids, fields), [fields, ids]);
  const order = shown.map((entry) => entry.id);

  // 💪 Handlers
  const handleMove = (index: number, step: -1 | 1): void => {
    handleColumnsChange(moveListItem(order, index, step));
  };
  const handleOnly = (id: string): void => {
    handleColumnsChange(toColumnIds([id], ids));
  };
  const handleRemove = (index: number): void => {
    handleColumnsChange(
      toColumnIds(
        order.filter((_entry, at) => at !== index),
        ids,
      ),
    );
  };

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    handleColumnsChange,
    handleMove,
    handleOnly,
    handleRemove,
    ids,
    items,
    shown,
  };
}
