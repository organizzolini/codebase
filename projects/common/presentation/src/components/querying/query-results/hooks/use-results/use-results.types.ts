import type { QueryResultsMemory } from "../../query-results.types";

// 🏷️ Types

/** What one page of results holds. */
export interface UseResultsResult<TRow> {
  /** Told a total as it is read. */
  onTotal: (total: number) => void;
  results: QueryResultsMemory<TRow>;
  /** Absent until the query shown has been read. */
  total: number | undefined;
}
