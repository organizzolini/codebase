// 🔐 Private Constants

// Buttons stay whole and wrap between rows. The group already squares every
// inner corner, so a joint at a line break is square; a button opening a line
// only needs its left border back.

// 🔑 Public Constants

/** Matches the strip's items, in document order. */
export const STRIP_ITEM_SELECTOR =
  "[data-strip-item], [data-slot=filter-chip], [data-strip-buttons] > [data-slot]";

/** Set on an item that opens a line of the strip. */
export const LINE_START_ATTRIBUTE = "data-line-start";

/** Set on an item that closes a line of the strip. */
export const LINE_END_ATTRIBUTE = "data-line-end";
