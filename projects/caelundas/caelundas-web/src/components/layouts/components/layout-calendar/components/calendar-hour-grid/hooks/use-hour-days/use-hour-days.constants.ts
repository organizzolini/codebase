import { MINUTES_PER_DAY } from "../../../../../../../calendar-page/components/index-calendar/hooks/use-event-format/calendar-format.constants";

import type { PlacedDay } from "./use-hour-days.types";

// 🔐 Private Constants

// 🔑 Public Constants

/** What a day no event is on holds. */
export const NO_EVENTS: Pick<PlacedDay, "present" | "through"> = {
  present: [],
  through: [],
};

/** The last minute a block starts at, leaving room to read it. */
export const LATEST_START = MINUTES_PER_DAY - 15;
