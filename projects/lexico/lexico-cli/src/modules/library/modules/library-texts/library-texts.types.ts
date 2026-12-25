import type { LibrarySourceRange } from "../library-sources/library-sources.types";

// 🏷️ Types

/** What names one stored text. */
export interface LibraryTextKey {
  author: string;
  path: string;
  source: string;
}

/** A stored text's key within its source. */
export type LibraryTextPath = Omit<LibraryTextKey, "source">;

/** One source as a run loaded it, to replace its rows. */
export interface LibraryTextsReplacement {
  /** Keys read but unusable: never removed, nor what nests under them. */
  kept: ReadonlySet<string>;
  /** The run's `--author` and `--text`, which leave other texts alone. */
  options: { author?: string; text?: string };
  range: LibrarySourceRange;
  source: string;
  /** Markdown by `<author>/<path>`. */
  texts: ReadonlyMap<string, string>;
  /** Inputs whose keys are unknown; any turns removal off. */
  unreadable: ReadonlySet<string>;
}
