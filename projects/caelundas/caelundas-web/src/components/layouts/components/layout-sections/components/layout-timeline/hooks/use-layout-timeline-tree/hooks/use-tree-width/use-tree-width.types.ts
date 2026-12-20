import type { GanttResource } from "@codebase/presentation";
import type { CSSProperties } from "react";

// 🏷️ Types

/**
 * The widths the names column may take, in pixels.
 */
export interface TreeLimits {
  max: number;
  min: number;
}

/**
 * A tree panel set at its least: the names column's width.
 */
export interface TreePanelBase {
  minWidth?: number;
  nameColumnWidth: number;
  width: number;
}

/**
 * The widths the tree pane takes, in pixels.
 */
export interface TreeWidths {
  /**
   * The names column, which fits its widest visible row.
   */
  name: number;
  /**
   * The whole pane: the names column, the count column, and a gutter.
   */
  pane: number;
}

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
