import type { AttributeIndex } from "../../../../../attributes/attributes.types";
import type { EventGroupLevel } from "../../grouping.types";

// 🏷️ Types

/** What a grouping's map reads. */
export interface GroupingMapOptions {
  /** The relation of the events, aliased `e`. */
  events: string;
  grouping: readonly EventGroupLevel[];
  index: AttributeIndex;
  /** The relation of their attribute links. */
  links: string;
}
