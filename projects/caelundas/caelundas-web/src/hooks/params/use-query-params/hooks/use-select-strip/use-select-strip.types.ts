import type { TableColumn } from "../../../../../components/layouts/table/table.types";
import type { CascaderNode } from "@codebase/presentation";

// 🏷️ Types

/**
 * The columns shown, the choices, and the handlers that write the link.
 */
export interface UseSelectStripResult {
  handleColumnsChange: (columns: readonly string[] | undefined) => void;
  /**
   * Moves the column at an index one place along the order.
   */
  handleMove: (index: number, step: -1 | 1) => void;
  /**
   * Keeps the one column and drops the rest.
   */
  handleOnly: (id: string) => void;
  /**
   * Drops the column at an index; none left means the defaults.
   */
  handleRemove: (index: number) => void;
  ids: readonly string[];
  items: CascaderNode[];
  shown: TableColumn[];
}
