import type {
  TreeLimits,
  TreePanelBase,
  TreeWidths,
} from "../../../components/calendar-display/calendar-timeline/components/timeline-tree-width/timeline-tree-width.types";
import type { GanttResource } from "@codebase/presentation";
import type { CSSProperties } from "react";

// 🏷️ Types

/**
 * The measures of the timeline's tree panel.
 */
export interface UseTreeWidthResult {
  /**
   * The most the names column may take: a share of the window, less the columns beside it.
   */
  getMaximumNameWidth: (minimum: number) => number;
  /**
   * The tree panel's set widths, its names column fitted to the rows showing.
   */
  measureTreePanel: (
    resources: readonly GanttResource[],
    collapsed: readonly string[],
    panel: Readonly<TreePanelBase>,
  ) => TreePanelBase;
  /**
   * The widths that fit the widest of the rows showing, clamped to the limits and snapped up to a step.
   */
  measureTreeWidths: (
    resources: readonly GanttResource[],
    collapsed: readonly string[],
    limits: Readonly<TreeLimits>,
  ) => TreeWidths;
  /**
   * The style that keeps the tree pane at least this wide, yet within the window's share.
   */
  toTreePaneStyle: (pane: number) => CSSProperties;
  // TODO: Declare what the hook returns.
}
