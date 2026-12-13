import type { PageData } from "../../../components/querying/query-bar/components/query-data/components/data-api/events-api.types";
import type {
  CalendarEmptiness,
  EmptinessContext,
} from "../../../components/querying/query-bar/components/query-data/components/data-loader/calendar-loader.types";

// 🏷️ Types

/**
 * The notice read for a load's context.
 */
export interface GroupedEmptiness {
  emptiness: CalendarEmptiness | null;
  settle: EmptinessContext;
}

/**
 * What a grouped table's empty top level gives: the notice, once read, and where the table's top level stands, with the way to hand that over.
 */
export interface UseGroupedEmptinessResult {
  /** Why the top level holds nothing; none while it holds groups, or on a layout without them. */
  emptiness: CalendarEmptiness | null;
  /** Hands over where the top level stands each time it is read. */
  onTablePageChange: (page: PageData) => void;
  /** Where the top level stands, once read. */
  tablePage: null | PageData;
}
