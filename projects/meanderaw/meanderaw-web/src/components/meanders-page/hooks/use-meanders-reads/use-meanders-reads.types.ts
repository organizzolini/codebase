import type { QueryInput } from "../../../../graphql/generated/operations";
import type { MeanderRow } from "../../meanders-page.types";
import type {
  QueryLevelAnswer,
  QueryRowsAnswer,
  QueryState,
} from "@codebase/presentation";

// 🏷️ Types

/** The meanders' page reads. */
export interface UseMeandersReadsResult {
  /** Read level. */
  readLevel: (
    query: QueryState,
    path: readonly string[],
    read?: Readonly<{ signal?: AbortSignal }>,
  ) => Promise<QueryLevelAnswer>;
  /** Read rows. */
  readRows: (
    query: QueryState,
    path: readonly string[],
    read?: Readonly<{ signal?: AbortSignal }>,
  ) => Promise<QueryRowsAnswer<MeanderRow>>;
  /** Makes the api query. */
  toApiQuery: (state: QueryState, path: readonly string[]) => QueryInput;
}
