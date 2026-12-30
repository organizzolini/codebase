// 🏷️ Types

import type {
  CoordinateEphemeris,
  DistanceEphemeris,
} from "../../../../../ephemeris/ephemeris.types";
import type { SOLAR_YEAR_POINTS } from "./annual-solar-cycle.constants";
import type { Moment } from "moment-timezone";

/** Arguments used to build a single annual solar cycle event. */
export interface BuildSolarCycleEventArguments {
  date: Moment;
  description: string;
  symbol: string;
  tag: string;
}

/** Arguments required to detect all annual solar cycle events at a minute. */
export interface DetectAnnualSolarCycleArguments {
  minute: Moment;
  sunCoordinateEphemeris: CoordinateEphemeris;
  sunDistanceEphemeris: DistanceEphemeris;
}

/** Arguments required to detect annual solar cycle marker events. */
export interface DetectAnnualSolarCycleEventsArguments {
  minute: Moment;
  sunCoordinateEphemeris: CoordinateEphemeris;
}

/** Arguments required to detect solar apsis events. */
export interface DetectSolarApsisEventsArguments {
  minute: Moment;
  sunDistanceEphemeris: DistanceEphemeris;
}

/**
 * Represents the Sun's previous and current ecliptic longitudes around a minute boundary.
 */
export interface SolarCycleLongitudes {
  currentLongitude: number;
  previousLongitude: number;
}

/** Sun's radial speed (AU/day) at this and the prior minute. */
export interface SolarDistanceSample {
  current: number;
  previous: number;
}

/** One of the sixteen points of the solar year. */
export type SolarYearPoint = (typeof SOLAR_YEAR_POINTS)[number];

/** A span of the Sun's year between two of its points. */
export interface SolarYearSpan {
  description: string;
  /** The point that starts it. */
  from: string;
  name: string;
  /** Absent: the symbol of its named point. */
  symbol?: string;
  /** Raw tags beside the cycle's own. */
  tags: readonly string[];
  /** The point that ends it. */
  to: string;
}
