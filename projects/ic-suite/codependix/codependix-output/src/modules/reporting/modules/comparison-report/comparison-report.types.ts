// 🏷️ Types

import type { CodependixComparison } from "@codependix/interface";

/** One row of a report, under the section it belongs to. */
export interface ComparisonRow {
  readonly line: string;
  readonly section: string;
}

/** What rendering a comparison reads. */
export interface RenderComparisonArguments {
  readonly comparison: CodependixComparison;
  /** The longest the markdown may be, reached by leaving whole rows out. */
  readonly maximumCharacters?: number | undefined;
}
