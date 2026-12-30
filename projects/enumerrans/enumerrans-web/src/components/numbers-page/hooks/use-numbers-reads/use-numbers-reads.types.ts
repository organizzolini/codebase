import type { NumberRow, NumbersCatalogView } from "../../numbers-page.types";
import type {
  QueryFacetAnswer,
  QueryRowsAnswer,
  QueryState,
} from "@codebase/presentation";

// 🏷️ Types

/** The numbers' page reads. */
export interface UseNumbersReadsResult {
  /** Read facet. */
  readFacet: (
    views: readonly NumbersCatalogView[],
    asked: Readonly<{ path: readonly string[]; query: QueryState }>,
    read?: Readonly<{ signal?: AbortSignal }>,
  ) => Promise<QueryFacetAnswer>;
  /** Read rows. */
  readRows: (
    views: readonly NumbersCatalogView[],
    asked: Readonly<{ path: readonly string[]; query: QueryState }>,
    read?: Readonly<{ signal?: AbortSignal }>,
  ) => Promise<QueryRowsAnswer<NumberRow>>;
}
