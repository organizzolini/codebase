import type {
  EventGroupLevelInput,
  FacetFieldsFragment,
} from "../../../../../../../graphql/generated/operations";
import type { LayoutName } from "../../../../../../../hooks/layouts/use-layout-parameters/layout-names.types";
import type { EventFilterQuery } from "../../../filter-strip/components/event-filter-model/event-filters.types";
import type { ResolvedView } from "../../../view-strip/components/views/views.types";
import type { PageData, PageQuery } from "../data-api/events-api.types";
import type { GroupTree } from "./calendar-groups.types";
import type { LoadedMetrics } from "./calendar-metrics.types";
import type {
  CalendarEventRecord,
  DateSpan,
  EventsDataset,
} from "./calendar-records.types";

// 🏷️ Types

/**
 * Everything the calendar page renders from one load.
 */
export interface CalendarData {
  anchor: Date;
  dataset: EventsDataset | null;
  /**
   * Set only when no events were found.
   */
  emptiness: CalendarEmptiness | null;
  events: CalendarEventRecord[];
  /**
   * Every tag root and the tags beneath it, which the filters offer.
   */
  facets: FacetFieldsFragment[];
  /**
   * The filter the events were read through: the link's, or the default
   * view's when the link names none.
   */
  filter: EventFilterQuery | undefined;
  /**
   * Whether a filter with at least one finished rule narrowed the events.
   */
  filtered: boolean;
  /**
   * The levels each event's `groups` were read for; the first colors events.
   */
  grouping: EventGroupLevelInput[];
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
  /**
   * The page of the table's top level the link asks for, whichever layout shows.
   */
  pageQuery: PageQuery;
  /**
   * Whole-week events the grouped month's bars draw; none elsewhere.
   */
  spanning: CalendarEventRecord[];
  /**
   * The named filters the calendar offers, resolved against the data's tags
   * by the API.
   */
  views: ResolvedView[];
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
  filtered: boolean;
  visible: DateSpan;
}
