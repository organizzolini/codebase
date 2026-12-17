import { createServerFn as createServerFunction } from "@tanstack/react-start";
import * as z from "zod/mini";

import { findWordCandidates } from "./word-card.utilities";

// 🔐 Private Constants

// 🔑 Public Constants

/** The token a word card looks up, validated at the server function boundary. */
export const getWordCandidatesInputSchema = z.object({
  tokenId: z.string().check(z.minLength(1)),
});

/**
 * Looks up the readings of one clicked word, for the word card.
 */
export const getWordCandidates = createServerFunction({ method: "GET" })
  .validator(getWordCandidatesInputSchema)
  .handler(async ({ data }) => findWordCandidates(data.tokenId));
