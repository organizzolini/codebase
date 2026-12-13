import type {
  CalendarEmptiness,
  FollowingPages,
} from "../../../../../components/querying/query-bar/components/query-data/components/data-loader/calendar-loader.types";
import type { CalendarEventRecord } from "../../../../../components/querying/query-bar/components/query-data/components/data-loader/calendar-records.types";
import type { SettledEmptiness } from "../../use-calendar-pages.types";

// 🏷️ Types

/**
 * What page readers gives.
 */
export interface UsePageReadersResult {
  /**
   * The notice read for these pages once they settled, else the load's.
   */
  pickEmptiness: (
    settled: null | SettledEmptiness,
    loaded: Readonly<{
      emptiness: CalendarEmptiness | null;
      following: FollowingPages | null;
    }>,
  ) => CalendarEmptiness | null;
  /**
   * Reads the pages left in turn, never past the last, reporting each.
   */
  readFollowingPages: (
    following: FollowingPages,
    progress: Readonly<{
      isStale: () => boolean;
      report: (events: CalendarEventRecord[]) => void;
    }>,
  ) => Promise<void>;
  /**
   * A thrown value as an error.
   */
  toError: (thrown: unknown) => Error;
}
