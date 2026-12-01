import type {
  EventQueryItem,
  EventQueryTag,
} from "../../event-query-menu.types";

/**
 * What an action says of a tag row: whether it takes the tag, and the state and effect of the row.
 */
export interface EventQueryTagRule {
  describe: (
    tag: Readonly<EventQueryTag>,
  ) => Pick<
    EventQueryItem,
    "checked" | "direction" | "id" | "onSelect" | "split"
  >;
  isEnabled: (tag: Readonly<EventQueryTag>) => boolean;
}
