import type { UseSkyfieldOverlaysResult } from "./use-skyfield-overlays.types";

// 🔐 Private Constants

// 🔑 Public Constants

/** The overlays of a sky whose events are unread. */
export const EMPTY_OVERLAYS: UseSkyfieldOverlaysResult = {
  bodySlugs: [],
  events: [],
};

/** The attributes of horizon events, which place nothing in the sky. */
export const HORIZON_FIELDS = ["lunar-day", "solar-day", "twilight"] as const;
