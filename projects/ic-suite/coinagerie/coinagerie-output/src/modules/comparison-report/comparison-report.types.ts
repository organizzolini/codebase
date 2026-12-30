// 🏷️ Types

import type { CoinagerieComparison } from "@coinagerie/interface";

/** What rendering a comparison reads. */
export interface RenderComparisonArguments {
  readonly comparison: CoinagerieComparison;
  /** The longest the markdown may be, reached by leaving whole rows out. */
  readonly maximumCharacters?: number | undefined;
}

/** Words that share a line's start, listed together. */
export interface WordGroup {
  readonly head: string;
  readonly words: string[];
}
