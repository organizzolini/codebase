import type { EventFacetValue } from "../../../../../../../components/calendar-display/events-calendar/components/calendar-loader/calendar-records.types";

// 🏷️ Types

/**
 * Picks tag rows and finds the path they share.
 */
export interface UseRowPickResult {
  /**
   * The names the paths of the rows all begin with.
   */
  findCommonPath: (rows: readonly EventFacetValue[]) => string[];
  /**
   * The row of each tag asked for, in tree order.
   */
  pickShortestRows: (
    values: readonly EventFacetValue[],
    ids: readonly string[],
  ) => EventFacetValue[];
  /**
   * The rows split into leaves and the names of the parents picked.
   */
  splitRows: (
    rows: readonly EventFacetValue[],
    leafIds: ReadonlySet<string>,
  ) => { leaves: EventFacetValue[]; parents: string[] };
  // TODO: Declare what the hook returns.
}
