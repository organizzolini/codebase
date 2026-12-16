// 🏷️ Types

/** One directory's verdict, as printed after a run that named directories. */
export interface MeasureVerdict {
  directory: string;
  ok: boolean;
  /** What failed the directory, as plain lines; empty when it passed. */
  report: string;
}
