import type { categories } from "./wiktionary.constants";

// 🏷️ Types

/** Wiktionary Latin category keys, derived from `categories`. */
export type Category = keyof typeof categories;

/** One category of a scrape and the words that bound it. */
export interface CategoryRange {
  category: Category;
  endWord: string | undefined;
  startWord: string | undefined;
}

/** A bound of a scrape; without a category it bounds every one. */
export interface Position {
  category?: Category;
  word: string;
}

/** The bounds of a scrape, as given to `--start` and `--end`. */
export interface WiktionaryCommandOptions {
  end?: string;
  start?: string;
}
