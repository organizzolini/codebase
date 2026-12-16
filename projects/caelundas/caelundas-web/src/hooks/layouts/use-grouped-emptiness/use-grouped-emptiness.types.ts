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
 * The top page and the load it answers, unclaimed while undefined.
 */
export interface HeldTopPage {
  answers: EmptinessContext | null | undefined;
  page: null | PageData;
}

/**
 * What an empty grouped top level gives: its notice and page state.
 */
export interface UseGroupedEmptinessResult {
  /** Why the top level holds nothing; none while it holds groups, or on a layout without them. */
  emptiness: CalendarEmptiness | null;
  /** Hands over where the top level stands each time it is read. */
  onTopPageChange: (page: PageData) => void;
  /** Where the top level stands, once read. */
  topPage: null | PageData;
}
