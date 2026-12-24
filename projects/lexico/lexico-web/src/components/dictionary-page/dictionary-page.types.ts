import type { DictionaryLemmasQuery } from "../../graphql/generated/operations";
import type { LexemeResult } from "../lexeme-card/lexeme-card.types";
import type { QueryCatalog, QueryResultsAhead } from "@codebase/presentation";

// 🏷️ Types

/** One lemma as the API lists it. */
export type ApiLemma =
  DictionaryLemmasQuery["dictionaryLemmas"]["lemmas"][number];

/** What the route reads before the page is drawn. */
export interface DictionaryRead {
  /** What the link opens; absent for a link the catalog cannot read. */
  ahead?: QueryResultsAhead<LexemeResult>;
  catalog: QueryCatalog;
}
