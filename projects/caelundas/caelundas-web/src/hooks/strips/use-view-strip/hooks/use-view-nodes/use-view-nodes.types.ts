import type { EventFacet } from "../../../../../components/calendar-display/events-calendar/components/calendar-loader/calendar-records.types";
import type { EventFilterNode } from "../../../../../components/calendar-query/calendar-filters/components/event-filter-model/event-filters.types";
import type { ViewTagsReference } from "../../../../../components/calendar-query/calendar-view-strip/calendar-view-strip.types";

// 🏷️ Types

/**
 * Holds findRoot, listTagIds, toTagRule, resolveReferenceNode.
 */
export interface UseViewNodesResult {
  /**
   * The facet of the root with this name, if the data has it.
   */
  findRoot: (
    facets: readonly EventFacet[],
    name: string,
  ) => EventFacet | undefined;
  /**
   * The node a root's tags resolve to: paths as "or" rules, exceptions in an "and"; none when no path is in the data.
   */
  resolveReferenceNode: (
    id: string,
    facet: EventFacet,
    reference: Readonly<ViewTagsReference>,
  ) => EventFilterNode | undefined;
  // TODO: Declare what the hook returns.
}
