import { buttonGroupVariants } from "@codebase/presentation";

// 🔐 Private Constants

// A facet's buttons share one border, with square joints and rounded ends.
// Each button sits in a part with no box, so rules reach it through the part.

// 🔑 Public Constants

/** Joins a facet's buttons: square joints, one shared border. */
export const QUERY_FACET_PARTS_CLASS_NAME = [
  "[&>[data-facet-part]_:where(button):focus-visible]:relative",
  "[&>[data-facet-part]_:where(button):focus-visible]:z-10",
  "[&>[data-facet-part]_:where(button)]:rounded-r-none",
  "[&>[data-facet-part]:not(:has(~[data-facet-part]))_:where(button)]:rounded-r-lg!",
  "[&>[data-facet-part]~[data-facet-part]_:where(button)]:rounded-l-none",
  "[&>[data-facet-part]~[data-facet-part]_:where(button)]:border-l-0",
].join(" ");

/** The facet's joined buttons, never wider than the strip. */
export const QUERY_FACET_CLASS_NAME = `${buttonGroupVariants()} max-w-full ${QUERY_FACET_PARTS_CLASS_NAME}`;

/** The opener, the folded count and the facets as one strip. */
export const QUERY_STRIP_CLASS_NAME = [
  "contents",
  "[&_[data-slot=query-facet]]:-ml-2",
  "[&_[data-slot=query-facet][data-line-start]]:ml-0",
  "[&_[data-slot=query-facet]>:where([data-facet-part])_:where(button)]:rounded-none!",
  "[&_[data-slot=query-facet]>:where([data-facet-part])_:where(button)]:border-l-0",
  "[&_[data-slot=query-facet][data-line-start]>:first-child_:where(button)]:border-l!",
  "[&_[data-slot=query-facet]:not(:last-child)>[data-facet-part]:not(:has(~[data-facet-part]))_:where(button)]:rounded-r-none!",
  "[&_[data-strip-facet]:not(:last-child)>[data-slot=query-facet]>[data-facet-part]:not(:has(~[data-facet-part]))_:where(button)]:rounded-r-none!",
  "[&_[data-strip-trigger]>:where([data-facet-part])_[data-slot=popover-trigger][data-slot=popover-trigger]]:rounded-l-lg!",
  "[&_[data-strip-trigger]>:where([data-facet-part])_[data-slot=popover-trigger][data-slot=popover-trigger]]:border-l!",
  "data-attached:[&_[data-strip-trigger]>:where([data-facet-part])_[data-slot=popover-trigger][data-slot=popover-trigger]]:rounded-r-none!",
].join(" ");

/** The folded count, joined to whatever precedes it. */
export const QUERY_STRIP_FOLDED_CLASS_NAME =
  "rounded-l-none rounded-r-lg border-l-0";

/** A menu's box: wide for its controls, scrolling within the screen. */
export const QUERY_STRIP_MENU_CLASS_NAME =
  "max-h-(--available-height) w-[min(32rem,calc(100vw-2rem))] max-w-none overflow-y-auto p-0";

/** The strips that fold, in the order the link lists them. */
export const FOLDABLE_STRIPS = [
  "display",
  "select",
  "group",
  "sort",
  "filter",
] as const;

/** The opener and extras, which never part across a line. */
export const QUERY_STRIP_HEAD_CLASS_NAME = "flex shrink-0";

/** Names the opener's menu among the facets'. */
export const QUERY_STRIP_OPENER_KEY = "opener";
