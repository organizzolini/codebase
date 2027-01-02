// 🏷️ Types

/** Two reports in Markdown, and what is said of them. */
export interface PostgresNormalizationComparisonArguments {
  readonly after: string;

  /** Empty when there is none yet. */
  readonly before: string;

  /** The project compared, if there is one. */
  readonly project?: string | undefined;
}

/** One row of a report's tables of facts. */
export interface PostgresNormalizationReportedFact {
  /** What repeats, without how much. */
  readonly fact: string;

  readonly howMuch: string;

  /** The table and the fact, by which facts are told apart. */
  readonly key: string;

  /** Where its part stands, the surest being 0. */
  readonly part: number;

  /** As the report quotes it. */
  readonly table: string;
}
