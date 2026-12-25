// 🏷️ Types

/** An exact fraction, its denominator positive. */
export interface Fraction {
  readonly denominator: number;
  readonly numerator: number;
}

/** A range's decimal bounds, an empty side open. */
export interface Range {
  readonly end: string;
  /** Whether the range keeps its end, as a BETWEEN does. */
  readonly isEndIncluded: boolean;
  /** Whether it keeps its start, as every range but GREATER_THAN does. */
  readonly isStartIncluded: boolean;
  readonly start: string;
}
