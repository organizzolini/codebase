import type { LineConnection } from "../../reader.types";

// 🏷️ Types

/** The merger of the reader's lines. */
export interface UseMergedLinesResult {
  /** Merge lines. */
  mergeLines: (loaded: LineConnection, next: LineConnection) => LineConnection;
}
