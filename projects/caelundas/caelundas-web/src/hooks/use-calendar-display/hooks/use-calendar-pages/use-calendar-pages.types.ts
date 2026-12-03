import type {
  CalendarEmptiness,
  FollowingPages,
} from "../../../../components/calendar-page/events-calendar/components/calendar-loader/calendar-loader.types";
import type { CalendarEventRecord } from "../../../../components/calendar-page/events-calendar/components/calendar-loader/calendar-records.types";

// 🏷️ Types

/**
 * What the hook adds later pages' events to.
 */
export interface CalendarPagesSource {
  emptiness: CalendarEmptiness | null;
  events: readonly CalendarEventRecord[];
  following: FollowingPages | null;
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
  isLoadingMore: boolean;
};
