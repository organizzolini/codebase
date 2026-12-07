import type { ReactNode } from "react";

// 🏷️ Types

/**
 * What the toolbar reads of the slots the page hands it.
 */
export interface UseCalendarToolbarResult {
  /**
   * Whether a slot the page handed the toolbar holds anything to draw.
   */
  hasContent: (node: ReactNode) => boolean;
}
