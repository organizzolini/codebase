import * as z from "zod/mini";

import type { LexemeMatchKind } from "../../../lexeme-card/lexeme-card.types";
import type { ResultNode } from "./search.types";

// 🔐 Private Constants

// 🔑 Public Constants

/**
 * The most lexemes one language's search is asked for.
 */
export const SEARCH_PAGE_SIZE = 24;

/**
 * Validates one language's search results as the API answers them.
 */
export const connectionSchema = z.object({
  edges: z.array(z.object({ node: z.custom<ResultNode>() })),
});

/** Match kind an API tier without a score stands for. */
export const MATCH_KINDS: Readonly<Partial<Record<string, LexemeMatchKind>>> = {
  ENCLITIC: "enclitic",
  LEMMA_EXACT: "exact-lemma",
  TRANSLATION_EXACT: "translation-exact",
  TRANSLATION_PREFIX: "translation-prefix",
  WORD_EXACT: "exact-form",
};
