import type {
  EventQueryItem,
  EventQueryTag,
} from "../../../../../../../components/calendar-events/event-query-menu/event-query-menu.types";
import type { UseGroupTagsResult } from "../../../../../use-event-groups/hooks/use-group-tags/use-group-tags.types";

// 🏷️ Types

/**
 * What useTagSplit needs from the hooks beside it.
 */
export interface UseTagSplitProperties {
  listLeafIds: UseGroupTagsResult["listLeafIds"];
}

/**
 * Splits a tag by what it can group.
 */
export interface UseTagSplitResult {
  /**
   * Whether a grouping takes the tag.
   */
  isTagGroupable: (tag: Readonly<EventQueryTag>) => boolean;
  /**
   * A parent tag's split button: every leaf picked.
   */
  splitTag: (
    tag: Readonly<EventQueryTag>,
    ticked: readonly string[],
    apply: (next: string[]) => void,
  ) => EventQueryItem["split"];
  // TODO: Declare what the hook returns.
}
