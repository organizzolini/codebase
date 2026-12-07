import type { LayoutChange } from "../../use-layout-parameters.types";

// 🏷️ Types

/**
 * The writer of layout changes to the link.
 */
export interface UseLayoutWriterResult {
  /**
   * Writes a change over the link, as a new history entry unless it replaces.
   */
  write: (change: Readonly<LayoutChange>, replace?: boolean) => void;
}
