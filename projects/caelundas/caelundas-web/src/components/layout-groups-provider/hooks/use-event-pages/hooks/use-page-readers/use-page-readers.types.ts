import type {
  CalendarEmptiness,
  FollowingPages,
} from "../../../../../layout-empty/hooks/use-grouped-emptiness/calendar-loader.types";
import type { SettledEmptiness } from "../../use-event-pages.types";
import type { CalendarEventRecord } from "./events-api.types";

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
