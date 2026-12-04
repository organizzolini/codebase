import type { ReactElement } from "react";

// 🏷️ Types

/**
 * Renders the Filters button with its active count.
 */
export interface UseFiltersButtonResult {
  /**
   * The Filter button, badged with the count of finished rules; an element.
   */
  renderFiltersButton: (activeCount: number) => ReactElement;
  // TODO: Declare what the hook returns.
}
