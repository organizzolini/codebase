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
   * The day a period's key begins on, the key itself for a day or week.
   */
  private dayOfKey(period: CoveredPeriod, key: string): string {
    return {
      day: key,
      month: `${key}-01`,
      week: key,
      year: `${key}-01-01`,
    }[period];
  }

  /**
   * The key a period beginning on a day is named by.
   */
  private keyOf(period: CoveredPeriod, start: string): string {
    return {
      day: start,
      month: start.slice(0, 7),
      week: start,
      year: start.slice(0, 4),
    }[period];
  }

  /**
   * The first day of the period after the one beginning on a day.
   */
  private nextStart(period: CoveredPeriod, start: string): string {
    const year = Number(start.slice(0, 4));
    const month = Number(start.slice(5, 7));

    return {
      day: this.writeDay(this.readDay(start) + MILLISECONDS_PER_DAY),
      month: this.writeDay(Date.UTC(year, month, 1)),
      week: this.writeDay(
        this.readDay(start) + DAYS_PER_WEEK * MILLISECONDS_PER_DAY,
      ),
      year: this.writeDay(Date.UTC(year + 1, 0, 1)),
    }[period];
  }

  /**
   * The period a During field names, or null for any other field.
   */
  private periodOf(field: string): CoveredPeriod | null {
    if (!field.startsWith(DURING_FIELD_PREFIX)) {
      return null;
    }

    const name = field.slice(DURING_FIELD_PREFIX.length);

    return COVERED_PERIODS.find((period) => period === name) ?? null;
  }

  /**
   * The UTC midnight a YYYY-MM-DD day begins at.
   */
  private readDay(day: string): number {
    return Date.parse(`${day}T00:00:00Z`);
  }

  /**
   * The first day of the period a day falls in, as YYYY-MM-DD.
   */
  private startOf(period: CoveredPeriod, day: string): string {
    const weekday = new Date(this.readDay(day)).getUTCDay();

    return {
      day,
      month: `${day.slice(0, 7)}-01`,
      week: this.writeDay(this.readDay(day) - weekday * MILLISECONDS_PER_DAY),
      year: `${day.slice(0, 4)}-01-01`,
    }[period];
  }

  /**
   * The YYYY-MM-DD day a UTC midnight begins, from its instant.
   */
  private writeDay(instant: number): string {
    return new Date(instant).toISOString().slice(0, 10);
  }

  // 🌎 Public Methods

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
   * The first and last local day a During key stands for, or null for a field
   * that is not a During field.
   */
  public toDays(field: string, key: string): DateRange | null {
    const period = this.periodOf(field);

    if (period === null) {
      return null;
    }

    const first = this.startOf(period, this.dayOfKey(period, key));
    const last = this.writeDay(
      this.readDay(this.nextStart(period, first)) - MILLISECONDS_PER_DAY,
    );

    return [first, last];
  }
}
