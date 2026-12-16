import { Injectable } from "@nestjs/common";

import {
  COVERED_PERIODS,
  DAYS_PER_WEEK,
  DURING_FIELD_PREFIX,
  MILLISECONDS_PER_DAY,
} from "../../grouping.constants";

import type { DateRange } from "../../../filtering/filtering.types";
import type { CoveredPeriod } from "../../grouping.types";

/**
 * Lists the periods a range of local days covers, as the keys of a During
 * field, and reads a key back into the days it stands for.
 */
@Injectable()
export class GroupingPeriodsService {
  // 🏗 Dependency Injection

  constructor() {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /**
   * The day a period's key begins on: the key itself for a day or week.
   */
  private dayOfKey(period: CoveredPeriod, key: string): string {
    if (period === "month") {
      return `${key}-01`;
    }

    if (period === "year") {
      return `${key}-01-01`;
    }

    return key;
  }

  /**
   * The key a period beginning on a day is named by.
   */
  private keyOf(period: CoveredPeriod, start: string): string {
    if (period === "month") {
      return start.slice(0, 7);
    }

    if (period === "year") {
      return start.slice(0, 4);
    }

    return start;
  }

  /**
   * The first day of the period after the one beginning on a day.
   */
  private nextStart(period: CoveredPeriod, start: string): string {
    if (period === "month") {
      return this.writeDay(
        Date.UTC(Number(start.slice(0, 4)), Number(start.slice(5, 7)), 1),
      );
    }

    if (period === "year") {
      return this.writeDay(Date.UTC(Number(start.slice(0, 4)) + 1, 0, 1));
    }

    const step = period === "week" ? DAYS_PER_WEEK : 1;

    return this.writeDay(this.readDay(start) + step * MILLISECONDS_PER_DAY);
  }

  /**
   * The UTC midnight a YYYY-MM-DD day begins at, or NaN for a malformed day.
   */
  private readDay(day: string): number {
    return Date.parse(`${day}T00:00:00Z`);
  }

  /**
   * The first day of the period a day falls in.
   */
  private startOf(period: CoveredPeriod, day: string): string {
    if (period === "month") {
      return `${day.slice(0, 7)}-01`;
    }

    if (period === "year") {
      return `${day.slice(0, 4)}-01-01`;
    }

    if (period === "week") {
      const instant = this.readDay(day);

      return this.writeDay(
        instant - new Date(instant).getUTCDay() * MILLISECONDS_PER_DAY,
      );
    }

    return day;
  }

  /**
   * The YYYY-MM-DD day a UTC midnight begins.
   */
  private writeDay(instant: number): string {
    return new Date(instant).toISOString().slice(0, 10);
  }

  // 🌎 Public Methods

  /**
   * The days two ranges share; its first day follows its last when they share none.
   */
  public intersect(range: DateRange, bounds: DateRange): DateRange {
    return [
      range[0].localeCompare(bounds[0]) > 0 ? range[0] : bounds[0],
      range[1].localeCompare(bounds[1]) < 0 ? range[1] : bounds[1],
    ];
  }

  /**
   * The keys of every period the local days touch, earliest first.
   */
  public listKeys(period: CoveredPeriod, days: DateRange): string[] {
    const [first, last] = days;
    const keys: string[] = [];

    for (
      let start = this.startOf(period, first);
      first <= last && start <= last;
      start = this.nextStart(period, start)
    ) {
      keys.push(this.keyOf(period, start));
    }

    return keys;
  }

  /**
   * The period a During field groups by, or null for any other field.
   */
  public periodOf(field: string): CoveredPeriod | null {
    if (!field.startsWith(DURING_FIELD_PREFIX)) {
      return null;
    }

    const name = field.slice(DURING_FIELD_PREFIX.length);

    return COVERED_PERIODS.find((period) => period === name) ?? null;
  }

  /**
   * The first and last local day a During key stands for, or null for a
   * non-During field or malformed key.
   */
  public toDays(field: string, key: string): DateRange | null {
    const period = this.periodOf(field);

    if (period === null) {
      return null;
    }

    const day = this.dayOfKey(period, key);
    const instant = this.readDay(day);

    if (!Number.isFinite(instant) || this.writeDay(instant) !== day) {
      return null;
    }

    const start = this.startOf(period, day);

    if (this.keyOf(period, start) !== key) {
      return null;
    }

    return [
      start,
      this.writeDay(
        this.readDay(this.nextStart(period, start)) - MILLISECONDS_PER_DAY,
      ),
    ];
  }
}
