// 🔐 Private Constants

// 🔑 Public Constants

/** How often the reads are looked at, in milliseconds. */
export const LOOK_INTERVAL = 50;

/** The longest a scroll back waits for them, in milliseconds. */
export const LONGEST_WAIT = 10_000;

/** What shows the reader has the page in hand. */
export const READER_EVENTS = ["keydown", "pointerdown", "touchmove", "wheel"];
