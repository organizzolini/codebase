import type { EventFacetValue } from "../../../../../../../components/calendar-display/events-calendar/components/calendar-loader/calendar-records.types";
import type { EventGroupField } from "../../../../../../../components/calendar-query/calendar-group-strip/components/event-group-model/event-groups.types";

// 🏷️ Types

/**
 * Counts leaves, lists child tags and pluralizes names.
 */
export interface UseTagCountResult {
  /**
   * Writes how many leaves are picked.
   */
  countTags: (picked: number, beneath: number) => string;
  /**
   * The ids of the tags directly beneath a tag.
   */
  listChildTags: (
    field: Pick<EventGroupField, "values">,
    parent?: string,
  ) => string[];
  /**
   * The ids of the tags with none beneath them.
   */
  listLeafIds: (values: readonly EventFacetValue[], above: string) => string[];
  /**
   * A word in the plural: a consonant and y become ies.
   */
  pluralize: (word: string) => string;
  // TODO: Declare what the hook returns.
}
