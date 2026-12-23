import type { TagFlags } from "../../catalog.types";

// 🔐 Private Constants

// 🔑 Public Constants

/** A tag that only filters: it groups no children. */
export const END_TAG: TagFlags = {
  isDisabled: false,
  isFilterable: true,
  isGroupable: false,
  isSelectable: false,
  isSortable: false,
};

/** An end tag with no member known anywhere, shown but disabled. */
export const DISABLED_TAG: TagFlags = {
  isDisabled: true,
  isFilterable: true,
  isGroupable: false,
  isSelectable: false,
  isSortable: false,
};

/** A branch that filters, and groups and selects by its children. */
export const FILTER_BRANCH: TagFlags = {
  isDisabled: false,
  isFilterable: true,
  isGroupable: true,
  isSelectable: true,
  isSortable: false,
};

/** A branch holding every number: groups and selects, but no filter. */
export const GROUP_BRANCH: TagFlags = {
  isDisabled: false,
  isFilterable: false,
  isGroupable: true,
  isSelectable: true,
  isSortable: false,
};

/** A group branch that also sorts: its children are ordered. */
export const ORDERED_BRANCH: TagFlags = {
  isDisabled: false,
  isFilterable: false,
  isGroupable: true,
  isSelectable: true,
  isSortable: true,
};

/** A heading only. */
export const HEADING: TagFlags = {
  isDisabled: false,
  isFilterable: false,
  isGroupable: false,
  isSelectable: false,
  isSortable: false,
};
