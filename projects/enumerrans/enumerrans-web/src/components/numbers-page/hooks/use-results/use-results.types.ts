import type { Columns, QueryDefaults, Results } from "../../numbers-page.types";
import type { QueryState } from "@codebase/presentation";

// 🏷️ Types

/** What one page of results holds. */
export interface UseResultsResult {
  /** The shown selection, as a table's columns. */
  columns: Columns;
  /** What the query takes where the reader chooses nothing. */
  defaults: QueryDefaults;
  /** Told a total as it is read. */
  handleTotal: (total: number) => void;
  results: Results;
  /** The query drawn and read, its defaults filled in. */
  shown: QueryState & { selecting: NonNullable<QueryState["selecting"]> };
  /** Absent until the query shown has been read. */
  total: number | undefined;
}
