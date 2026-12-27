import type { QueryInput } from "../../../../graphql/generated/operations";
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
    options1: Readonly<{ path: readonly string[]; query: QueryState }>,
    read?: Readonly<{ signal?: AbortSignal }>,
  ) => Promise<QueryLevelAnswer>;
  /** Read rows. */
  readRows: (
    views: readonly NumbersCatalogView[],
    options1: Readonly<{ path: readonly string[]; query: QueryState }>,
    read?: Readonly<{ signal?: AbortSignal }>,
  ) => Promise<QueryRowsAnswer<NumberRow>>;
  /** Makes the api query. */
  toApiQuery: (
    views: readonly NumbersCatalogView[],
    state: QueryState,
    path: readonly string[],
  ) => QueryInput;
}
