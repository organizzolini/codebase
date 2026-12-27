import type { NumberRow, NumbersCatalogView } from "../../numbers-page.types";
import type {
  QueryLevelAnswer,
  QueryRowsAnswer,
  QueryState,
} from "@codebase/presentation";

// 🏷️ Types

/** The numbers' page reads. */
export interface UseNumbersReadsResult {
  /** Read level. */
  readLevel: (
    views: readonly NumbersCatalogView[],
    asked: Readonly<{ path: readonly string[]; query: QueryState }>,
    read?: Readonly<{ signal?: AbortSignal }>,
  ) => Promise<QueryLevelAnswer>;
  /** Read rows. */
  readRows: (
    views: readonly NumbersCatalogView[],
    asked: Readonly<{ path: readonly string[]; query: QueryState }>,
    read?: Readonly<{ signal?: AbortSignal }>,
  ) => Promise<QueryRowsAnswer<NumberRow>>;
}
