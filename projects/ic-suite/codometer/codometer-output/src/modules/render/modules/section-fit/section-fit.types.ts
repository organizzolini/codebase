// 🏷️ Types

/** What a section is fitted from. */
export interface FitSectionArguments {
  /** The longest the section may be; unset for any length. */
  maximumCharacters: number | undefined;
  parts: SectionParts;
  /** How many files the unlisted part lists. */
  unlistedCount: number;
  /** The table's lines again, line for line, naming nothing. */
  unnamedTable: readonly string[];
}

/** Each part's lines, none where there is nothing to say. */
export interface SectionParts {
  fold: readonly string[];
  problems: readonly string[];
  sizes: readonly string[];
  table: readonly string[];
  unchanged: readonly string[];
  unlisted: readonly string[];
  unweighed: readonly string[];
}

/** One stretch of the section, and what it says when cut. */
export interface SectionPiece {
  /** Unset for a stretch that is never cut. */
  shorter: string | undefined;
  text: string;
}
