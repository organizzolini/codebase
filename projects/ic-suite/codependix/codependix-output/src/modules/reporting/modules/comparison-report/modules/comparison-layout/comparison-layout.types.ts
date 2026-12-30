// 🏷️ Types

/** One row of a report, listed whole or left out whole. */
export interface ComparisonRow {
  /** The part of its project's section it belongs to. */
  readonly block?: string | undefined;
  readonly groups: readonly RowGroup[];
  /** How its line starts. */
  readonly head: string;
  /** Its heading; a row without one stands alone. */
  readonly section?: string | undefined;
}

/** A row written out, and where it goes. */
export interface FormattedRow {
  readonly block: string | undefined;
  readonly line: string;
  readonly section: string | undefined;
}

/** What laying out a comparison reads. */
export interface RenderPageArguments {
  readonly counts: readonly string[];
  /** The longest the markdown may be, reached by leaving whole rows out. */
  readonly maximumCharacters?: number | undefined;
  readonly rows: readonly ComparisonRow[];
}

/** Names a row lists after a word. */
export interface RowGroup {
  readonly items: readonly string[];
  readonly label: string;
}
