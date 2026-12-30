// 🏷️ Types

/** A line of a report, listed whole or left out whole. */
export interface ComparisonRow {
  /** Never folded away: it asks someone to act. */
  readonly isOpen?: boolean | undefined;
  readonly line: string;
  /** The heading it stands under. */
  readonly section: string;
  /** How many words it names. */
  readonly words: number;
}

/** What laying out a comparison reads. */
export interface RenderPageArguments {
  /** The line that counts what changed. */
  readonly counts: string;
  /** The longest the markdown may be, reached by leaving whole rows out. */
  readonly maximumCharacters?: number | undefined;
  readonly rows: readonly ComparisonRow[];
}
