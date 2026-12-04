import { useMemo } from "react";

import { COUNT_COLUMN_WIDTH } from "../../../components/calendar-display/calendar-timeline/calendar-timeline.constants";
import {
  CARET_WIDTH,
  CHARACTER_WIDTH,
  INDENT_WIDTH,
  MAX_TREE_SHARE,
  NAME_CHROME_WIDTH,
  PANE_GUTTER_WIDTH,
  REM_WIDTH,
  WIDTH_STEP,
} from "../../../components/calendar-display/calendar-timeline/components/timeline-tree-width/timeline-tree-width.constants";

import type {
  TreeLimits,
  TreePanelBase,
  TreeWidths,
} from "../../../components/calendar-display/calendar-timeline/components/timeline-tree-width/timeline-tree-width.types";
import type { UseTreeWidthResult } from "./use-tree-width.types";
import type { GanttResource } from "@codebase/presentation";
import type { CSSProperties } from "react";

// 🧩 Hook

/**
 * Measures the timeline's tree panel: the width its rows need, within the window's share.
 */
export function useTreeWidth(): UseTreeWidthResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    const getMaximumNameWidth = (minimum: number): number =>
      Math.max(
        minimum,
        Math.floor(window.innerWidth * MAX_TREE_SHARE) -
          COUNT_COLUMN_WIDTH -
          PANE_GUTTER_WIDTH,
      );
    const measureRow = (
      title: string,
      depth: number,
      children: readonly GanttResource[],
    ): number => {
      if (title === "") {
        return 0;
      }

      return (
        depth * INDENT_WIDTH +
        NAME_CHROME_WIDTH +
        (children.length > 0 ? CARET_WIDTH : 0) +
        title.length * CHARACTER_WIDTH
      );
    };
    const measureTreeWidths = (
      resources: readonly GanttResource[],
      collapsed: readonly string[],
      limits: Readonly<TreeLimits>,
    ): TreeWidths => {
      const closed = new Set(collapsed);
      const stack = resources.map((resource) => ({ depth: 0, resource }));
      let needed = 0;

      for (let next = stack.pop(); next !== undefined; next = stack.pop()) {
        const { depth, resource } = next;
        const children = resource.children ?? [];

        needed = Math.max(needed, measureRow(resource.title, depth, children));
        if (!closed.has(resource.id)) {
          stack.push(
            ...children.map((child) => ({ depth: depth + 1, resource: child })),
          );
        }
      }

      const clamped = Math.min(Math.max(needed, limits.min), limits.max);
      const name = Math.ceil(clamped / WIDTH_STEP) * WIDTH_STEP;

      return { name, pane: name + COUNT_COLUMN_WIDTH + PANE_GUTTER_WIDTH };
    };
    const measureTreePanel = (
      resources: readonly GanttResource[],
      collapsed: readonly string[],
      panel: Readonly<TreePanelBase>,
    ): TreePanelBase => {
      const { name, pane } = measureTreeWidths(resources, collapsed, {
        max: getMaximumNameWidth(panel.nameColumnWidth),
        min: panel.nameColumnWidth,
      });

      return { ...panel, nameColumnWidth: name, width: pane };
    };
    const toTreePaneStyle = (pane: number): CSSProperties =>
      Object.fromEntries([
        [
          "--timeline-tree-width",
          `min(${pane / REM_WIDTH}rem, ${MAX_TREE_SHARE * 100}%)`,
        ],
      ]);

    return {
      getMaximumNameWidth,
      measureTreePanel,
      measureTreeWidths,
      toTreePaneStyle,
    };
  }, []);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
