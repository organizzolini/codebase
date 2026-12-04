import type { TimelineGroup } from "../../../components/calendar-display/calendar-timeline/calendar-timeline.types";
import type { GanttColumn, GanttResource } from "@codebase/presentation";
import type { ReactNode } from "react";

// 🏷️ Types

/**
 * The timeline's tree panel: how its rows are named and counted.
 */
export interface UseRowColumnsResult {
  /**
   * A renderer of the rows' names, each led by its icon, tinted with its group's color, and a group's a caret toggle.
   */
  createRowLabelRenderer: (
    groups: ReadonlyMap<string, TimelineGroup>,
    levelIcons: readonly (string | undefined)[],
    onToggle: (id: string) => void,
  ) => (properties: {
    collapsed: boolean;
    isGroup: boolean;
    resource: GanttResource;
  }) => ReactNode;
  /**
   * The icon of each grouping level's field, for a derived field such as a period.
   */
  getLevelIcons: (levelsKey: string) => (string | undefined)[];
  /**
   * The tree panel's one extra column: how many distinct events each row holds.
   */
  toCountColumns: (counts: ReadonlyMap<string, number>) => GanttColumn[];
  // TODO: Declare what the hook returns.
}
