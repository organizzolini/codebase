import { WordCandidatesDocument } from "../../../../../../../../graphql/generated/operations";
import { READ_TIME_LIMIT } from "../../../../../../../lexeme-card/lexeme-card.constants";
import { readApi } from "../../../../../../../lexeme-card/lexeme-card.utilities";

import type { WordCandidate } from "./word-card.types";

// 🌎 Public Functions

/**
 * Lists the readings a token's word can take, following the token's stored
 * link to its word. Rejects when the API cannot be reached.
 */
export async function getWordCandidates(
  tokenId: string,
  signal?: AbortSignal,
): Promise<WordCandidate[]> {
  const { wordCandidates } = await readApi(
    WordCandidatesDocument,
    { tokenId },
    { signal, timeLimit: READ_TIME_LIMIT },
  );

  return wordCandidates;
}

// 🔏 Private Functions
