import {
  FILTER_MAXIMUM_NODES,
  SELECTING_MAXIMUM_ATTRIBUTES,
  SORTING_MAXIMUM_LEVELS,
} from "@codebase/interface";

import {
  MAXIMUM_GROUP_ATTRIBUTES,
  MAXIMUM_GROUP_LEVELS,
} from "../../../grouping/grouping.constants";

import type { CatalogLimits, GraphQLData } from "@codebase/interface";

// 🔐 Private Constants

// 🔑 Public Constants

/** The most of each part a query may hold, as its schema takes it. */
export const CALENDAR_LIMITS: GraphQLData<CatalogLimits> = {
  filterNodes: FILTER_MAXIMUM_NODES,
  groupingFilters: MAXIMUM_GROUP_ATTRIBUTES,
  groupingLevels: MAXIMUM_GROUP_LEVELS,
  selectingAttributes: SELECTING_MAXIMUM_ATTRIBUTES,
  sortingLevels: SORTING_MAXIMUM_LEVELS,
};
