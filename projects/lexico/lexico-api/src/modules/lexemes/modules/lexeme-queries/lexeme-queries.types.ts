// 🏷️ Types

/** Junction rows reached from words, and the `firstLetter` and `frequency` columns. */
export type LexemeDatabaseOnlyField =
  | "firstLetter"
  | "frequency"
  | "wordLexemes";

/** The `Lexeme` relations the API exposes, each as its own GraphQL type. */
export type LexemeRelationField =
  | "forms"
  | "inflection"
  | "principalParts"
  | "pronunciations"
  | "translations";
