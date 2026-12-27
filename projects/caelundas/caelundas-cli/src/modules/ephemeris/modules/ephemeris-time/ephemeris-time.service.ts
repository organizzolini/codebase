import { Injectable } from "@nestjs/common";
import moment, { type Moment } from "moment-timezone";
import { utc_to_jd } from "sweph";

import {
  GREGORIAN_CALENDAR_FLAG,
  MINUTE_CACHE_LIMIT,
} from "../../ephemeris.constants";

import type { JulianDays } from "../../ephemeris.types";

/**
 * Time conversion and iteration utilities for ephemeris calculations.
 */
@Injectable()
export class EphemerisTimeService {
  // 🏗 Dependency Injection

  constructor() {}

  // 🔐 Private Fields

  /** Julian days worked out so far, by the minute's epoch milliseconds. */
  private readonly julianDaysByMinute = new Map<number, JulianDays>();

  /** Timestamps made so far, by the minute's epoch milliseconds. */
  private readonly timestampByMinute = new Map<number, string>();

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Works out a UTC moment's Julian days; throws when utc_to_jd fails. */
  private computeJulianDays(date: Moment): JulianDays {
    const utc = new Date(date.valueOf());
    const result = utc_to_jd(
      utc.getUTCFullYear(),
      utc.getUTCMonth() + 1,
      utc.getUTCDate(),
      utc.getUTCHours(),
      utc.getUTCMinutes(),
      utc.getUTCSeconds(),
      GREGORIAN_CALENDAR_FLAG,
    );
    if (result.flag < 0) {
      throw new Error(
        `utc_to_jd failed for ${date.toISOString()}: ${result.error}`,
      );
    }
    return {
      julianDayEphemerisTime: result.data[0],
      julianDayUniversalTime: result.data[1],
    };
  }

  /** A minute's answer, worked out once while about a day of minutes is in use. */
  private remember<Answer>(
    answers: Map<number, Answer>,
    minute: Moment,
    compute: () => Answer,
  ): Answer {
    const epoch = minute.valueOf();
    const remembered = answers.get(epoch);
    if (remembered !== undefined) {
      return remembered;
    }
    const answer = compute();
    if (answers.size >= MINUTE_CACHE_LIMIT) {
      answers.clear();
    }
    answers.set(epoch, answer);
    return answer;
  }

  // 🌎 Public Methods

  /**
   * Converts a UTC moment to Julian Day ephemeris and universal time numbers.
   *
   * @throws When utc_to_jd fails (invalid calendar or internal error).
   */
  public dateToJulianDays(date: Moment): JulianDays {
    return this.remember(this.julianDaysByMinute, date, () =>
      this.computeJulianDays(date),
    );
  }

  /**
   * Generates minute-by-minute moments from start (inclusive) to end (inclusive).
   */
  public *generateMinutes(start: Moment, end: Moment): Generator<Moment> {
    const endMs = end.valueOf();
    let currentMs = start.valueOf();
    while (currentMs <= endMs) {
      yield moment.utc(currentMs);
      currentMs += 60_000;
    }
  }

  /**
   * The ISO 8601 UTC string an ephemeris is keyed by, the same as the moment's
   * `toISOString()` but without the clone and validity check moment makes first,
   * which a sweep pays millions of times. Throws on an invalid moment.
   */
  public toEphemerisTimestamp(minute: Moment): string {
    return this.remember(this.timestampByMinute, minute, () =>
      new Date(minute.valueOf()).toISOString(),
    );
  }
}
