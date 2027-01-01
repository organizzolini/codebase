import type { AttributeFieldsFragment } from "../../../../graphql/generated/operations";
import type {
  CalendarEventRecord,
  DateSpan,
  EventsDataset,
  FacetsGrouping,
  PageData,
  ValuedAttribute,
} from "../../../calendar-frame/events-api.types";
import type { LoadedMetrics } from "../../../layouts/components/layout-database-metrics/hooks/use-metric-values/calendar-metrics.types";
import type { MetricCatalog } from "../../../layouts/components/layout-database-metrics/layout-database-metrics.types";
import type { LayoutName } from "../../../query-bar/hooks/use-layout-parameters/layout-names.types";
import type { GroupTree } from "./components/layout-groups-provider/hooks/use-group-facets/hooks/use-group-facet-store/calendar-group-tree.types";
import type {
  QueryFilterNode,
  QueryFilterRule,
  RequiredFilter,
} from "@codebase/presentation";

// 🏷️ Types

/**
 * Everything the calendar page renders from one load.
 */
export interface CalendarData {
  anchor: Date;
  /**
   * The attributes query's rows, which the query bar offers.
   */
  attributes: AttributeFieldsFragment[];
  /**
   * Every metric there is, which tells a link's metrics from its attributes.
   */
  catalog: MetricCatalog;
  /**
   * Set only when no events were found.
   */
  emptiness: CalendarEmptiness | null;
  events: CalendarEventRecord[];
  /**
   * The filter the events were read through: the link's, or undefined when none is set.
   */
  filter: readonly QueryFilterRule[] | undefined;
  /**
   * The facets each event's `groups` were read for; the first colors events.
   */
  grouping: FacetsGrouping;
  /**
   * The open groups of a grouped month, timeline, table, charts or totals, read as the layout reads them; null on every other layout.
   */
  groups: GroupTree | null;
  /**
   * Whether the groups divide each day of the week and day; not once the link's last facet is taken off.
   */
  isDivided: boolean;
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
  /**
   * The data's own time zone.
   */
  timezone: string;
  /**
   * Every attribute field and its values, which the filters offer.
   */
  valuedAttributes: ValuedAttribute[];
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
  /** The attributes, whose required filters clearing leaves. */
  attributes: readonly RequiredFilter[];
  /**
   * The filter as the API reads it; null when none.
   */
  filter: null | QueryFilterNode;
  /** Aborts the probe with its load. */
  signal?: AbortSignal | undefined;
  visible: DateSpan;
}
