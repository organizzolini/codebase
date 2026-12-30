import type { LexemeResult } from "../../../lexeme-card/lexeme-card.types";
import type {
  QueryFacetAnswer,
  QueryRowsAnswer,
  QueryState,
} from "@codebase/presentation";

// 🏷️ Types

/** The dictionary's page reads. */
export interface UseDictionaryReadsResult {
  /** Read facet. */
  readFacet: (
    query: QueryState,
    path: readonly string[],
    read?: Readonly<{ signal?: AbortSignal }>,
  ) => Promise<QueryFacetAnswer>;
  /** Reads one page of lemmas. */
  readRows: (
    query: QueryState,
    path: readonly string[],
    read?: Readonly<{ signal?: AbortSignal }>,
  ) => Promise<QueryRowsAnswer<LexemeResult>>;
}
