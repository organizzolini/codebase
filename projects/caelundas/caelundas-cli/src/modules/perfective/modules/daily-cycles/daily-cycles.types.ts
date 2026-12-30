// 🏷️ Types

import type { AzimuthElevationEphemerisBody } from "../../../ephemeris/ephemeris.types";

/** One of the four points of a body's day. */
export interface DailyCyclePoint {
  body: AzimuthElevationEphemerisBody;
  kind: "nadir" | "rise" | "set" | "zenith";
  name: string;
  symbol: string;
}

/** The elevation and horizon clearance windows around one minute for one body. */
export interface DailyCycleWindows {
  clearance: MinuteWindow;
  elevation: MinuteWindow;
}

/** A span between two of the Moon's horizon crossings. */
export interface MoonSpan {
  /** The crossing that starts it. */
  from: string;
  name: string;
  symbol: string;
  /** The crossing that ends it. */
  to: string;
}

/** Three consecutive minutes of a quantity: the one before, the minute itself, the one after. */
interface MinuteWindow {
  current: number;
  next: number;
  previous: number;
}
