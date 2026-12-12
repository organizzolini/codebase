import type { GanttResource } from "@codebase/presentation";
import type { ReactNode } from "react";

// 🏷️ Types

/**
 * What the row labels give.
 */
export interface UseRowLabelsResult {
  /**
   * Draws a row's name, in its group's color and led by its own icon.
   */
  renderLabel: (properties: {
    collapsed: boolean;
    isGroup: boolean;
    resource: GanttResource;
  }) => ReactNode;
}
