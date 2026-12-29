import type { LexemeResult } from "../../../../../../../../../lexeme-card/lexeme-card.types";
import type { HistoryLexemeInput } from "../../history-lexeme.types";

// 🏷️ Types

/** The reader of a history word. */
export interface UseHistoryLexemeResult {
  /** Get history lexeme. */
  getHistoryLexeme: (
    input: Readonly<HistoryLexemeInput>,
    signal?: AbortSignal,
  ) => Promise<LexemeResult | null>;
}
