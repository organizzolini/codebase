import type { QueryFilterNode } from "../../query-bar.types";

// 🔐 Private Constants

// 🔑 Public Constants

/** What an add to a filter that is not there yet starts from. */
export const EMPTY_ROOT: QueryFilterNode = { and: [] };

/** Leads the value of a filter in the add menu, followed by group/filter. */
export const FILTER_PREFIX = "filter:";

/** Leads the value of a group in the add menu, which opens and is never added. */
export const GROUP_PREFIX = "group:";

/** Leads the value of a numeric field in the add menu. */
export const RANGE_PREFIX = "range:";
