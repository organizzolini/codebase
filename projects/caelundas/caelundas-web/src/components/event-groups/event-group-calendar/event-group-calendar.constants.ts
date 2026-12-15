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
