import type {
  AttributeSummary,
  EventGroupField,
} from "../../../../../../../query-bar/hooks/use-group-query/event-groups.types";

// 🏷️ Types

/**
 * What the attribute helpers of a grouping give.
 */
export interface UseEventGroupAttributesResult {
  /**
   * A word in the plural.
   */
  pluralize: (word: string) => string;
  /**
   * What a facet says of a level's attributes.
   */
  summarizeAttributes: (
    field: Pick<EventGroupField, "icon" | "label" | "values">,
    ids: readonly string[],
  ) => AttributeSummary | undefined;
}
