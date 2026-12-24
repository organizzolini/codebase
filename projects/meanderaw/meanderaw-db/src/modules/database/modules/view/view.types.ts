// 🏷️ Types

/** A named pattern: its view and the tag rules. */
export interface PatternDefinition {
  readonly name: string;
  readonly note: string;
  /** All must hold. */
  readonly rules: readonly PatternRule[];
  /** The slug of its view and of its tag. */
  readonly slug: string;
}

/** A tag rule; a number's tag means any of its values. */
export interface PatternRule {
  /** Whether the tag must be absent. */
  readonly negated?: boolean;
  /** A tag's slug. */
  readonly tag: string;
}
