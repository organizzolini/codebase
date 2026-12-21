import { WordCandidatesDocument } from "../../../../../../../../graphql/generated/operations";
import { queryApi } from "../../../../../../../search-page/search-page.utilities";

import type { WordCandidate } from "./word-card.types";

// 🌎 Public Functions

/**
 * Lists the readings a token's word can take, following the token's stored
 * link to its word. Rejects when the API cannot be reached.
 */
export async function findWordCandidates(
  tokenId: string,
): Promise<WordCandidate[]> {
  const { wordCandidates } = await queryApi(WordCandidatesDocument, {
    tokenId,
  });
  return wordCandidates;
}

// 🔏 Private Functions
