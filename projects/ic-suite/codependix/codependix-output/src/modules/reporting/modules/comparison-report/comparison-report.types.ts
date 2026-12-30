// 🏷️ Types

import type { ComparisonRow } from "./modules/comparison-layout/comparison-layout.types";
import type { CodependixComparison } from "@codependix/interface";

/** Which side of a source's row an edge belongs on. */
export type ChangeWord = "added" | "removed";

/** One edge as its line words it. */
export interface DescribedEdge {
  readonly block?: string | undefined;
  readonly project: string;
  readonly source: string;
  readonly target: string;
}

/** What naming a node in a line reads. */
export interface NamingContext {
  /** The project of the section the line is in, left unsaid. */
  readonly own?: string | undefined;
  readonly projectFiles: CodependixComparison["projectFiles"];
  readonly repeated: ReadonlySet<string>;
}

/** A row of one project's section. */
export interface ProjectRow extends ComparisonRow {
  readonly project: string;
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
  readonly block?: string | undefined;
  readonly project: string;
  readonly removed: string[];
  readonly source: string;
}

/** How many imports test files gained and lost. */
export interface TestCounts {
  readonly added: number;
  readonly removed: number;
}
