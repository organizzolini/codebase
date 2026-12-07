import type { TableColumn } from "../../../../../components/layouts/table/table.types";
import type { CascaderNode } from "@codebase/presentation";

// 🏷️ Types

/**
 * The columns shown, the choices, and the handlers that write the link.
 */
export interface UseSelectStripResult {
  /**
   *Replaces one column at its current place, deduplicating if already shown.
   */
  handleColumnReplace: (currentId: string, picked: string) => void;
  /**
   * Writes the columns a click on the list leaves ticked; none means the defaults.
   */
  handleColumnsPick: (next: readonly string[]) => void;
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
  /**
   * Whether a row can be ticked as a column: not the Tag row, nor a folder.
   */
  isColumnChoice: (node: Readonly<CascaderNode>) => boolean;
  items: CascaderNode[];
  shown: TableColumn[];
}
