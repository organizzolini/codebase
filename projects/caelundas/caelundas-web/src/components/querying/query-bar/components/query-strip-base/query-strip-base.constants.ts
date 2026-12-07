import { createContext } from "react";

// 🔐 Private Constants

// Items share one border, pulled over the toolbar's gap, with square joints
// and rounded first and last corners. A chip starting a line keeps its left
// border. An open menu adds guard spans, so :has(~[data-slot]) finds a last segment.

// 🔑 Public Constants

/** The strips that fold, in the order the link lists them. */
export const FOLDABLE_STRIPS = ["select", "group", "sort", "filter"] as const;

/** What a chip's Fold item does; none where the strip cannot fold. */
export const StripFoldContext = createContext<(() => void) | undefined>(
  undefined,
);

/** The button, the date navigator and the chips as one strip. */
export const STRIP_CLASS_NAME = [
  "contents",
  "[&_[data-slot=filter-chip]]:-ml-2",
  "[&_[data-slot=filter-chip][data-line-start]]:ml-0",
  "[&_[data-slot=filter-chip]>*]:rounded-none!",
  "[&_[data-slot=filter-chip]>*]:border-l-0",
  "[&_[data-slot=filter-chip][data-line-start]>:first-child]:border-l!",
  "[&_[data-slot=filter-chip]:not(:last-child)>[data-slot]:not(:has(~[data-slot]))]:rounded-r-none!",
  "[&_[aria-label=Navigate]>:first-child]:rounded-l-none!",
  "[&_[aria-label=Navigate]>:first-child]:border-l-0",
  "has-[[data-slot=filter-chip],[data-testid=strip-fold-button]]:[&_[aria-label=Navigate]>:last-child]:rounded-r-none!",
  "[&_[data-strip-trigger]>[data-slot=popover-trigger][data-slot=popover-trigger]]:rounded-l-lg!",
  "[&_[data-strip-trigger]>[data-slot=popover-trigger][data-slot=popover-trigger]]:border-l!",
  "data-attached:[&_[data-strip-trigger]>[data-slot=popover-trigger][data-slot=popover-trigger]]:rounded-r-none!",
].join(" ");

/** The folded count, joined to whatever precedes it. */
export const FOLD_BUTTON_CLASS_NAME = "rounded-l-none rounded-r-lg border-l-0";

/** The button and date navigator, which never part across a line. */
export const STRIP_HEAD_CLASS_NAME = "flex shrink-0";
