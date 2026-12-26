// 🔐 Private Constants

// 🔑 Public Constants

/**
 * Each bar's first month and how many it spans, top to bottom.
 */
export const BAR_MONTHS: readonly (readonly [string, number])[] = [
  ["01", 12],
  ["01", 6],
  ["01", 3],
  ["04", 3],
  ["07", 6],
  ["07", 3],
  ["10", 3],
];

/**
 * How many months a bar spans, by its place's first letter.
 */
export const PLACE_MONTHS: Readonly<Record<string, number>> = {
  h: 6,
  q: 3,
  y: 12,
};
