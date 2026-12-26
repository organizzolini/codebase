import { Injectable } from "@nestjs/common";

import { DATE_PATTERN } from "../../filtering.constants";

// A condition's values come from the builder or a hand-edited link, so each reader
// answers "nothing" for what its field cannot use, and the rule is refused.

/**
 * Reads the values a condition was given, keeping what its field can use.
 */
@Injectable()
export class EventFilterValuesService {
  // 🏗 Dependency Injection

  constructor() {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /**
   * Reads a whole number written as digits with an optional sign, or `NaN`.
   */
  private readInteger(value: string): number {
    return /^\s*[+-]?\d+\s*$/u.test(value) ? Number(value) : Number.NaN;
  }

  // 🌎 Public Methods

  /** Whether a calendar has every one of the days. */
  public areCalendarDays(days: readonly string[]): boolean {
    return days.every((day) => this.readDay(day) !== null);
  }

  /**
   * Reads a `YYYY-MM-DD` value that is a real calendar day, or `null`.
   */
  public readDay(value: string): null | string {
    const instant = Date.parse(`${value}T00:00:00Z`);

    return DATE_PATTERN.test(value) &&
      Number.isFinite(instant) &&
      new Date(instant).toISOString().slice(0, 10) === value
      ? value
      : null;
  }

  /**
   * Reads a pair of whole numbers from `minimum` to `maximum` in order, or
   * `null`.
   */
  public readIntegerRange(
    values: readonly string[],
    bounds: Readonly<{ maximum: number; minimum: number }>,
  ): [number, number] | null {
    const [first, second] = values;

    if (values.length !== 2 || first === undefined || second === undefined) {
      return null;
    }

    const from = this.readInteger(first);
    const to = this.readInteger(second);

    // `NaN` fails every comparison, so a value that is no integer reads as
    // outside the bounds.
    return from >= bounds.minimum && to <= bounds.maximum && from <= to
      ? [from, to]
      : null;
  }

  /**
   * Reads distinct whole numbers in bounds, in first-appearance order, or
   * `null` when one is none.
   */
  public readIntegers(
    values: readonly string[],
    bounds: Readonly<{ maximum: number; minimum: number }>,
  ): null | number[] {
    const integers = new Set<number>();

    for (const value of values) {
      const integer = this.readInteger(value);

      // Negated, as `NaN` fails every comparison.
      if (!(integer >= bounds.minimum && integer <= bounds.maximum)) {
        return null;
      }

      integers.add(integer);
    }

    return [...integers];
  }
}
