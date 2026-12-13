// 🏷️ Types

/** A researched page shaped for `run_sources`. */
export interface ResearchSource {
  readonly extractor: string;
  /** Place of the page in the search's results, from 1; skipped pages leave gaps. */
  readonly position: number;
  readonly text: string;
  readonly title: string;
  readonly url: string;
}
