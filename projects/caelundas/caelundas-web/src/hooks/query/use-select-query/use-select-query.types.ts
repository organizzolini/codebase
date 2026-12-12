// 🏷️ Types

/**
 * The link's columns or metrics for a layout, and their handlers.
 */
export interface UseSelectQueryResult {
  /** Whether the link names none, so the layout's defaults stand. */
  isDefault: boolean;
  /** Writes the selection, none for the defaults; columns also drop the sorts of a hidden one and return to the first page. */
  onChange: (selection: readonly string[]) => void;
  /** Clears the selection to the layout's defaults. */
  onReset: () => void;
  /** The column ids (table) or metric slugs (the other layouts) the link names, none by default. */
  value: readonly string[];
}
