// 🏷️ Types

/** A local corpus file and its language. */
export interface LoadFrequenciesFileInput {
  /** Lines per transaction; defaults to the graph runs line batch size. */
  readonly batchSize?: number | undefined;

  /** The language code of the corpus; defaults to en. */
  readonly language?: string | undefined;

  /** The tab-separated corpus file. */
  readonly path: string;
}

/** What one load did; counts cover committed batches only. */
export interface LoadFrequenciesSummary {
  /** Lines of the file the run read after the resume point. */
  readonly linesRead: number;

  /** Lines that were not a word, a tab and a count, skipped. */
  readonly malformed: number;

  /** Lines an earlier run of the same thread already covered, skipped. */
  readonly resumedFrom: number;

  /** Rows upserted, after repeated words in a batch collapsed to the last. */
  readonly rowsWritten: number;
}

/** A corpus line's reading. */
export type ParsedFrequencyLine =
  | { readonly kind: "blank" }
  | { readonly kind: "malformed" }
  | {
      readonly kind: "row";
      readonly occurrences: number;
      readonly word: string;
    };
