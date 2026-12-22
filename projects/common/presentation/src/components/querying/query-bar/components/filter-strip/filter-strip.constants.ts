import type { QueryFilterNode } from "../../query-bar.types";

// 🔐 Private Constants

// 🔑 Public Constants

/** The root when nothing is filtered yet. */
export const EMPTY_ROOT: QueryFilterNode = { and: [] };

/** Prefixes add-menu filter values, before group/filter. */
export const FILTER_PREFIX = "filter:";

/** Prefixes add-menu group values, which only open. */
export const GROUP_PREFIX = "group:";

/** Leads the value of a numeric field in the add menu. */
export const RANGE_PREFIX = "range:";
