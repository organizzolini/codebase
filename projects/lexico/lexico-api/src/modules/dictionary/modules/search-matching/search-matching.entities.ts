// 🧬 Entities

import { registerEnumType } from "@nestjs/graphql";

/* cspell:words FULLTEXT */

/**
 * Search match classification source.
 */
export const SearchMatchSource = {
  ENCLITIC: "ENCLITIC",
  FUZZY: "FUZZY",
  LEMMA_EXACT: "LEMMA_EXACT",
  MEANING: "MEANING",
  PREFIX: "PREFIX",
  SUBSTRING: "SUBSTRING",
  TRANSLATION_EXACT: "TRANSLATION_EXACT",
  TRANSLATION_FULLTEXT: "TRANSLATION_FULLTEXT",
  TRANSLATION_PREFIX: "TRANSLATION_PREFIX",
  WORD_EXACT: "WORD_EXACT",
} as const;

/** One source of {@link SearchMatchSource}. */
export type SearchMatchSource =
  (typeof SearchMatchSource)[keyof typeof SearchMatchSource];

registerEnumType(SearchMatchSource, {
  description: "Classification of where and how a search match was found.",
  name: "SearchMatchSource",
});
