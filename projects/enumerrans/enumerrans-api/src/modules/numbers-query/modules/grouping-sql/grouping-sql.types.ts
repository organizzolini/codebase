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
  /** How many numbers `grouping` holds, over its rows. */
  readonly items: string;
  /** One row per heading: `slug`, `rank`, `count` and the measures. */
  readonly measures: string;
  /** Absent when no metric is asked. */
  readonly metrics?: string;
}

/** How a level's headings are keyed, over `filtering` as `n`. */
export interface HeadingsSql {
  readonly columns: readonly string[];
  /** The `from` of `grouping`. */
  readonly from: string;
  /** The `group by` of `measures`, over `grouping` as `g`. */
  readonly groupBy: string;
  /** Whether `grouping` sums rows alike before headings join them. */
  readonly isSummed: boolean;
  /** What `grouping` selects beside the measured columns. */
  readonly keys: string;
  /** The join onto the headings, in `measures`; empty keeps every row. */
  readonly narrowing: string;
  /** A heading's slug, in `measures`. */
  readonly slug: string;
}
