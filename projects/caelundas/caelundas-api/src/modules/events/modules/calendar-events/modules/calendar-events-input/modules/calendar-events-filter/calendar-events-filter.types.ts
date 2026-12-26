import type {
  EventFilterGroupInput,
  EventFilterRuleInput,
} from "../../../../../../../filtering/filtering.types";
import type { QueryInputValue } from "@codebase/interface";

// 🏷️ Types

/** One node's comparison of a field with values. */
export type FilterConditionValue = NonNullable<FilterNodeValue["condition"]>;

/** A rule or a group of them, negation already pushed down to the rules. */
export type FilterItem = EventFilterGroupInput | EventFilterRuleInput;

/** One node of the shared filter tree. */
export type FilterNodeValue = NonNullable<QueryInputValue["filtering"]>["root"];
