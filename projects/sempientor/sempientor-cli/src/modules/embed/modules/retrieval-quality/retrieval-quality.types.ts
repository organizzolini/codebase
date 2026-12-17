// 🏷️ Types

/** The parsed `retrieval-quality` options; one of the two is given. */
export interface RetrievalQualityCommandOptions {
  /** A lexicon snapshot to derive the sample from. */
  readonly lexicon?: string;

  /** The frozen sample file to run. */
  readonly sample?: string;
}
