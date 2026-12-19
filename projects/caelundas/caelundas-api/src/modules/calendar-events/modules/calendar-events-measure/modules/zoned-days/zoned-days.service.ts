import { Injectable } from "@nestjs/common";

import { MILLISECONDS_PER_DAY } from "../../../../../grouping/grouping.constants";

/**
 * Date and timezone helpers for resolving measurement spans over local days.
 */
@Injectable()
export class ZonedDaysService {
  // 🏗 Dependency Injection

  constructor() {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /**
   * The instant a local day starts at, in a zone, in epoch milliseconds.
   */
  public readZonedStart(day: string, timezone: string): number {
    const format = new Intl.DateTimeFormat("en-US", {
      day: "numeric",
      hour: "numeric",
      hourCycle: "h23",
      minute: "numeric",
      month: "numeric",
      second: "numeric",
      timeZone: timezone,
      year: "numeric",
    });
    const offsetAt = (instant: number): number => {
      const parts = format.formatToParts(instant);
      const read = (type: string): number =>
        Number(parts.find((part) => part.type === type)?.value);

      return (
        Date.UTC(
          read("year"),
          read("month") - 1,
          read("day"),
          read("hour"),
          read("minute"),
          read("second"),
        ) -
        Math.floor(instant / 1000) * 1000
      );
    };
    const wall = Date.parse(`${day}T00:00:00Z`);

    return wall - offsetAt(wall - offsetAt(wall));
  }

  /**
   * The local day a number of days from another.
   */
  public shiftDay(day: string, days: number): string {
    return new Date(
      Date.parse(`${day}T00:00:00Z`) + days * MILLISECONDS_PER_DAY,
    )
      .toISOString()
      .slice(0, 10);
  }
}
