import type { LexemeResult } from "../../../lexeme-card/lexeme-card.types";
import type { ApiLemma, DictionaryCatalog } from "../../dictionary-page.types";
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
  /** Makes the lemma result. */
  toLemmaResult: (lemma: ApiLemma, search: string) => LexemeResult;
  /** Makes the rows reader. */
  toRowsReader: (
    catalog: Pick<DictionaryCatalog, "search">,
  ) => (
    query: QueryState,
    path: readonly string[],
    read?: Readonly<{ signal?: AbortSignal }>,
  ) => Promise<QueryRowsAnswer<LexemeResult>>;
}
