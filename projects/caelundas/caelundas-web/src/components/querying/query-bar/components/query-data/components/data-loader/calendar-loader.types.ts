import type {
  EventGroupLevelInput,
  FacetFieldsFragment,
} from "../../../../../../../graphql/generated/operations";
import type { EventFilterQuery } from "../../../filter-strip/components/event-filter-model/event-filters.types";
import type { ResolvedView } from "../../../view-strip/components/views/views.types";
import type {
  EventsReadQuery,
  PageData,
  PageQuery,
} from "../data-api/events-api.types";
import type {
  CalendarEventRecord,
  DateSpan,
  EventsDataset,
  GroupOrder,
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
   * The pages left to read; null when all are in.
   */
  following: FollowingPages | null;
  /**
   * The levels each event's `groups` were read for; the first colors events.
   */
  grouping: EventGroupLevelInput[];
  /**
   * The order the API gives the groups of the ungrouped table's page; null on
   * every other layout, whose groups arrive in their order a level at a time.
   */
  groupOrder: GroupOrder[] | null;
  /**
   * What explains an empty top level of a grouped table, timeline or month, which the layout reports; null on every other layout.
   */
  groupsSettle: EmptinessContext | null;
  /**
   * Where the ungrouped table's page sits among its pages; null on every other layout, and on a grouped table, whose groups report their own pages.
   */
  page: null | PageData;
  /**
   * The page of the table's top level the link asks for, whichever layout shows.
   */
  pageQuery: PageQuery;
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

/**
 * What the later pages of a read need.
 */
export interface FollowingPages {
  count: number;
  next: number;
  query: EventsReadQuery & { page: PageQuery };
  /**
   * Reads the empty notice once the pages are in.
   */
  settle: EmptinessContext;
}
