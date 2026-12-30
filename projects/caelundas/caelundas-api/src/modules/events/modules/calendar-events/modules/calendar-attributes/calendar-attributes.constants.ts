import {
  FILTER_MAXIMUM_NODES,
  SELECTING_MAXIMUM_ATTRIBUTES,
  SORTING_MAXIMUM_FACETS,
} from "@codebase/interface";

import { MAXIMUM_GROUP_FACETS } from "../../../grouping/grouping.constants";

import type { CatalogLimits, GraphQLData } from "@codebase/interface";

// 🔐 Private Constants

// 🔑 Public Constants

/** The most of each part a query may hold, as its schema takes it. */
export const CALENDAR_LIMITS: GraphQLData<CatalogLimits> = {
  filterNodes: FILTER_MAXIMUM_NODES,
  groupingFacets: MAXIMUM_GROUP_FACETS,
  selectingAttributes: SELECTING_MAXIMUM_ATTRIBUTES,
  sortingFacets: SORTING_MAXIMUM_FACETS,
};
