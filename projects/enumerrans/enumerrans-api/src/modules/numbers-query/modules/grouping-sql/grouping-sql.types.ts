// 🏷️ Types

/** What one level's headings are compiled from. */
export interface GroupingRequest {
  /** `group/filter` headings; only the level's own limit it. */
  readonly chosenHeadings: readonly string[];
  readonly level: string;
  /** Metric slugs, measured per heading. */
  readonly metrics: readonly string[];
  /** The statement's parameters so far, which the chosen headings extend. */
  readonly parameters: unknown[];
}

/** The bodies of a level's CTEs, over `filtering`. */
export interface GroupingSql {
  /** The number columns `filtering` must select. */
  readonly columns: readonly string[];
  readonly grouping: string;
  /** One row per heading: `slug`, `rank`, `count` and the measures. */
  readonly measures: string;
  /** Absent when no metric is asked. */
  readonly metrics?: string;
}

/** How a level's headings are keyed, over `filtering` as `n`. */
export interface HeadingsSql {
  readonly columns: readonly string[];
  /** The `from` of `grouping`, with any join. */
  readonly from: string;
  /** The `group by` of `measures`, over `grouping` as `g`. */
  readonly groupBy: string;
  /** What `grouping` selects beside the measured columns. */
  readonly keys: string;
  /** A heading's slug, in `measures`. */
  readonly slug: string;
  /** Keeps the chosen headings, in `measures`. */
  readonly where: string;
}
