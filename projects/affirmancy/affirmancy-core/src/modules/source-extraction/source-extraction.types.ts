// 🏷️ Types

/** What an extractor found in a page. */
export interface ExtractedSource {
  /** The article's text, with table cells and list items kept apart. */
  readonly text: string;
  /** The title the extractor found, empty when it found none. */
  readonly title: string;
}

/**
 * Turns a downloaded page into the text a model reads. A seam: an extractor
 * that runs elsewhere (a Python sidecar over HTTP) implements the same contract.
 */
export interface SourceExtractor {
  /**
   * Returns the page's main text, or `undefined` when it has none. Never throws
   * for a page it cannot read.
   */
  extract: (page: SourcePage) => Promise<ExtractedSource | undefined>;
  /** Stored with every source this extractor produces, such as `readability`. */
  readonly name: string;
}

/** A downloaded page: its markup, and the address it came from. */
export interface SourcePage {
  readonly html: string;
  readonly url: string;
}
