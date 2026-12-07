import type { LexemeMatchInfo } from "../../../components/lexeme/lexeme-match/lexeme-match.types";

// 🏷️ Types

/**
 * Says how far a lexeme's match is from the query.
 */
export interface UseLexemeMatchResult {
  /**
   * Says how far a match is from the query.
   */
  describeExtent: (match: LexemeMatchInfo) => string;
  // TODO: Declare what the hook returns.
}
