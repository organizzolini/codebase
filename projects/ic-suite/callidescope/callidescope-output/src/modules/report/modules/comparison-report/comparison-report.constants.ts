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

/** Names the tool that wrote the report. */
export const HEADING = "## 🔬 Callidescope";

/** Says what the report's words mean, to a reader new to them. */
export const LEGEND =
  '_An entry point is a function a stack starts at. Depth counts the functions on its longest chain, itself included, "at least" when a call could not be followed. Breadth is how many functions one calls directly. Bold marks the ones that changed._';

/** The heading of each way a declared entry point fails to resolve, in order. */
export const UNRESOLVED_TITLES = [
  ["not-found", "Entry points not found"],
  ["ambiguous", "Ambiguous"],
  ["invalid", "Invalid"],
] as const;
