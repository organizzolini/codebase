import type { MatchedForm } from "../../components/lexeme-matched-forms/lexeme-matched-forms.types";
import type {
  LexemeFormRow,
  LexemeMatchInfo,
  LexemeResult,
  ResultNode,
} from "../../lexeme-card.types";

// 🏷️ Types

/** The mapping of lexemes. */
export interface UseLexemeResultsResult {
  /** Describe match. */
  describeMatch: (match: {
    distance: null | number;
    lemma: string;
    query: string;
    source: string;
  }) => LexemeMatchInfo;
  /** Match forms. */
  matchForms: (
    forms: readonly LexemeFormRow[],
    query: string,
    enclitic?: null | string,
  ) => MatchedForm[];
  /** Makes the lexeme forms. */
  toLexemeForms: (
    lexeme: Pick<ResultNode["lexeme"], "wordForms">,
  ) => LexemeFormRow[];
  /** Makes the lexeme result. */
  toLexemeResult: (node: ResultNode, query: string) => LexemeResult;
}
