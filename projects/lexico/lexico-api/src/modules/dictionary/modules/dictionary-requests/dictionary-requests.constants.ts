import { ATTRIBUTE_ROWS } from "../attributes/attributes.constants";

// 🔐 Private Constants

// 🔑 Public Constants

/** The roots, and the attributes each stands for as a grouping facet. */
export const ROOT_ROWS = ATTRIBUTE_ROWS.filter(
  ({ isGroupable, parents }) => isGroupable || parents.length === 0,
);

/** The roots, and the attributes each stands for as a sort. */
export const SORT_ROOT_ROWS = ATTRIBUTE_ROWS.filter(
  ({ isSortable, parents }) => isSortable || parents.length === 0,
);

/** The sorts beside the sortable attributes. */
export const ADDED_SORTS: ReadonlySet<string> = new Set(["count", "relevance"]);
