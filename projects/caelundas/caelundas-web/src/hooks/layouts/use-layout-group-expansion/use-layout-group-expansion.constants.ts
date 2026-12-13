import { createContext } from "react";

import type {
  LayoutGroupsState,
  LayoutGroupsValue,
} from "./use-layout-group-expansion.types";

// 🔐 Private Constants

// 🔑 Public Constants

/**
 * Nothing known yet: no groups, none open, no list loaded further.
 */
export const INITIAL_LAYOUT_GROUPS: LayoutGroupsState = {
  expanded: new Set(),
  expansion: null,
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
export const UNPROVIDED_LAYOUT_GROUPS: LayoutGroupsValue = {
  canCollapse: () => false,
  canExpand: () => false,
  collapseAll: () => {},
  dispatch: () => {},
  expandAll: () => {},
  provided: false,
  state: INITIAL_LAYOUT_GROUPS,
};

/**
 * Passes the table's state to the table and strips.
 */
export const LayoutGroupsContext = createContext<LayoutGroupsValue>(
  UNPROVIDED_LAYOUT_GROUPS,
);
