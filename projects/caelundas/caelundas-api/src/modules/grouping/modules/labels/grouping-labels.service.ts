import { Injectable } from "@nestjs/common";

import {
  END_FIELD_PREFIX,
  HOURS_PER_HALF_DAY,
  WEEKDAY_NAMES,
} from "../../grouping.constants";

/**
 * Writes the headings of the groups of derived fields.
 */
@Injectable()
export class GroupingLabelsService {
  // 🏗 Dependency Injection

  constructor() {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /**
   * Writes a `YYYY-MM-DD` day, read as noon UTC so any zone gives that day.
   */
  private writeDay(day: string, options: Intl.DateTimeFormatOptions): string {
    return new Date(`${day}T12:00:00.000Z`).toLocaleDateString("en-US", {
      ...options,
      timeZone: "UTC",
    });
  }

  // 🌎 Public Methods

  /**
   * Writes a derived group key as the web's heading reads it, such as "Q1 2026" or "3 PM"; other keys as they are.
   */
  public formatDerivedKey(field: string, key: string): string {
    const period = field.startsWith(END_FIELD_PREFIX)
      ? field.slice(END_FIELD_PREFIX.length)
      : field;

    if (period === "hour") {
      const hour = Number(key);
      const twelveHour = hour % HOURS_PER_HALF_DAY || HOURS_PER_HALF_DAY;

      return `${String(twelveHour)} ${hour < HOURS_PER_HALF_DAY ? "AM" : "PM"}`;
    }

    if (period === "month") {
      return this.writeDay(`${key}-15`, { month: "long", year: "numeric" });
    }

    if (period === "quarter") {
      const [year = "", quarter = ""] = key.split("-");

      return `${quarter} ${year}`;
    }

    if (period === "week") {
      return `Week of ${this.writeDay(key, { day: "numeric", month: "long", year: "numeric" })}`;
    }

    if (period === "day") {
      return this.writeDay(key, {
        day: "numeric",
        month: "long",
        weekday: "long",
        year: "numeric",
      });
    }

    return period === "weekday" ? (WEEKDAY_NAMES[Number(key)] ?? key) : key;
  }
}
