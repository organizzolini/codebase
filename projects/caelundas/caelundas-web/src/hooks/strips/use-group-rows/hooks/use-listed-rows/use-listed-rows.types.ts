import type { TagItemRow } from "../../../../../components/calendar-query/calendar-group-strip/calendar-group-strip.types";
import type { CascaderNode } from "@codebase/presentation";

// 🏷️ Types

/**
 * Holds nestTagItems, isOfferedRow, dropListedRows.
 */
export interface UseListedRowsResult {
  /**
   * Drops a repeated tag and the rows beneath it when a menu lists each tag once.
   */
  dropListedRows: (
    rows: readonly TagItemRow[],
    leaves: boolean,
  ) => TagItemRow[];
  /**
   * Whether a row can be ticked: any but a folder, which only opens its tags.
   */
  isOfferedRow: (node: Readonly<CascaderNode>) => boolean;
  /**
   * Nests rows depth first under each parent, a Sign root's Element, Modality and Polarity inside its Zodiac.
   */
  nestTagItems: (rows: readonly TagItemRow[]) => CascaderNode[];
  // TODO: Declare what the hook returns.
}
