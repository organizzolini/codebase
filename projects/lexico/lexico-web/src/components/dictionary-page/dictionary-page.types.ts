import type { DictionaryLemmasQuery } from "../../graphql/generated/operations";

// 🏷️ Types

/** One lemma as the API lists it. */
export type ApiLemma =
  DictionaryLemmasQuery["dictionaryLemmas"]["lemmas"][number];
