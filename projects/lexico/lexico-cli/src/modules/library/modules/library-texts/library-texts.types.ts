import type { LibrarySourceRange } from "../library-sources/library-sources.types";

// 🏷️ Types

/** What names one stored text. */
export interface LibraryTextKey {
  author: string;
  path: string;
  source: string;
}

/** One source as a run loaded it, to replace its rows. */
export interface LibraryTextsReplacement {
  /** Whether every input was read, so a missing text is really gone. */
  isWhole: boolean;
  /** The run's `--author` and `--text`, which leave other texts alone. */
  options: { author?: string; text?: string };
  range: LibrarySourceRange;
  source: string;
  /** Markdown by `<author>/<path>`. */
  texts: ReadonlyMap<string, string>;
}
