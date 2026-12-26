// 🏷️ Types

import type { CodependixComparison } from "@codependix/interface";

/** Which side of a source's row an edge belongs on. */
export type ChangeWord = "added" | "removed";

/** One row of a report, under the section it belongs to. */
export interface ComparisonRow {
  readonly line: string;
  readonly section: string;
  /** What orders it within its section; rows without one come last. */
  readonly source?: string | undefined;
}

/** One edge as its line words it. */
export interface DescribedEdge {
  readonly section: string;
  readonly source: string;
  readonly target: string;
}

/** What rendering a comparison reads. */
export interface RenderComparisonArguments {
  readonly comparison: CodependixComparison;
  /** The longest the markdown may be, reached by leaving whole rows out. */
  readonly maximumCharacters?: number | undefined;
}

/** What one source gained and lost. */
export interface SourceChanges {
  readonly added: string[];
  readonly removed: string[];
  readonly section: string;
  readonly source: string;
}
