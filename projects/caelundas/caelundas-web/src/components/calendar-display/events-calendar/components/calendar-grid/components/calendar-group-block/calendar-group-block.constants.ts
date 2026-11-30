// ♟️ Constants

/**
 * The minutes a group's header takes at the top of an open block, as tall as a chip: 1.75rem of an hour of 4rem.
 */
export const HEADER_MINUTES = 26;

/**
 * The fewest minutes a card of one event is drawn for, so a short event's text stays legible: 1.5rem of an hour of 4rem.
 */
export const CARD_MINIMUM_MINUTES = 23;

/**
 * The fewest minutes a nested group's card is drawn for: its header and one card.
 */
export const GROUP_MINIMUM_MINUTES = HEADER_MINUTES + CARD_MINIMUM_MINUTES;

/**
 * The most minutes an open block grows to, though a day has more room.
 */
export const BLOCK_MAXIMUM_MINUTES = 10 * 60;

export const MINUTE_MILLISECONDS = 60_000;
