// 🏷️ Types

/** The `PrincipalPart` column the API omits: its lexeme join. */
export type PrincipalPartDatabaseOnlyField = "lexeme";

/** The `Pronunciation` column the API omits: its lexeme join. */
export type PronunciationDatabaseOnlyField = "lexeme";

/** `Translation` columns the API omits: lexeme join, search vector. */
export type TranslationDatabaseOnlyField =
  | "lexeme"
  | "translationFullTextSearch";
