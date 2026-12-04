import type { EventFacetValue } from "../../../../../components/calendar-display/events-calendar/components/calendar-loader/calendar-records.types";
import type {
  EventGroupField,
  TagSummary,
} from "../../../../../components/calendar-query/calendar-group-strip/components/event-group-model/event-groups.types";

// 🏷️ Types

/**
 * Lists and sums up the tags a group field offers.
 */
export interface UseGroupTagsResult {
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
  /**
   * What a chip says of a level's tags: one name.
   */
  summarizeTags: (
    field: Pick<EventGroupField, "icon" | "label" | "nodes" | "values">,
    ids: readonly string[],
  ) => TagSummary;
  // TODO: Declare what the hook returns.
}
