// 🏷️ Types

/**
 * A page a run researched, shaped for `run_sources`: the extractor that made
 * the text, the place of the result, the text (cut to the per-source limit),
 * the title and the address.
 */
export interface ResearchSource {
  readonly extractor: string;
  /** Place of the page in the search's results, from 1; skipped pages leave gaps. */
  readonly position: number;
  readonly text: string;
  readonly title: string;
  readonly url: string;
}
