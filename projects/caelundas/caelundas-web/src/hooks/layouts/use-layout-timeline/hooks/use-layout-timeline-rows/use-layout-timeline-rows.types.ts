import type { TimelineRows } from "../../../../../components/layouts/layout-timeline/layout-timeline.types";
import type {
  CalendarEventRecord,
  GroupOrder,
} from "../../../../../components/querying/query-bar/components/query-data/components/data-loader/calendar-records.types";
import type {
  EventGroupLevelInput,
  FacetFieldsFragment,
} from "../../../../../graphql/generated/operations";
import type { GanttColumn } from "@codebase/presentation";

// 🏷️ Types

/**
 * The events to lay out, and how the rows group and color them.
 */
export interface UseLayoutTimelineRowsOptions {
  events: readonly CalendarEventRecord[];
  /**
   * The facets the grouping's fields are made from.
   */
  facets: readonly FacetFieldsFragment[];
  /**
   * The colors of the groups by tag id; absent when colors are off.
   */
  groupColors?: ReadonlyMap<string, string> | undefined;
  grouping: readonly EventGroupLevelInput[];
  /**
   * The order the API gave the groups; as built when absent.
   */
  groupOrder?: null | readonly GroupOrder[] | undefined;
}

/**
 * The timeline's rows and bars, and its count column.
 */
export interface UseLayoutTimelineRowsResult {
  /**
   * The tree panel's extra column of event counts.
   */
  columns: GanttColumn[];
  rows: TimelineRows;
}
