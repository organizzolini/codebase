import type { EventFacet } from "../../../components/calendar-display/events-calendar/components/calendar-loader/calendar-records.types";
import type {
  ViewChoice,
  ViewResolved,
  ViewSelection,
} from "../../../components/calendar-query/calendar-view-strip/calendar-view-strip.types";

// 🏷️ Types

/**
 * Resolves the saved views and finds the active one.
 */
export interface UseViewStripResult {
  /**
   * The id of the view the link's filter, group and sort match.
   */
  findActiveViewId: (
    views: readonly ViewResolved[],
    current: Readonly<ViewSelection>,
  ) => string;
  /**
   * What a view writes to the link.
   */
  getViewSelection: (
    views: readonly ViewResolved[],
    id: string | undefined,
  ) => undefined | ViewSelection;
  /**
   * What can be picked: the views the data has the tags for.
   */
  listViewChoices: (views: readonly ViewResolved[]) => ViewChoice[];
  /**
   * The views the data can show, in menu order.
   */
  resolveViews: (facets: readonly EventFacet[]) => ViewResolved[];
  // TODO: Declare what the hook returns.
}
