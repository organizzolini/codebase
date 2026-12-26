// 🏷️ Types

/** How one ref's words differ from another's, each list by word. */
export interface CoinagerieComparison {
  readonly created: readonly CreatedWord[];
  readonly deleted: readonly DeletedWord[];
  readonly moved: readonly MovedWord[];
  readonly redefined: readonly RedefinedWord[];
}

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

/** The words each project uses, with their definitions. */
export interface CoinagerieMeasurement {
  /** Committed glossaries of the projects left unmeasured. */
  readonly glossaries?: readonly ListedGlossary[] | undefined;
  readonly projects: readonly MeasuredProject[];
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

/** A word some projects gained and none lost. */
export interface CreatedWord {
  /** Projects that already list it. */
  readonly alsoIn: readonly string[];
  readonly listings: readonly WordListing[];
  readonly word: string;
}

/** A word some projects lost and none gained. */
export interface DeletedWord {
  /** The projects that lost it, with what they said it meant. */
  readonly listings: readonly WordListing[];
  readonly word: string;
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

/** The words a project's committed glossary lists. */
export interface ListedGlossary {
  readonly name: string;
  readonly words: readonly string[];
}

/** Where a glossary fault was found, and what it was. */
export interface MalformedGlossaryLocation {
  /** One-indexed line of the file; absent when the fault is the whole file's. */
  line?: number | undefined;
  path: string;
  reason: string;
}

/** One project's vocabulary. */
export interface MeasuredProject {
  readonly name: string;
  /** Its folder from the workspace root, `.` for the root itself. */
  readonly root: string;
  /** Each word the code uses, with its committed definition or "". */
  readonly words: Glossary;
}

/** A word that left some projects and joined others. */
export interface MovedWord {
  /** Where it joined. */
  readonly after: readonly WordListing[];
  /** Where it left. */
  readonly before: readonly WordListing[];
  readonly word: string;
}

/** A word projects kept under another definition. */
export interface RedefinedWord {
  readonly after: string;
  readonly before: string;
  readonly projects: readonly string[];
  readonly word: string;
}

/** The projects that list a word under one definition. */
export interface WordListing {
  /** White space collapsed; "" when undefined. */
  readonly definition: string;
  readonly projects: readonly string[];
}

/** What a run leaves out, on top of whatever `.gitignore` already ignores. */
interface CoinagerieExclusions {
  /** Globs naming files left out of the scan. */
  paths?: string[] | undefined;
  /**
   * Words left out of the glossary: a list, or a function returning one.
   * Excluding `service` also excludes `services`, since exclusion applies after
   * folding.
   */
  words?: ExcludedWords | undefined;
}

/** The formats a glossary destination can be written in. */
type GlossaryFormat = "json" | "markdown";
