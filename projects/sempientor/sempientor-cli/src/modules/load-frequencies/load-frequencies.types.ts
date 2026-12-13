// 🏷️ Types

/** The parsed `load-frequencies` options. */
export interface LoadFrequenciesCommandOptions {
  /** The path of the tab-separated corpus file. */
  readonly file: string;

  /** The language code of the corpus. */
  readonly language?: string;
}
