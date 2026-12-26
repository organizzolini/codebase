import type { SortLevelInput } from "../../../../graphql/generated/operations";
import type {
  EventsReadQuery,
  LevelsGrouping,
  PageQuery,
} from "../../../calendar-frame/events-api.types";
import type { TimelineScale } from "../../../query-bar/hooks/use-layout-parameters/layout-names.types";
import type { ChosenMetrics } from "../layout-database-metrics/hooks/use-metric-values/calendar-metrics.types";
import type { TableColumn } from "./components/layout-database-table/layout-database-table.types";
import type { QueryFilterNode, QueryFilterRule } from "@codebase/presentation";

// 🏷️ Types

/**
 * What a load asks: filters, grouping, and the events' query.
 */
export interface LoadQueries {
  /**
   * The filter the link holds, or the default view's.
   */
  effectiveFilter: readonly QueryFilterRule[] | undefined;
  /**
   * The filter as the API reads it; null when none.
   */
  filter: null | QueryFilterNode;
  grouping: LevelsGrouping;
  selected: EventsReadQuery;
}

/**
 * What the table's tree adds: columns, colors, last day, page, shown.
 */
export interface TableInputs {
  columnIds: readonly string[] | undefined;
  hasColors: boolean;
  lastDay: string | undefined;
  pageQuery: PageQuery;
  /**
   * The columns the table shows, counted in each group.
   */
  shown: readonly TableColumn[];
}

/**
 * What every layout's tree is planned from, and what its layout adds.
 */
export interface TreeInputs {
  anchor: Date;
  chosen: ChosenMetrics | null;
  /**
   * Whether the metrics are read against the period before.
   */
  compare: boolean;
  days: readonly [string, string];
  filter: null | QueryFilterNode;
  grouping: LevelsGrouping;
  /**
   * The open groups the layout reads.
   */
  open: readonly string[];
  scale: TimelineScale;
  sort: readonly SortLevelInput[];
  table: TableInputs;
}
