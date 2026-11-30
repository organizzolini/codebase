// ♟️ Constants

/**
 * What an open block lays out in: the header and padding, a row of cards and the cards a row fits, in rem, by view.
 */
export const BLOCK_ROOM = {
  day: { cardsPerRow: 4, headerRem: 2.25, rowRem: 1.875 },
  week: { cardsPerRow: 1, headerRem: 2.25, rowRem: 3.5 },
} as const;

/**
 * The most hours an open block grows to, though a day has more room.
 */
export const BLOCK_MAXIMUM_HOURS = 10;

/**
 * The height of an hour of the grid, in rem.
 */
export const HOUR_REM = 4;
