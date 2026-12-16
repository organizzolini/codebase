// 🏷️ Types

/** How one directory's run went, and why it failed. */
export interface MeasureOutcome {
  failed: boolean;
  report: string;
}

/** One directory's verdict, as printed after a run that named directories. */
export interface MeasureVerdict {
  directory: string;
  ok: boolean;
  /** What failed the directory, as plain lines; empty when it passed. */
  report: string;
}
