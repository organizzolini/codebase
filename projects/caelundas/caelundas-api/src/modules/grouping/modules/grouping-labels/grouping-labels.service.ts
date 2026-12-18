import { Injectable } from "@nestjs/common";

import {
  DURING_FIELD_PREFIX,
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
   * Formats a calendar date period (`year`, `month`, `week`, or `day`), or null.
   */
  private formatDatePeriod(period: string, raw: string): null | string {
    if (period === "year" && /^\d{4}$/u.test(raw)) {
      return raw;
    }

    if (period === "month" && /^\d{4}_\d{2}$/u.test(raw)) {
      return this.writeDay(`${raw.replace("_", "-")}-15`, {
        month: "long",
        year: "numeric",
      });
    }

    if (period === "week" && /^\d{4}_\d{2}_\d{2}$/u.test(raw)) {
      return `Week of ${this.writeDay(raw.replaceAll("_", "-"), { day: "numeric", month: "long", year: "numeric" })}`;
    }

    if (period === "day" && /^\d{4}_\d{2}_\d{2}$/u.test(raw)) {
      return this.writeDay(raw.replaceAll("_", "-"), {
        day: "numeric",
        month: "long",
        weekday: "long",
        year: "numeric",
      });
    }

    return null;
  }

  /**
   * Formats a twelve-hour clock label for a two-digit hour value, or null.
   */
  private formatHour(raw: string): null | string {
    if (!/^\d{2}$/u.test(raw)) {
      return null;
    }

    const hour = Number(raw);

    if (hour > 23) {
      return null;
    }

    const twelveHour = hour % HOURS_PER_HALF_DAY || HOURS_PER_HALF_DAY;

    return `${String(twelveHour)} ${hour < HOURS_PER_HALF_DAY ? "AM" : "PM"}`;
  }

  /**
   * Splits a time key into its optional edge prefix, period name and raw value.
   */
  private splitKey(
    key: string,
  ): null | { edge: string; period: string; raw: string } {
    const edge =
      [DURING_FIELD_PREFIX, END_FIELD_PREFIX].find((candidate) =>
        key.startsWith(candidate),
      ) ?? "";
    const rest = key.slice(edge.length);
    const separator = rest.indexOf("_");

    return separator === -1
      ? null
      : {
          edge,
          period: rest.slice(0, separator),
          raw: rest.slice(separator + 1),
        };
  }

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
   * Writes a derived time key as its heading, such as "March 2026" or "3 PM"; other keys as they are.
   */
  public formatDerivedKey(_field: string, key: string): string {
    const parts = this.splitKey(key);

    if (parts === null) {
      return key;
    }

    const { edge, period, raw } = parts;
    const dated = this.formatDatePeriod(period, raw);

    if (dated !== null) {
      return dated;
    }

    if (period === "hour" && edge !== DURING_FIELD_PREFIX) {
      return this.formatHour(raw) ?? key;
    }

    if (
      period === "weekday" &&
      edge !== DURING_FIELD_PREFIX &&
      /^[0-6]$/u.test(raw)
    ) {
      return WEEKDAY_NAMES[Number(raw)] ?? key;
    }

    return period === "duration" && edge === "" && raw !== "" ? raw : key;
  }
}
