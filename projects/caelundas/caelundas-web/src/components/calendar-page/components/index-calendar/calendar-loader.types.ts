import type { FacetFieldsFragment } from "../../../../graphql/generated/operations";
import type {
  CalendarEventRecord,
  DateSpan,
  EventFilterGroupInput,
  EventGrouping,
  EventsDataset,
  FilterRule,
  PageData,
} from "../../../calendar-frame/events-api.types";
import type { LoadedMetrics } from "../../../layouts/components/layout-database-metrics/hooks/use-metric-values/calendar-metrics.types";
import type { MetricCatalog } from "../../../layouts/components/layout-database-metrics/layout-database-metrics.types";
import type { LayoutName } from "../../../query-bar/hooks/use-layout-parameters/layout-names.types";
import type { GroupTree } from "./components/layout-groups-provider/hooks/use-group-levels/hooks/use-group-level-store/calendar-group-tree.types";

// 🏷️ Types

/**
 * Everything the calendar page renders from one load.
 */
export interface CalendarData {
  anchor: Date;
  /**
   * Every metric there is, which tells a link's metrics from its tags.
   */
  catalog: MetricCatalog;
  dataset: EventsDataset | null;
  /**
   * Set only when no events were found.
   */
  emptiness: CalendarEmptiness | null;
  events: CalendarEventRecord[];
  /**
   * Every tag field and its values, which the filters offer.
   */
  facets: FacetFieldsFragment[];
  /**
   * The filter the events were read through: the link's, or undefined when none is set.
   */
  filter: readonly FilterRule[] | undefined;
  /**
   * The levels each event's `groups` were read for; the first colors events.
   */
  grouping: EventGrouping;
  /**
   * The open groups of a grouped month, timeline, table, charts or totals, read as the layout reads them; null on every other layout.
   */
  groups: GroupTree | null;
  /**
   * The layout the load was for, whichever the page shows.
   */
  layout: LayoutName | undefined;
  /**
   * The metrics a metric layout shows, read; null on every other layout.
   */
  metrics: LoadedMetrics | null;
  /**
   * The ungrouped table's page place; null on other layouts and grouped tables.
   */
  page: null | PageData;
}

/**
 * Why a period is empty: no data, out of range, filters.
 */
export type CalendarEmptiness =
  | {
      dataset: EventsDataset;
      /**
       * The covered day nearest the period: the first for a period before
       * the data, the last for one after it.
       */
      jumpTo: Date;
      kind: "range";
    }
  | { kind: "database" }
  | { kind: "filter" }
  | { kind: "match" };

/**
 * What names empty days, besides the events.
 */
export interface EmptinessContext {
  dataset: EventsDataset | null;
  /**
   * The filter as the API reads it; null when none.
   */
  filter: EventFilterGroupInput | null;
  filtered: boolean;
  /** Aborts the probe with its load. */
  signal?: AbortSignal | undefined;
  visible: DateSpan;
}
