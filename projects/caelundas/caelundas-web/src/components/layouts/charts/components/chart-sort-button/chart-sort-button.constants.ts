import type { GroupSort } from "../../../../querying/query-bar/components/group-strip/components/event-group-tree/event-group-tree.types";

// 🔐 Private Constants

// 🔑 Public Constants

/**
 * How each way of sorting is said.
 */
export const SORT_DIRECTIONS: Readonly<Record<GroupSort["direction"], string>> =
  {
    asc: "ascending",
    desc: "descending",
  };
