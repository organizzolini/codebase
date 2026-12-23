// 🔐 Private Constants

// A facet's buttons share one border, with square joints and rounded ends. Each
// button sits in a part with no box, so these rules reach it through the part.

// 🔑 Public Constants

/** Joins a facet's buttons: square joints, one shared border. */
export const QUERY_FACET_PARTS_CLASS_NAME = [
  "[&>[data-facet-part]_:where(button):focus-visible]:relative",
  "[&>[data-facet-part]_:where(button):focus-visible]:z-10",
  "[&>[data-facet-part]_:where(button)]:rounded-r-none",
  "[&>[data-facet-part]:not(:has(~[data-slot]))_:where(button)]:rounded-r-lg!",
  "[&>[data-facet-part]~[data-facet-part]_:where(button)]:rounded-l-none",
  "[&>[data-facet-part]~[data-facet-part]_:where(button)]:border-l-0",
].join(" ");

/** Joins the opener, the folded count and the facets. */
export const QUERY_STRIP_CLASS_NAME = [
  "contents",
  "[&>[data-slot=query-facet]]:-ml-2",
  "[&>[data-slot=query-facet][data-line-start]]:ml-0",
  "[&>[data-slot=query-facet]>:where([data-facet-part])_:where(button)]:rounded-none!",
  "[&>[data-slot=query-facet]>:where([data-facet-part])_:where(button)]:border-l-0",
  "[&>[data-slot=query-facet][data-line-start]>:first-child_:where(button)]:border-l!",
  "[&>[data-slot=query-facet]:has(~[data-slot=query-facet])>[data-facet-part]:not(:has(~[data-facet-part]))_:where(button)]:rounded-r-none!",
  "[&:has(>[data-slot=query-facet])_[data-testid=query-facet-folded-button]_button]:rounded-r-none!",
  "data-attached:[&>[data-strip-item]>[data-strip-trigger]>[data-facet-part]_:where(button)]:rounded-r-none!",
].join(" ");

/** Set on an item that closes a line of the strip. */
export const LINE_END_ATTRIBUTE = "data-line-end";

/** Set on an item that opens a line of the strip. */
export const LINE_START_ATTRIBUTE = "data-line-start";

/** Matches the strip's items, in document order. */
export const STRIP_ITEM_SELECTOR = "[data-strip-item]";
