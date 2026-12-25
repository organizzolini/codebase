// 🔐 Private Constants

// 🔑 Public Constants

/** The most names one cell lists before counting the rest. */
export const LISTED_ENTRY_POINTS = 25;

/** The longest list of names a cell shows unfolded. */
export const UNFOLDED_ENTRY_POINTS = 2;

/** The longest table shown unfolded. */
export const UNFOLDED_ROWS = 10;

/** What a callable still there stopped or started being, by the side it is on. */
export const REMAINS_NOTES = {
  created: {
    "calls-nothing": "existed, made no call before",
    "not-an-entry-point": "existed, now an entry point",
  },
  deleted: {
    "calls-nothing": "still there, makes no call now",
    "not-an-entry-point": "still there, no longer an entry point",
  },
} as const;
