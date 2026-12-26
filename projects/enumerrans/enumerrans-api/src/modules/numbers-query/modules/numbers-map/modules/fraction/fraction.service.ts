import { Injectable } from "@nestjs/common";

import {
  ABUNDANCY_BOUND_LIMIT,
  ABUNDANCY_MAXIMUM_DENOMINATOR,
  FIELD_BOUND_LIMIT,
} from "./fraction.constants";

import type { Fraction, Range } from "./fraction.types";
import type { QuerySqlBinder } from "@codebase/persistence";

/**
 * Turns decimal bounds into the exact fractions the numbers are compared with.
 */
@Injectable()
export class FractionService {
  // 🏗 Dependency Injection

  constructor() {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /**
   * The smallest fraction at least `top / bottom` whose denominator is at most
   * `maximum`, by continued fractions: the last two approximations bracket it.
   */
  private ceilingFraction(
    top: bigint,
    bottom: bigint,
    maximum: bigint,
  ): Fraction {
    let [previous, current] = [
      { denominator: 1n, numerator: 0n },
      { denominator: 0n, numerator: 1n },
    ];
    let [dividend, divisor] = [top, bottom];

    while (divisor !== 0n) {
      // BigInt division truncates, and a negative value must round down.
      const term =
        dividend / divisor -
        (dividend < 0n && dividend % divisor !== 0n ? 1n : 0n);
      const denominator = previous.denominator + term * current.denominator;
      if (denominator > maximum) break;

      [previous, current] = [
        current,
        {
          denominator,
          numerator: previous.numerator + term * current.numerator,
        },
      ];
      [dividend, divisor] = [divisor, dividend - term * divisor];
    }

    // Exact, or else one of these two lies above the value and one below.
    const steps =
      divisor === 0n
        ? 0n
        : (maximum - previous.denominator) / current.denominator;
    const between = {
      denominator: previous.denominator + steps * current.denominator,
      numerator: previous.numerator + steps * current.numerator,
    };
    const isAbove = current.numerator * bottom >= top * current.denominator;
    const above = isAbove ? current : between;

    return {
      denominator: Number(above.denominator),
      numerator: Number(above.numerator),
    };
  }

  /** Whether a column is at least, or at most, a decimal bound. */
  private compareSql(
    column: string,
    { operator, text }: { operator: "<=" | ">="; text: string },
    binder: QuerySqlBinder,
  ): string {
    // Abundancy is compared as its two integers, never as its double.
    const isRatio = column === "abundancy";
    const bounds = {
      limit: isRatio ? ABUNDANCY_BOUND_LIMIT : FIELD_BOUND_LIMIT,
      maximumDenominator: isRatio ? ABUNDANCY_MAXIMUM_DENOMINATOR : 1,
    };
    const { denominator, numerator } =
      operator === ">="
        ? this.smallestFractionAtLeast(text, bounds)
        : this.largestFractionAtMost(text, bounds);
    const bound = binder.bind(numerator, "bigint");

    return isRatio
      ? `n."abundancy_numerator" * ${binder.bind(denominator, "bigint")} ${operator} ${bound} * n."abundancy_denominator"`
      : `n."${column}" ${operator} ${bound}`;
  }

  // 🌎 Public Methods

  /**
   * The largest fraction at most the decimal `text`: the mirror of
   * `smallestFractionAtLeast`, over its negation.
   */
  public largestFractionAtMost(
    text: string,
    bounds: { limit: number; maximumDenominator: number },
  ): Fraction {
    const negated = text.startsWith("-") ? text.slice(1) : `-${text}`;
    const { denominator, numerator } = this.smallestFractionAtLeast(
      negated,
      bounds,
    );

    // Subtracted from zero, so that zero stays positive.
    return { denominator, numerator: 0 - numerator };
  }

  /** A column within exact bounds, null for no value: coalesce it. */
  public rangeSql(
    column: string,
    { end, isEndIncluded, isStartIncluded, start }: Range,
    binder: QuerySqlBinder,
  ): string {
    const bounds: string[] = [];
    if (start !== "" && isStartIncluded) {
      bounds.push(
        this.compareSql(column, { operator: ">=", text: start }, binder),
      );
    } else if (start !== "") {
      const reached = this.compareSql(
        column,
        { operator: "<=", text: start },
        binder,
      );
      bounds.push(`not (${reached})`);
    }
    if (end !== "" && isEndIncluded) {
      bounds.push(
        this.compareSql(column, { operator: "<=", text: end }, binder),
      );
    } else if (end !== "") {
      const reached = this.compareSql(
        column,
        { operator: ">=", text: end },
        binder,
      );
      bounds.push(`not (${reached})`);
    }

    return `(${bounds.join(" and ")})`;
  }

  /**
   * The smallest fraction at least the decimal `text`, so a stored fraction is at
   * least `text` exactly when it is at least this one.
   */
  public smallestFractionAtLeast(
    text: string,
    {
      limit,
      maximumDenominator,
    }: { limit: number; maximumDenominator: number },
  ): Fraction {
    if (Math.abs(Number(text)) > limit) {
      return { denominator: 1, numerator: Math.sign(Number(text)) * limit };
    }

    const [mantissa = "", exponent = "0"] = text.toLowerCase().split("e");
    const [whole = "", decimals = ""] = mantissa.split(".");
    const written = `${whole}${decimals}`;
    const digits = BigInt(written);
    // Zero passes any limit, so its exponent would cost a huge power.
    if (digits === 0n) return { denominator: 1, numerator: 0 };

    // Below 10 ** -1000 only the sign matters, so no smaller power is computed.
    const power = Math.max(
      Number(exponent) - decimals.length,
      -1000 - written.length,
    );

    return this.ceilingFraction(
      digits * 10n ** BigInt(Math.max(power, 0)),
      10n ** BigInt(Math.max(-power, 0)),
      BigInt(maximumDenominator),
    );
  }
}
