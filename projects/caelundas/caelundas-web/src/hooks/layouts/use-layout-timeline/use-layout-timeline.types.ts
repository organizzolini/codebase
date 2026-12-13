import type { TimelineBar } from "../../../components/events/event-timeline/event-timeline.types";
import type { UseTableOpenResult } from "../../query/use-group-query/hooks/use-table-open/use-table-open.types";
import type { TimelineScale } from "../use-layout-parameters/layout-names.types";
import type { UseLayoutTimelineBarDialogResult } from "./hooks/use-layout-timeline-bar-dialog/use-layout-timeline-bar-dialog.types";
import type { UseLayoutTimelineRowsOptions } from "./hooks/use-layout-timeline-rows/use-layout-timeline-rows.types";
import type { UseLayoutTimelineScaleResult } from "./hooks/use-layout-timeline-scale/use-layout-timeline-scale.types";
import type { UseTimelineGroupsResult } from "./hooks/use-layout-timeline-tree/hooks/use-timeline-groups/use-timeline-groups.types";
import type { TreePanelBase } from "./hooks/use-layout-timeline-tree/hooks/use-tree-width/use-tree-width.types";
import type {
  GanttColumn,
  GanttEvent,
  GanttResource,
} from "@codebase/presentation";
import type { CSSProperties } from "react";

// 🏷️ Types

/**
 * What the timeline reads from its parts above it: the groups its levels loaded, and the open groups.
 */
export interface UseLayoutTimelineData {
  groups: UseLayoutTimelineRowsOptions["groups"];
  open: Pick<UseTableOpenResult, "dispatch" | "state">;
}

/**
 * The events and how the timeline draws them.
 */
export interface UseLayoutTimelineOptions extends Omit<
  UseLayoutTimelineRowsOptions,
  "expanded" | "groups"
> {
  /**
   * Narrows the row names for a phone, leaving the time more room.
   */
  compact: boolean;
  scale: TimelineScale;
  timeZone: string;
}

/**
 * What the timeline's Gantt is given.
 */
export interface UseLayoutTimelineResult
  extends
    Pick<UseLayoutTimelineBarDialogResult, "dialog" | "handleEventClick">,
    Pick<
      UseLayoutTimelineScaleResult,
      "handleZoomChange" | "zoom" | "zoomRange"
    > {
  /**
   * The tree panel's extra column of event counts.
   */
  columns: GanttColumn[];
  /**
   * The closed groups, their change handler and the row labels.
   */
  groups: UseTimelineGroupsResult;
  /**
   * The rows drawn, lanes included.
   */
  resources: GanttResource[];
  /**
   * Sets the body whose scroll and size decide the rows in view.
   */
  setContainer: (container: HTMLDivElement | null) => void;
  /**
   * The bars of the rows in view.
   */
  shownBars: GanttEvent<TimelineBar>[];
  treePanel: TreePanelBase;
  /**
   * The style that holds the pane at its fitted width.
   */
  treeStyle: CSSProperties;
}
