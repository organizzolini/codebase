import type {
  EventQueryItem,
  EventQueryTag,
} from "../../event-query-menu.types";

// 🏷️ Types

/** An action's view of a tag row: takes it, state, effect. */
export interface EventQueryTagRule {
  describe: (
    tag: Readonly<EventQueryTag>,
  ) => Pick<
    EventQueryItem,
    "checked" | "count" | "direction" | "id" | "onSelect"
  >;
  isEnabled: (tag: Readonly<EventQueryTag>) => boolean;
}
