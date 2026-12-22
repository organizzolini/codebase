import type { Results } from "../../numbers-page.types";
import type { QueryState } from "@codebase/presentation";

// 🏷️ Types

/** What one page of results holds. */
export interface UseResultsResult {
  /** What is selected when the reader chooses nothing. */
  defaultSelecting: NonNullable<QueryState["selecting"]>;
  /** How many levels headings nest by. */
  depth: number;
  /** Told a total as it is read. */
  handleTotal: (total: number) => void;
  results: Results;
  /** The query drawn and read, its selection filled in. */
  shown: QueryState & { selecting: NonNullable<QueryState["selecting"]> };
  /** Absent until the query shown has been read. */
  total: number | undefined;
}
