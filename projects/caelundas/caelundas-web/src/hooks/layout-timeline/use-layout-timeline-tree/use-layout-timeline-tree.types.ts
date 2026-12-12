import type { TreePanelBase } from "../../../components/layouts/layout-timeline/components/timeline-tree-width/timeline-tree-width.types";
import type { TimelineRows } from "../../../components/layouts/layout-timeline/layout-timeline.types";
import type { EventGroupLevelInput } from "../../../graphql/generated/operations";
import type { UseTimelineGroupsResult } from "../use-timeline-groups/use-timeline-groups.types";
import type { GanttResource } from "@codebase/presentation";
import type { CSSProperties } from "react";

// 🏷️ Types

/**
 * The rows the groups are read from, the rows drawn, and whether the names column is narrow.
 */
export interface UseLayoutTimelineTreeOptions {
  /**
   * Narrows the row names for a phone, leaving the time more room.
   */
  compact: boolean;
  grouping: readonly EventGroupLevelInput[];
  /**
   * The rows drawn, lanes included, whose names the column fits.
   */
  resources: readonly GanttResource[];
  rows: TimelineRows;
}

/**
 * The Gantt's group props, its tree panel, and the style that holds the pane's width.
 */
export interface UseLayoutTimelineTreeResult {
  groups: UseTimelineGroupsResult;
  panel: TreePanelBase;
  style: CSSProperties;
}
