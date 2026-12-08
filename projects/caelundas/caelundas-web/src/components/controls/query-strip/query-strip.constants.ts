// 🔐 Private Constants

// A facet's buttons share one border, pulled over the toolbar's gap, with
// square joints and rounded first and last corners. A facet starting a line
// keeps its left border; an open menu adds guard spans, so
// :has(~[data-slot]) finds a last segment.

// 🔑 Public Constants

/** The opener, the folded count and the facets as one strip. */
export const QUERY_STRIP_CLASS_NAME = [
  "contents",
  "[&_[data-slot=query-facet]]:-ml-2",
  "[&_[data-slot=query-facet][data-line-start]]:ml-0",
  "[&_[data-slot=query-facet]>*]:rounded-none!",
  "[&_[data-slot=query-facet]>*]:border-l-0",
  "[&_[data-slot=query-facet][data-line-start]>:first-child]:border-l!",
  "[&_[data-slot=query-facet]:not(:last-child)>[data-slot]:not(:has(~[data-slot]))]:rounded-r-none!",
  "[&_[data-strip-trigger]>[data-slot=popover-trigger][data-slot=popover-trigger]]:rounded-l-lg!",
  "[&_[data-strip-trigger]>[data-slot=popover-trigger][data-slot=popover-trigger]]:border-l!",
  "data-attached:[&_[data-strip-trigger]>[data-slot=popover-trigger][data-slot=popover-trigger]]:rounded-r-none!",
].join(" ");

/** The folded count, joined to whatever precedes it. */
export const QUERY_STRIP_FOLDED_CLASS_NAME =
  "rounded-l-none rounded-r-lg border-l-0";

/** A menu's box: wide for its controls, within the screen. */
export const QUERY_STRIP_MENU_CLASS_NAME =
  "w-[min(32rem,calc(100vw-2rem))] max-w-none p-0";

/** The strips that fold, in the order the link lists them. */
export const FOLDABLE_STRIPS = ["select", "group", "sort", "filter"] as const;

/** The opener and extras, which never part across a line. */
export const QUERY_STRIP_HEAD_CLASS_NAME = "flex shrink-0";

/** Names the opener's menu among the facets'. */
export const QUERY_STRIP_OPENER_KEY = "opener";
