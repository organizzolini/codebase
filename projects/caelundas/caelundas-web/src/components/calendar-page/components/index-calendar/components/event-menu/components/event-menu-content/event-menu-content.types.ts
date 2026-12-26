import type {
  EventQueryAttribute,
  EventQueryItem,
} from "../../event-menu.types";

// 🏷️ Types

/** An action's view of an attribute row: takes it, state, effect. */
export interface EventQueryAttributeRule {
  describe: (
    attribute: Readonly<EventQueryAttribute>,
  ) => Pick<
    EventQueryItem,
    "checked" | "count" | "direction" | "id" | "onSelect"
  >;
  isEnabled: (attribute: Readonly<EventQueryAttribute>) => boolean;
}
