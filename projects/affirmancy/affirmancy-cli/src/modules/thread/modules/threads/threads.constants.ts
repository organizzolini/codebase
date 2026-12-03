import type { ThreadRow } from "@codebase/affirmancy-core";

// ♟️ Constants

/** How many threads `threads` shows when `--limit` is absent. */
export const DEFAULT_THREAD_LIMIT = 20;

/** The thread table's columns, in order, each with its heading and cell. */
export const THREAD_TABLE_COLUMNS: readonly {
  readonly cell: (thread: ThreadRow) => string;
  readonly heading: string;
  readonly numeric: boolean;
}[] = [
  { cell: (thread) => thread.threadId, heading: "THREAD ID", numeric: false },
  { cell: (thread) => thread.kind, heading: "KIND", numeric: false },
  {
    cell: (thread) => `${thread.subjectType}/${thread.subjectSlug}`,
    heading: "SUBJECT",
    numeric: false,
  },
  { cell: (thread) => thread.status, heading: "STATUS", numeric: false },
  {
    cell: (thread) => thread.startedAt.toISOString().replace(/\.\d+Z$/u, "Z"),
    heading: "STARTED",
    numeric: false,
  },
  {
    cell: (thread) => String(thread.stepCount),
    heading: "STEPS",
    numeric: true,
  },
  {
    cell: (thread) => String(thread.totalTokens),
    heading: "TOKENS",
    numeric: true,
  },
];

/** A flag of `threads` has a value it cannot use. */
export class InvalidThreadOptionError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "InvalidThreadOptionError";
  }
}
