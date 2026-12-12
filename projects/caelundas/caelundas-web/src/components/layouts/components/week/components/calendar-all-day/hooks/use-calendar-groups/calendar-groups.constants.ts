import { createContext } from "react";

import type { QuerySortKey } from "../../../../../../../query-bar/components/sort-strip/sort-strip.types";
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
 * Whether a sort ordered the events, and the roots' order.
 */
export const CellGroupOrderingContext = createContext<CellGroupOrdering>({
  aggregates: [],
  isSorted: false,
  roots: undefined,
});

/**
 * The id of the group of events with no key.
 */
export const NO_GROUP_ID = "none";

/**
 * The name of the group of events with no key.
 */
export const NO_GROUP_LABEL = "Other";

/**
 * The separator of the names in a tag's path.
 */
export const TAG_PATH_SEPARATOR = " / ";
