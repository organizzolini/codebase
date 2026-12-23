import type { FacetValueFieldsFragment } from "../../../../../../../../graphql/generated/operations";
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
   * The ids of the tags directly beneath a tag or the root.
   */
  listChildTags: (
    field: Pick<EventGroupField, "values">,
    parent?: null | string,
  ) => string[];
  /**
   * The ids of the tags beneath the tag at a path.
   */
  listDescendantIds: (
    values: readonly FacetValueFieldsFragment[],
    above: string,
  ) => string[];
  /**
   * The ids of the tags with none beneath, under a path.
   */
  listLeafIds: (
    values: readonly FacetValueFieldsFragment[],
    above: string,
  ) => string[];
  /**
   * A word in the plural.
   */
  pluralize: (word: string) => string;
  /**
   * What a facet says of a level's tags.
   */
  summarizeTags: (
    field: Pick<
      EventGroupField,
      "icon" | "id" | "isDerived" | "label" | "nodes" | "values"
    >,
    ids: readonly string[],
  ) => TagSummary;
}
