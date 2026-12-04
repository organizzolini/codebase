import type { EventFacet } from "../../../../../components/calendar-display/events-calendar/components/calendar-loader/calendar-records.types";
import type { EventFilterNode } from "../../../../../components/calendar-query/calendar-filters/components/event-filter-model/event-filters.types";
import type { EventGroupLevel } from "../../../../../components/calendar-query/calendar-group-strip/components/event-group-model/event-groups.types";
import type {
  ViewDefinition,
  ViewLevelReference,
} from "../../../../../components/calendar-query/calendar-view-strip/calendar-view-strip.types";

// 🏷️ Types

/**
 * Holds resolveRules, findTag, resolvePickedTags, resolveReference.
 */
export interface UseViewPicksResult {
  /**
   * The level of one group for each tag a reference lists by paths, when the data has any of them.
   */
  resolvePickedTags: (
    reference: Readonly<ViewLevelReference>,
    facets: readonly EventFacet[],
  ) => EventGroupLevel | undefined;
  /**
   * What a level or sort reference names: its root's field id and the tag id of its path, when it has one.
   */
  resolveReference: (
    reference: Readonly<ViewLevelReference>,
    facets: readonly EventFacet[],
  ) => undefined | { field: string; tag?: string };
  /**
   * The filter nodes the definition's tags resolve to, one for each root that has some.
   */
  resolveRules: (
    definition: Readonly<ViewDefinition>,
    facets: readonly EventFacet[],
  ) => EventFilterNode[];
  // TODO: Declare what the hook returns.
}
