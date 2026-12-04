import type { EventFacet } from "../../../../../components/calendar-display/events-calendar/components/calendar-loader/calendar-records.types";
import type {
  ViewChoice,
  ViewResolved,
} from "../../../../../components/calendar-query/calendar-view-strip/calendar-view-strip.types";

// 🏷️ Types

/**
 * Holds resolveGroup, resolveSort, resolveViews, listViewChoices.
 */
export interface UseViewChoicesResult {
  /**
   * What can be picked: the views the data has the tags for.
   */
  listViewChoices: (views: readonly ViewResolved[]) => ViewChoice[];
  /**
   * The views the data can show, in menu order, leaving out any whose tags it lacks.
   */
  resolveViews: (facets: readonly EventFacet[]) => ViewResolved[];
  // TODO: Declare what the hook returns.
}
