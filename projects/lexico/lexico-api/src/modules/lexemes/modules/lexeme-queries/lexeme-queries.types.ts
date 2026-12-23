// 🏷️ Types

/** `Lexeme` word junction rows, reached from the word side, and dictionary columns. */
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
