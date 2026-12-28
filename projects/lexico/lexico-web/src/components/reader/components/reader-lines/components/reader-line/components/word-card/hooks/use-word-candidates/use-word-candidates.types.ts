import type { WordCandidate } from "../../word-card.types";

// 🏷️ Types

/** The reader of a word's candidates. */
export interface UseWordCandidatesResult {
  /** Get word candidates. */
  getWordCandidates: (
    tokenId: string,
    signal?: AbortSignal,
  ) => Promise<WordCandidate[]>;
}
