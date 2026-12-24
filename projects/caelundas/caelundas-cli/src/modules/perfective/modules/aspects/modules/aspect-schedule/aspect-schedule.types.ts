// 🏷️ Types

import type { Body } from "../../../../../ephemeris/ephemeris.types";

/** Two bodies the detectors compare, and how fast they can close. */
export interface ScheduledPair {
  bodies: readonly [Body, Body];
  degreesPerDay: number;
}
