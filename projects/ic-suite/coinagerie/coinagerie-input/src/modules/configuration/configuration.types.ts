import type {
  CoinagerieConfiguration,
  ConfigurationOverrides,
  FoldWord,
} from "@coinagerie/interface";

// 🏷️ Types

/** The entries of `exclude.words`, split into exact words and patterns. */
export interface ExcludedEntries {
  /**
   * Regular expressions copied without their `g` and `y` flags, which make
   * `test` stateful and so flip between matching and missing.
   */
  patterns: RegExp[];
  words: string[];
}

/** What `loadConfiguration` is asked for. */
export interface LoadConfigurationArguments {
  /** The configuration file, relative to the working directory; never searched for. */
  configurationPath: string;
  /** What the command line overrides; nothing when absent. */
  overrides?: ConfigurationOverrides | undefined;
  /**
   * Absolute folder the run scans, which the file's relative paths resolve from.
   * Without one, the configuration file's folder.
   */
  rootDirectory?: string | undefined;
  /** Absolute path the command was run from; `configurationPath` resolves from it. */
  workingDirectory: string;
}

/** What reading a configuration file yields: its export and its excluded entries. */
export interface LoadedConfiguration {
  configuration: CoinagerieConfiguration;
  /** `exclude.words` once any function in it has been called, split. */
  excluded: ExcludedEntries;
}

/** Every default filled in and every path absolute. */
export interface ResolvedCoinagerieConfiguration {
  /** The absolute path of the file read. */
  configurationPath: string;
  /** The root the run scans: the given root, else the configuration file's folder. */
  directory: string;
  /**
   * `words` and `patterns` are resolved: a function in the file has been
   * called, and every entry is either an exact word or a pattern.
   */
  exclude: { paths: string[]; patterns: RegExp[]; words: string[] };
  /**
   * The configured fold, wrapped so a throw or an empty or non-string result
   * raises an `InvalidConfigurationError`; `undefined` when none is configured.
   */
  fold: FoldWord | undefined;
  include: string[];
  outputs: ResolvedCoinagerieOutput[];
  /** Words that skip every fold. */
  unfolded: string[];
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
