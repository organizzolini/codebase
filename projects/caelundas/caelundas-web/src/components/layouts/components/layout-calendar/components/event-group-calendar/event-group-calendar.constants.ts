// 🔐 Private Constants

// 🔑 Public Constants

/** Minutes a group's header, padding and border take: 2.4rem. */
export const HEADER_MINUTES = 36;

/** The space between cards side by side in a block. */
export const LANE_GAP = "0.25rem";

/** The fewest minutes an event card is drawn for: 1.5rem. */
export const CARD_MINIMUM_MINUTES = 23;

/** The fewest minutes a nested group is drawn for. */
export const GROUP_MINIMUM_MINUTES = HEADER_MINUTES + CARD_MINIMUM_MINUTES;

/** The most minutes an open block grows to. */
export const BLOCK_MAXIMUM_MINUTES = 10 * 60;

export const MINUTE_MILLISECONDS = 60_000;

/** The classes a block's contents draw on, unless handed their own. */
export const BLOCK_SPANS_CLASS_NAME = "relative h-full w-full min-w-0";

/** A group block's classes, unless it is handed its own. */
export const GROUP_BLOCK_CLASS_NAME = "h-full w-full bg-inherit";

/** A card that fills its time: a block, or a subgroup's span. */
export const CARD_BOX_CLASS_NAMES = {
  block: "@container flex h-full w-full min-w-0 flex-col gap-1 bg-inherit",
  span: "@container absolute flex min-w-0 flex-col gap-1 overflow-hidden rounded-md border p-1",
} as const;
