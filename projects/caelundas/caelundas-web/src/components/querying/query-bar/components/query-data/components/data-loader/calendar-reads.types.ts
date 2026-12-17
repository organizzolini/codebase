import type {
  EventFilterGroupInput,
  EventGroupLevelInput,
} from "../../../../../../../graphql/generated/operations";
import type { TimelineScale } from "../../../../../../../hooks/layouts/use-layout-parameters/layout-names.types";
import type { TableColumn } from "../../../../../../layouts/layout-database-table/layout-database-table.types";
import type { EventFilterQuery } from "../../../filter-strip/components/event-filter-model/event-filters.types";
import type { QuerySortLevel } from "../../../sort-strip/sort-strip.types";
import type { EventsReadQuery, PageQuery } from "../data-api/events-api.types";
import type { ChosenMetrics } from "./calendar-metrics.types";

// 🏷️ Types

/**
 * What a load asks of the events: the filter in both forms, the grouping, and the events' query.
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
 * What the table's tree is read by, beside the filter, grouping and sort every tree has.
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
 * What every layout's tree is planned from: its filter, grouping and sort, the open groups it reads, and what its own layout adds.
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
  grouping: readonly EventGroupLevelInput[];
  /**
   * The open groups the layout reads.
   */
  open: readonly string[];
  scale: TimelineScale;
  sort: readonly QuerySortLevel[];
  table: TableInputs;
}
