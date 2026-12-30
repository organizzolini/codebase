import type { LayoutGroupPlaceholderShape } from "./layout-group-placeholder.types";

// 🔐 Private Constants

// 🔑 Public Constants

/**
 * The classes sizing each stand-in as the closed child it replaces.
 */
export const SHAPE_CLASS_NAMES: Record<LayoutGroupPlaceholderShape, string> = {
  card: "h-12 w-full rounded-md",
  event: "h-6.5 w-full rounded-md",
  group: "h-6 w-full rounded-md",
  // Both table rows (event-row, row) stand a pixel short: the row's bottom border adds it.
  "event-row": "h-[2.625rem] w-full",
  pill: "h-6 w-28 max-w-full rounded-md",
  row: "h-[2.1875rem] w-full",
};

/**
 * Lays out a place's unread groups, clipped rather than scrolled.
 */
export const PENDING_GROUPS_CLASS_NAME =
  "flex min-h-0 min-w-0 flex-wrap gap-1 overflow-hidden";
