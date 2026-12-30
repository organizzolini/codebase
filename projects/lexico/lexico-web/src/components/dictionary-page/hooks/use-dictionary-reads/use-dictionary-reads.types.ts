import type { LexemeResult } from "../../../lexeme-card/lexeme-card.types";
import type {
  QueryLevelAnswer,
  QueryRowsAnswer,
  QueryState,
} from "@codebase/presentation";

// 🏷️ Types

/** The dictionary's page reads. */
export interface UseDictionaryReadsResult {
  /** Read level. */
  readLevel: (
    query: QueryState,
    path: readonly string[],
    read?: Readonly<{ signal?: AbortSignal }>,
  ) => Promise<QueryLevelAnswer>;
  /** Reads one page of lemmas. */
  readRows: (
    query: QueryState,
    path: readonly string[],
    read?: Readonly<{ signal?: AbortSignal }>,
  ) => Promise<QueryRowsAnswer<LexemeResult>>;
}
