import { createContext } from "react";

import type { QuerySortKey } from "../../../sort-strip/sort-strip.types";
import type { CellGroupOrdering } from "./calendar-groups.types";

// 🔐 Private Constants

// 🔑 Public Constants

/**
 * The sort keys that measure a group, which the cell orders.
 */
export const AGGREGATE_SORT_KEYS: ReadonlySet<QuerySortKey> =
  new Set<QuerySortKey>(["COUNT", "ORDER"]);

/**
 * The sort keys the API orders events by.
 */
export const EVENT_ORDERED_SORT_KEYS: ReadonlySet<QuerySortKey> =
  new Set<QuerySortKey>(["DURATION", "END", "NAME", "START", "TAG"]);

/**
 * What orders a cell's groups, and the fields that name them.
 */
export const CellGroupOrderingContext = createContext<CellGroupOrdering>({
  aggregates: [],
  fields: [],
  isSorted: false,
  roots: undefined,
});
