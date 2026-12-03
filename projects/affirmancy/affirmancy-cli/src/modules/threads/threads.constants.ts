// ♟️ Constants

/** How many threads `threads` shows when `--limit` is absent. */
export const DEFAULT_THREAD_LIMIT = 20;

/** The column titles of the thread table, in order. */
export const THREAD_TABLE_HEADINGS = [
  "THREAD ID",
  "KIND",
  "SUBJECT",
  "STATUS",
  "STARTED",
  "STEPS",
  "TOKENS",
] as const;

/** Which columns hold numbers, and so align to the right. */
export const THREAD_TABLE_NUMERIC_COLUMNS: ReadonlySet<number> = new Set([
  5, 6,
]);

/** A flag of `threads` has a value it cannot use. */
export class InvalidThreadOptionError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "InvalidThreadOptionError";
  }
}
