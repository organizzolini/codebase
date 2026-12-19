import type {
  EventFilterGroupInput,
  EventGroupLevelInput,
  EventsReadQuery,
  PageQuery,
} from "../../../../../../../../../layout-groups-provider/hooks/use-group-levels/events-api.types";
import type { ChosenMetrics } from "../../../../../../../../../metric-catalog-provider/hooks/use-catalog-status/calendar-metrics.types";
import type { EventFilterQuery } from "../../../../../../../../../query-bar/components/filter-strip/hooks/use-filter-query/event-filters.types";
import type { TimelineScale } from "../../../../../../../../../query-bar/components/layout-strip/hooks/use-layout-parameters/layout-names.types";
import type { QuerySortLevel } from "../../../../../../../../../query-bar/components/sort-strip/sort-strip.types";
import type { TableColumn } from "../../../../../../../layout-database-table/layout-database-table.types";

// 🏷️ Types

/**
 * What a load asks: filters, grouping, and the events' query.
 */
export interface LoadQueries {
  /**
   * The filter the link holds, or the default view's.
   */
  effectiveFilter: EventFilterQuery | undefined;
  /**
   * The filter as the API reads it; null when none.
   */
  filter: EventFilterGroupInput | null;
  grouping: EventGroupLevelInput[];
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
  filter: EventFilterGroupInput | null;
  /**
   * Groupable parent tag keys from facets for scoping default `tag:*` levels.
   */
  groupableParents?: readonly string[] | undefined;
  grouping: readonly EventGroupLevelInput[];
  /**
   * The open groups the layout reads.
   */
  open: readonly string[];
  /**
   * Groupable parent tag keys whose child tags Charts previews.
   */
  previews?: readonly string[] | undefined;
  scale: TimelineScale;
  sort: readonly QuerySortLevel[];
  table: TableInputs;
}
