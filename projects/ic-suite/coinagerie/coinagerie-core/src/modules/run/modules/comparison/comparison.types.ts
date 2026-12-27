// 🏷️ Types

import type { Moves } from "@codebase/processes";
import type { CoinagerieMeasurement } from "@coinagerie/interface";

/** What comparing two measurements reads. */
export interface CompareArguments {
  readonly after: CoinagerieMeasurement;
  readonly before: CoinagerieMeasurement;
  /** Each project's folder before to its folder after; a deleted one has none. */
  readonly moves: Moves;
}

/** One project's words on each side; empty where it is absent. */
export interface ComparedProject {
  after: ReadonlyMap<string, string>;
  before: ReadonlyMap<string, string>;
  name: string;
}

/** One project's definition of a word. */
export interface ProjectDefinition {
  readonly definition: string;
  readonly project: string;
}

/** One project's two definitions of a word it kept. */
export interface RedefinedDefinition {
  readonly after: string;
  readonly before: string;
  readonly project: string;
}

/** What one word went through, project by project. */
export interface WordChanges {
  readonly joined: ProjectDefinition[];
  /** Projects listing it on both sides. */
  readonly kept: string[];
  readonly left: ProjectDefinition[];
  readonly redefined: RedefinedDefinition[];
}
