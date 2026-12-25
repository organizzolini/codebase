import type { LexemeResult } from "../../../../../../../lexeme-card/lexeme-card.types";

// 🏷️ Types

/** What getHistoryLexeme is called with. */
export interface HistoryLexemeInput {
  lexemeId?: null | string | undefined;
  word: string;
}

/** Where loading the entry's lexeme stands. */
export type HistoryLexemeState =
  | { lexeme: LexemeResult; status: "ready" }
  | { status: "failed" }
  | { status: "loading" }
  | { status: "missing" };
