// 🔐 Private Constants

// 🔑 Public Constants

/** The most names one cell lists before counting the rest. */
export const LISTED_ENTRY_POINTS = 25;

/** The longest list of names a cell shows unfolded. */
export const UNFOLDED_ENTRY_POINTS = 2;

/** The longest table shown unfolded. */
export const UNFOLDED_ROWS = 10;

/** What a callable still there did not do on the side without its stack. */
export const REMAINS_NOTES = {
  created: "existed, made no call before",
  deleted: "still there, makes no call now",
} as const;
