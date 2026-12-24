// 🏷️ Types

/** What one crawl has stored and tried, shared by its author pages. */
export interface LatinLibraryCrawl {
  /** The paths stored. */
  fetched: Set<string>;
  /** Whether each page fetched was stored. */
  outcomes: boolean[];
  /** The fetch under way for a path. */
  pending: Map<string, Promise<string>>;
}
