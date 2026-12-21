// 🏷️ Types

/** One meander's `--rows`, `--columns`, and `--code` values. */
export interface CodeDrawingOptions {
  readonly code: string;
  readonly columns?: number | undefined;
  readonly repeats?: number | undefined;
  readonly rows?: number | undefined;
}
