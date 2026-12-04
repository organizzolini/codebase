import { DEFAULT_FILTER_LABELS } from "@codebase/presentation";

import { SHARED_SEPARATOR } from "../calendar-group-strip/calendar-group-strip.constants";

import type { CascaderLabels } from "@codebase/presentation";

// 🔐 Private Constants

// 🔑 Public Constants

/** The path tail a shared tag's row value adds to its id. */
export const SHARED_TAIL = new RegExp(`${SHARED_SEPARATOR}.*`);

/**
 * The filter's words, under the cascader's key names.
 */
export const LABELS: Partial<CascaderLabels> = {
  back: DEFAULT_FILTER_LABELS.back,
  empty: DEFAULT_FILTER_LABELS.empty,
};

export const NOTHING = (): void => {};

/** A facet tree's box: wide for its controls, within the screen. */
export const FACET_POPOVER_CLASS_NAME =
  "w-[min(32rem,calc(100vw-2rem))] max-w-none p-0";

/** The tallest a facet menu's list grows before scrolling. */
export const FACET_LIST_MAX_HEIGHT = "min(40rem, 75vh)";

/** Marks a disabled row's label, so the rows above gray it out. */
export const UNSELECTABLE_CLASS_NAME = "opacity-50";
