import {
  COMPACT_TREE,
  TREE,
} from "../../../../../components/layouts/layout-timeline/layout-timeline.constants";

import { useTimelineGroups } from "./hooks/use-timeline-groups/use-timeline-groups";
import { useTimelineTree } from "./hooks/use-timeline-tree/use-timeline-tree";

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
  const groups = useTimelineGroups(rows, grouping, open);
  // The names column fits the widest row showing, so it follows every open and close.
  const { panel, style } = useTimelineTree(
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
