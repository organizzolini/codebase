import type { ViewSelection } from "../../../../../components/querying/query-bar/components/view-strip/view-strip.types";

// 🏷️ Types

/**
 * The handler that writes a picked view.
 */
export interface UseViewingResult {
  handleViewSelect: (selection: ViewSelection) => void;
}
