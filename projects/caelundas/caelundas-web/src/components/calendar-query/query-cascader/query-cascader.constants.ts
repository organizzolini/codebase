import { DEFAULT_FILTER_LABELS } from "@codebase/presentation";

import { SHARED_SEPARATOR } from "../calendar-group-strip/calendar-group-strip.constants";

import type { CascaderLabels } from "@codebase/presentation";

// ♟️ Constants

/**
 * The end of a shared tag's row value that its path adds, which a tag's id does not hold.
 */
export const SHARED_TAIL = new RegExp(`${SHARED_SEPARATOR}.*`);

/**
 * The filter's words, under the cascader's key names.
 */
export const LABELS: Partial<CascaderLabels> = {
  back: DEFAULT_FILTER_LABELS.back,
  empty: DEFAULT_FILTER_LABELS.empty,
};

export const NOTHING = (): void => {};

/**
 * The box a facet menu's tree opens in: wide enough for a split button, a box, an icon and a name on one line, and never wider than the screen.
 */
export const FACET_POPOVER_CLASS_NAME =
  "w-[min(32rem,calc(100vw-2rem))] max-w-none p-0";

/**
 * The most a facet menu's list grows to before it scrolls: most of the screen's height.
 */
export const FACET_LIST_MAX_HEIGHT = "min(40rem, 75vh)";

/**
 * Marks the label of a row that cannot be ticked, which the rows above it read to gray it out as the event menu's disabled rows are.
 */
export const UNSELECTABLE_CLASS_NAME = "opacity-50";
