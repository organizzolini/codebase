import { constants } from "sweph";

import { EphemerisUnavailableError } from "./ephemeris.constants";

import type { SwissEphemerisSubject } from "./ephemeris.types";
import type { Moment } from "moment-timezone";

// 🌎 Public Functions

/**
 * Throws unless a `calc` or `pheno_ut` result came from the Swiss Ephemeris
 * files; a built-in fallback throws `EphemerisUnavailableError`.
 */
export function assertSwissEphemerisResult(
  result: { error: string; flag: number },
  subject: SwissEphemerisSubject,
): void {
  if (result.flag < 0) {
    throw new Error(
      `${subject.tool} failed for ${subject.body}: ${result.error}`,
    );
  }

  if ((result.flag & constants.SEFLG_SWIEPH) === 0) {
    throw new EphemerisUnavailableError(subject, result.error);
  }
}

/**
 * The ISO 8601 UTC string an ephemeris is keyed by, the same as the moment's
 * `toISOString()` but without the clone and validity check moment makes first,
 * which a sweep pays millions of times. Throws on an invalid moment.
 */
export function toEphemerisTimestamp(minute: Moment): string {
  return new Date(minute.valueOf()).toISOString();
}

// 🔏 Private Functions
