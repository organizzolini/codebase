import type {
  EventGroupField,
  TagSummary,
} from "../../../../../../../query-bar/components/group-strip/hooks/use-group-query/event-groups.types";

// 🏷️ Types

/**
 * What the tag helpers of a grouping give.
 */
export interface UseEventGroupTagsResult {
  /**
   * A word in the plural.
   */
  pluralize: (word: string) => string;
  /**
   * What a facet says of a level's tags.
   */
  summarizeTags: (
    field: Pick<EventGroupField, "icon" | "label" | "values">,
    ids: readonly string[],
  ) => TagSummary | undefined;
}
