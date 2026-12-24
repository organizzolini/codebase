// 🏷️ Types

/** What one condition binds while its tree is compiled. */
export interface Bindings {
  /** The parameters in order, each placeholder's value. */
  readonly parameters: unknown[];
  /** The placeholder of each value already bound. */
  readonly placeholders: Map<number, string>;
}

/** A condition on a number `n`, and the values its placeholders bind. */
export interface FilteringCondition {
  readonly condition: string;
  readonly parameters: unknown[];
}

/** An exact fraction, its denominator positive. */
export interface Fraction {
  readonly denominator: number;
  readonly numerator: number;
}

/** A range's decimal bounds, start included, an empty side open. */
export interface Range {
  readonly end: string;
  readonly start: string;
}
