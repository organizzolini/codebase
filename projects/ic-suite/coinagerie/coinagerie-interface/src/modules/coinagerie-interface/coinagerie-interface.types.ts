// 🏷️ Types

/** A coinagerie configuration default export; paths are relative to the scan root. */
export interface CoinagerieConfiguration {
  exclude?: CoinagerieExclusions | undefined;
  /**
   * Merges a derivational family into one headword, such as `configuration`
   * into `configure`. Receives lemmas and must return a non-empty string.
   */
  fold?: FoldWord | undefined;
  /**
   * Globs naming the files the run scans, matched with `path.matchesGlob`.
   * Defaults to every file, dot-files included.
   */
  include?: string[] | undefined;
  /** Where the glossary is kept. With none, a run only prints it. */
  outputs?: CoinagerieOutput[] | undefined;
  /**
   * Words listed exactly as written, skipping every fold: `pisces` stays
   * `pisces` rather than losing its last letter.
   */
  unfolded?: string[] | undefined;
}

/** What a run leaves out, on top of whatever `.gitignore` already ignores. */
export interface CoinagerieExclusions {
  /** Globs naming files left out of the scan. */
  paths?: string[] | undefined;
  /**
   * Words left out of the glossary: a list, or a function returning one.
   * Excluding `service` also excludes `services`, since exclusion applies after
   * folding.
   */
  words?: ExcludedWords | undefined;
}

/** A JSON destination: a flat object, `""` for undefined words. */
export interface CoinagerieJsonOutput {
  path: string;
  type: "json";
}

/** Markdown destination: block between `coinagerie:start` and `coinagerie:end`, appended if absent. */
export interface CoinagerieMarkdownOutput {
  /** Rendered under the heading, telling a reader what the block is. */
  description?: string | undefined;
  path: string;
  type: "markdown";
}

/** One place a glossary is kept. */
export type CoinagerieOutput = CoinagerieJsonOutput | CoinagerieMarkdownOutput;

/** Flags overriding config fields; paths resolve from the working directory. */
export interface ConfigurationOverrides {
  /** Replaces the description of every markdown destination. */
  description?: string | undefined;
  /** Replaces `exclude.paths`. */
  excludePaths?: string[] | undefined;
  /** Replaces `include`. */
  include?: string[] | undefined;
  /** A JSON destination that replaces the file's `outputs`. */
  outputJson?: string | undefined;
  /** A markdown destination that replaces the file's `outputs`. */
  outputMarkdown?: string | undefined;
}

/** One entry of `exclude.words`: an exact word, or a pattern matching many. */
export type ExcludedWord = RegExp | string;

/** Excluded words or patterns, or a function returning them. */
export type ExcludedWords =
  | (() => ExcludedWord[] | Promise<ExcludedWord[]>)
  | ExcludedWord[];

/** A function from a word to the headword it is folded into. */
export type FoldWord = (word: string) => string;

/** Words and definitions, empty if unwritten; a map avoids `constructor`. */
export type Glossary = ReadonlyMap<string, string>;

/** Disagreement with the code; both lists empty means agreement. */
export interface GlossaryDifference {
  /** Words the code uses that the destination does not list. */
  missing: string[];
  /** The destination's path, absolute. */
  path: string;
  /** Words the destination lists that the code no longer uses. */
  stale: string[];
  type: GlossaryFormat;
}

/** The formats a glossary destination can be written in. */
export type GlossaryFormat = "json" | "markdown";

/** Where a glossary fault was found, and what it was. */
export interface MalformedGlossaryLocation {
  /** One-indexed line of the file; absent when the fault is the whole file's. */
  line?: number | undefined;
  path: string;
  reason: string;
}

/** A JSON destination whose path has been made absolute. */
export interface ResolvedCoinagerieJsonOutput {
  path: string;
  type: "json";
}

/** A markdown destination whose path has been made absolute. */
export interface ResolvedCoinagerieMarkdownOutput {
  description: string | undefined;
  path: string;
  type: "markdown";
}

/** One destination, resolved. */
export type ResolvedCoinagerieOutput =
  | ResolvedCoinagerieJsonOutput
  | ResolvedCoinagerieMarkdownOutput;

/** A run's vocabulary, and each destination's disagreement with it. */
export interface VocabularyReport {
  /** One entry per configured destination, in configuration order. */
  destinations: GlossaryDifference[];
  /** Every headword the code uses, sorted and de-duplicated. */
  words: string[];
}
