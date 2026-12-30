import type { LexemeResult } from "../../../lexeme-card/lexeme-card.types";
import type { DictionaryCatalog } from "../../dictionary-page.types";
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
  /** Makes the rows reader. */
  toRowsReader: (
    catalog: Pick<DictionaryCatalog, "search">,
  ) => (
    query: QueryState,
    path: readonly string[],
    read?: Readonly<{ signal?: AbortSignal }>,
  ) => Promise<QueryRowsAnswer<LexemeResult>>;
}
