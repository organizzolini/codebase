// 🏷️ Types

/** `Lexeme` word junction rows, reached from the word side instead. */
export type LexemeDatabaseOnlyField = "wordLexemes";

/** The `Lexeme` relations the API exposes, each as its own GraphQL type. */
export type LexemeRelationField =
  | "forms"
  | "inflection"
  | "principalParts"
  | "pronunciations"
  | "translations";
