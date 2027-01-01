import type { PlacedDay } from "./use-hour-days.types";

// 🔐 Private Constants

// 🔑 Public Constants

/** What a day no event is on holds. */
export const NO_EVENTS: Pick<PlacedDay, "present" | "through"> = {
  present: [],
  through: [],
};
