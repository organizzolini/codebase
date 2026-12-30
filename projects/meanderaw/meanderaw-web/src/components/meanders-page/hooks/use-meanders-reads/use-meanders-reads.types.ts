import type { MeanderRow } from "../../meanders-page.types";
import type {
  QueryFacetAnswer,
  QueryRowsAnswer,
  QueryState,
} from "@codebase/presentation";

// 🏷️ Types

/** The meanders' page reads. */
export interface UseMeandersReadsResult {
  /** Read facet. */
  readFacet: (
    query: QueryState,
    path: readonly string[],
    read?: Readonly<{ signal?: AbortSignal }>,
  ) => Promise<QueryFacetAnswer>;
  /** Read rows. */
  readRows: (
    query: QueryState,
    path: readonly string[],
    read?: Readonly<{ signal?: AbortSignal }>,
  ) => Promise<QueryRowsAnswer<MeanderRow>>;
}
