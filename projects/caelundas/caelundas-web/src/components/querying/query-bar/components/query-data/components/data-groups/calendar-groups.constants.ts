import { createContext } from "react";

import type { CellGroupOrdering } from "./calendar-groups.types";

// 🔐 Private Constants

// 🔑 Public Constants

/**
 * What orders a cell's groups, and the fields that name them.
 */
export const CellGroupOrderingContext = createContext<CellGroupOrdering>({
  fields: [],
  groupOrder: undefined,
});
