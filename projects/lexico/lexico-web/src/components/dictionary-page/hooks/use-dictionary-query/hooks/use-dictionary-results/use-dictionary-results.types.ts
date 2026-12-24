import type { UseResultsResult } from "@codebase/presentation";

// 🏷️ Types

/** The results' memory, and the total of the query shown. */
export interface UseDictionaryResultsResult {
  /** Told a total as it is read. */
  onTotal: UseResultsResult["onTotal"];
  results: UseResultsResult["results"];
  /** Absent until the query shown has been read. */
  total: number | undefined;
}
