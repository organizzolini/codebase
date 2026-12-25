import {
  bucketBoundsOf,
  CARRIED_BRANCHES,
  childrenOf,
  isBelow,
  TAGS,
} from "@codebase/enumerrans-core";

import { OTHER } from "../../../requests/requests.constants";
import { fieldOf, notFound } from "../../../requests/requests.utilities";

import type { Fraction } from "./filtering-sql.types";
import type { BucketBounds, BucketDefinition } from "@codebase/enumerrans-core";

// 🌎 Public Functions

/** The bounds of the bucket at `start`. @throws RangeError when none starts there. */
export function boundsAt(
  bucket: BucketDefinition,
  start: string,
): BucketBounds {
  const bounds = bucketBoundsOf(bucket, start);
  if (bounds === undefined) {
    throw new RangeError(`No bucket of ${bucket.slug} starts at ${start}.`);
  }

  return bounds;
}

/**
 * The tags to read for numbers under `slug`: a branch no number carries holds
 * only its children's, and a disabled one no number.
 */
export function carriedTagsOf(slug: string): string[] {
  const children = childrenOf(slug);
  if (children.length === 0 || CARRIED_BRANCHES.includes(slug)) return [slug];

  return children.flatMap((child) =>
    TAGS.some((tag) => tag.slug === child && tag.isDisabled)
      ? []
      : carriedTagsOf(child),
  );
}

/** Refuses a pick that is neither `other` nor a tag below the branch. */
export function checkBelow(branch: string, values: readonly string[]): void {
  for (const value of values) {
    if (value !== OTHER && !isBelow(value, branch)) {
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

    if (tag !== undefined && !tag.isFilterable) {
      throw new RangeError(`${branch}/${value} cannot be filtered by.`);
    }
  }
}

/** The number column a bucket set reads. */
export function columnOf(bucket: BucketDefinition): string {
  return fieldOf(bucket.field).column;
}

/**
 * The largest fraction at most the decimal `text`: the mirror of
 * `smallestFractionAtLeast`, over its negation.
 */
export function largestFractionAtMost(
  text: string,
  bounds: { limit: number; maximumDenominator: number },
): Fraction {
  const negated = text.startsWith("-") ? text.slice(1) : `-${text}`;
  const { denominator, numerator } = smallestFractionAtLeast(negated, bounds);

  // Subtracted from zero, so that zero stays positive.
  return { denominator, numerator: 0 - numerator };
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
  const written = `${whole}${decimals}`;
  const digits = BigInt(written);
  // Zero passes any limit, so its exponent would cost a huge power.
  if (digits === 0n) return { denominator: 1, numerator: 0 };

  // Below 10 ** -1000 only the sign matters, so no smaller power is computed.
  const power = Math.max(
    Number(exponent) - decimals.length,
    -1000 - written.length,
  );

  return ceilingFraction(
    digits * 10n ** BigInt(Math.max(power, 0)),
    10n ** BigInt(Math.max(-power, 0)),
    BigInt(maximumDenominator),
  );
}

/** The column of `n` that is true for a tag. */
export function tagColumnOf(slug: string): string {
  return slug.replaceAll("-", "_");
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
