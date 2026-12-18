import type { EventGroupLevelInput } from "../../../../../../../../graphql/generated/operations";
import type { UseLayoutOpenResult } from "../../../../../../../calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-layout-group-expansion/hooks/use-layout-open/use-layout-open.types";
import type { TimelineRows } from "../../layout-timeline.types";
import type { UseGanttGroupsResult } from "./hooks/use-gantt-groups/use-gantt-groups.types";
import type { TreePanelBase } from "./hooks/use-tree-width/use-tree-width.types";
import type { GanttResource } from "@codebase/presentation";
import type { CSSProperties } from "react";

// 🏷️ Types

/**
 * Source rows, drawn rows, and whether the names column is narrow.
 */
export interface UseLayoutTimelineTreeOptions {
  /**
   * Narrows the row names for a phone, leaving the time more room.
   */
  compact: boolean;
  grouping: readonly EventGroupLevelInput[];
  /**
   * The open groups, shared with the other layouts or the timeline's own.
   */
  open: Pick<UseLayoutOpenResult, "dispatch" | "state">;
  /**
   * The rows drawn, lanes included, whose names the column fits.
   */
  resources: readonly GanttResource[];
  rows: TimelineRows;
}

/**
 * The Gantt's group props, tree panel, and the pane-width style.
 */
export interface UseLayoutTimelineTreeResult {
  groups: UseGanttGroupsResult;
  panel: TreePanelBase;
  style: CSSProperties;
}
