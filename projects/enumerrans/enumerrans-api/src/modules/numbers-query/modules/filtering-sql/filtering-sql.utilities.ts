import { TAGS } from "@codebase/enumerrans-core";

import { notFound } from "../../../requests/requests.utilities";

import { OTHER } from "./filtering-sql.constants";

import type { Fraction } from "./filtering-sql.types";

// 🌎 Public Functions

/** Refuses a pick that is neither `other` nor a direct child of the branch. */
export function checkChildren(branch: string, values: readonly string[]): void {
  const children = childrenOf(branch);

  for (const value of values) {
    if (value !== OTHER && !children.includes(value)) {
      throw notFound(`${branch}/${value}`, "filter");
    }
  }
}

/** Refuses a filter's pick the catalog does not let be filtered by. */
export function checkFilterable(
  branch: string,
  values: readonly string[],
): void {
  for (const value of values) {
    const picked = value === OTHER ? branch : value;
    const tag = TAGS.find(({ slug }) => slug === picked);

    // A disabled tag stays valid and matches nothing.
    if (tag !== undefined && !tag.isDisabled && !tag.isFilterable) {
      throw new RangeError(`${branch}/${value} cannot be filtered by.`);
    }
  }
}

/** The slugs of a tag's direct children. */
export function childrenOf(branch: string): string[] {
  return TAGS.filter(({ parents }) =>
    (parents as readonly string[]).includes(branch),
  ).map(({ slug }) => slug);
}

/**
 * The smallest fraction at least the decimal `text`, so a stored fraction is at
 * least `text` exactly when it is at least this one.
 */
export function smallestFractionAtLeast(
  text: string,
  { limit, maximumDenominator }: { limit: number; maximumDenominator: number },
): Fraction {
  if (Math.abs(Number(text)) > limit) {
    return { denominator: 1, numerator: Math.sign(Number(text)) * limit };
  }

  const [mantissa = "", exponent = "0"] = text.toLowerCase().split("e");
  const [whole = "", decimals = ""] = mantissa.split(".");
  // So tiny an exponent keeps only its sign, and would cost a huge power.
  const power = Math.max(Number(exponent), -1000) - decimals.length;
  const digits = BigInt(`${whole}${decimals}`);

  return ceilingFraction(
    digits * 10n ** BigInt(Math.max(power, 0)),
    10n ** BigInt(Math.max(-power, 0)),
    BigInt(maximumDenominator),
  );
}

// 🔏 Private Functions

/**
 * The smallest fraction at least `top / bottom` whose denominator is at most
 * `maximum`, by continued fractions: the last two approximations bracket it.
 */
function ceilingFraction(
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
      { denominator, numerator: previous.numerator + term * current.numerator },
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
