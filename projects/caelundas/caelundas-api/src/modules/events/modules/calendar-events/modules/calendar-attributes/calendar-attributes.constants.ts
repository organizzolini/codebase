import {
  SELECTING_MAXIMUM_ATTRIBUTES,
  SORTING_MAXIMUM_LEVELS,
} from "@codebase/interface";

import { EVENT_FILTER_MAXIMUM_BREADTH } from "../../../../../filtering/filtering.constants";
import { MAXIMUM_GROUP_LEVELS } from "../../../grouping/grouping.constants";

import type { CatalogLimits, GraphQLData } from "@codebase/interface";

// 🔐 Private Constants

// 🔑 Public Constants

/**
 * The most of each part a query may hold. The API caps neither a sorting nor a
 * selection, so those are the shared menus' own.
 */
export const CALENDAR_LIMITS: GraphQLData<CatalogLimits> = {
  filterNodes: EVENT_FILTER_MAXIMUM_BREADTH,
  groupingFilters: EVENT_FILTER_MAXIMUM_BREADTH,
  groupingLevels: MAXIMUM_GROUP_LEVELS,
  selectingAttributes: SELECTING_MAXIMUM_ATTRIBUTES,
  sortingLevels: SORTING_MAXIMUM_LEVELS,
};
