import type {
  TreeLimits,
  TreePanelBase,
  TreeWidths,
} from "../../../components/layouts/layout-timeline/components/timeline-tree-width/timeline-tree-width.types";
import type { GanttResource } from "@codebase/presentation";
import type { CSSProperties } from "react";

// 🏷️ Types

/**
 * What tree width gives.
 */
export interface UseTreeWidthResult {
  /**
   * The most the names column may take: a share.
   */
  getMaximumNameWidth: (minimum: number) => number;
  /**
   * The tree panel's set widths, its names column fitted.
   */
  measureTreePanel: (
    resources: readonly GanttResource[],
    collapsed: readonly string[],
    panel: Readonly<TreePanelBase>,
  ) => TreePanelBase;
  /**
   * The widths that fit the widest of the rows showing, clamped.
   */
  measureTreeWidths: (
    resources: readonly GanttResource[],
    collapsed: readonly string[],
    limits: Readonly<TreeLimits>,
  ) => TreeWidths;
  /**
   * The style that keeps the tree pane at least this wide.
   */
  toTreePaneStyle: (pane: number) => CSSProperties;
}
