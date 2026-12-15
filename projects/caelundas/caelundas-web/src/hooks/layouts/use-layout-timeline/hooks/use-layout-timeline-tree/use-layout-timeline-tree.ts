import {
  COMPACT_TREE,
  TREE,
} from "../../../../../components/layouts/layout-timeline/layout-timeline.constants";

import { useGanttGroups } from "./hooks/use-gantt-groups/use-gantt-groups";
import { useTreePanelFit } from "./hooks/use-tree-panel-fit/use-tree-panel-fit";

import type {
  UseLayoutTimelineTreeOptions,
  UseLayoutTimelineTreeResult,
} from "./use-layout-timeline-tree.types";

// 🧩 Hook

/**
 * Gives the Gantt its group rows, which open and close, and fits the names column to the rows showing.
 */
export function useLayoutTimelineTree(
  options: Readonly<UseLayoutTimelineTreeOptions>,
): UseLayoutTimelineTreeResult {
  const { compact, grouping, open, resources, rows } = options;

  // 🪝 Hooks
  const groups = useGanttGroups(rows, grouping, open);
  // The names column fits the widest row showing, so it follows every open and close.
  const { panel, style } = useTreePanelFit(
    resources,
    groups.collapsedGroups,
    compact ? COMPACT_TREE : TREE,
  );

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { groups, panel, style };
}
