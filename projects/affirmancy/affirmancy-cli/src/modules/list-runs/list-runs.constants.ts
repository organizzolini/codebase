// ♟️ Constants

/** How many runs `list-runs` shows when `--limit` is absent. */
export const DEFAULT_RUN_LIMIT = 20;

/** The column titles of the run table, in order. */
export const RUN_TABLE_HEADINGS = [
  "THREAD ID",
  "KIND",
  "SUBJECT",
  "STATUS",
  "STARTED",
  "STEPS",
  "TOKENS",
] as const;

/** Which columns hold numbers, and so align to the right. */
export const RUN_TABLE_NUMERIC_COLUMNS: ReadonlySet<number> = new Set([5, 6]);

/** A flag of `list-runs` has a value it cannot use. */
export class InvalidRunOptionError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "InvalidRunOptionError";
  }
}
