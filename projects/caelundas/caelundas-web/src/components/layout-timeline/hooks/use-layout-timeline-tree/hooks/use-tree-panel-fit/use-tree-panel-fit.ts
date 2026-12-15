import { useMemo } from "react";

import { useTreeWidth } from "./hooks/use-tree-width/use-tree-width";

import type { TreePanelBase } from "./hooks/use-tree-width/use-tree-width.types";
import type { UseTreePanelFitResult } from "./use-tree-panel-fit.types";
import type { GanttResource } from "@codebase/presentation";

// 🧩 Hook

/**
 * Fits the tree panel to the rows showing, so it widens and narrows as groups open and close.
 */
export function useTreePanelFit(
  resources: readonly GanttResource[],
  collapsed: readonly string[],
  base: Readonly<TreePanelBase>,
): UseTreePanelFitResult {
  // 🪝 Hooks
  const { measureTreePanel, toTreePaneStyle } = useTreeWidth();
  const panel = useMemo(
    () => measureTreePanel(resources, collapsed, base),
    [base, collapsed, resources],
  );

  // 🏗 Setup
  const style = useMemo(() => toTreePaneStyle(panel.width), [panel.width]);

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { panel, style };
}
