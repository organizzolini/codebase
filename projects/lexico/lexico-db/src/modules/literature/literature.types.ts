import type { authorEra, textCollection } from "./literature.constants";

// 🏷️ Types

/** Union of allowed author era string literals. */
export type AuthorEra = (typeof authorEra)[keyof typeof authorEra];

/** Union of allowed text collection string literals. */
export type TextCollection =
  (typeof textCollection)[keyof typeof textCollection];
