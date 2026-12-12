import type { PageData } from "../../../components/querying/query-bar/components/query-data/components/data-api/events-api.types";
import type {
  CalendarEmptiness,
  FollowingPages,
} from "../../../components/querying/query-bar/components/query-data/components/data-loader/calendar-loader.types";
import type { CalendarEventRecord } from "../../../components/querying/query-bar/components/query-data/components/data-loader/calendar-records.types";

// 🏷️ Types

/**
 * What the hook adds later pages' events to.
 */
export interface CalendarPagesSource {
  emptiness: CalendarEmptiness | null;
  events: readonly CalendarEventRecord[];
  following: FollowingPages | null;
  page?: null | PageData;
}

/**
 * The events the later pages brought, and whose pages they are.
 */
export interface FollowedPages {
  error?: Error;
  events: CalendarEventRecord[];
  following: FollowingPages | null;
  isDone?: boolean;
}

/**
 * The empty notice, read once every page is in.
 */
export interface SettledEmptiness {
  emptiness: CalendarEmptiness | null;
  following: FollowingPages;
}

/**
 * The load, its events with every page's.
 */
export type UseCalendarPagesResult<TSource extends CalendarPagesSource> = Omit<
  TSource,
  "events"
> & {
  events: readonly CalendarEventRecord[];
  /**
   * The place of the page's first row in the whole list, from 1; none without a page.
   */
  firstPosition: number | undefined;
  isLoadingMore: boolean;
};
