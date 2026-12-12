import { createContext } from "react";

import type {
  TableGroupsState,
  TableGroupsValue,
} from "./use-layout-group-expansion.types";

// 🔐 Private Constants

// 🔑 Public Constants

/**
 * Nothing known yet: no groups, none open, no list loaded further.
 */
export const INITIAL_TABLE_GROUPS: TableGroupsState = {
  expanded: new Set(),
  groupIds: [],
  groupLevels: [],
  limits: new Map(),
  picked: [],
  seen: new Set(),
  touched: false,
};

/**
 * What the table shares when nothing provides it.
 */
export const UNPROVIDED_TABLE_GROUPS: TableGroupsValue = {
  canCollapse: () => false,
  canExpand: () => false,
  collapseAll: () => {},
  dispatch: () => {},
  expandAll: () => {},
  provided: false,
  state: INITIAL_TABLE_GROUPS,
};

/**
 * Passes the table's state to the table and strips.
 */
export const TableGroupsContext = createContext<TableGroupsValue>(
  UNPROVIDED_TABLE_GROUPS,
);
