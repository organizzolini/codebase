import { TAG_OPERATORS } from "../../../components/querying/query-bar/components/filter-strip/components/event-filter-model/event-filters.constants";

// 🔐 Private Constants

// 🔑 Public Constants

/** The id prefix of a filter rule mirroring a Group level's tags. */
export const GROUP_RULE_PREFIX = "group:";

/** The operators a Group-owned rule may carry, older links included. */
export const OWNED_OPERATORS: ReadonlySet<string> = new Set([
  TAG_OPERATORS.hasAnyOf,
  TAG_OPERATORS.isAnyOf,
]);
