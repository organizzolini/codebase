// 🔐 Private Constants

// 🔑 Public Constants

/** How many levels of the tree a query opens when it names no depth. */
export const DEFAULT_GROUP_DEPTH = 1;

/** Most parents one query may name, as many as the web's open link keeps. */
export const MAXIMUM_GROUP_PARENTS = 256;

/** What the depth argument opens, written once. */
export const GROUP_DEPTH_ARGUMENT_DESCRIPTION =
  "How many levels beneath each parent to open, from 1: a group within the depth carries its own next level, or its first page of events when it is the last, and a group at the depth stays closed. 1 when absent.";

/** What the extras argument adds, written once. */
export const GROUP_EXTRAS_ARGUMENT_DESCRIPTION =
  "What each returned group counts beyond its events, computed only when asked for.";

/** What the parents argument names, written once. */
export const GROUP_PARENTS_ARGUMENT_DESCRIPTION =
  "The ids of the groups whose children to read, a page each, in this order; none reads the top level. An id the tree lacks has a page with no groups.";
