import type {
  LexemeFormRow,
  LexemeResult,
  ResultNode,
} from "../../lexeme-card.types";

// 🏷️ Types

/** The mapping of lexemes. */
export interface UseLexemeResultsResult {
  /** Makes the lexeme forms. */
  toLexemeForms: (
    lexeme: Pick<ResultNode["lexeme"], "wordForms">,
  ) => LexemeFormRow[];
  /** Makes the lexeme result. */
  toLexemeResult: (node: ResultNode, query: string) => LexemeResult;
}
