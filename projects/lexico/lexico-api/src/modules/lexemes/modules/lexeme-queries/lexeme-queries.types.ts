// 🏷️ Types

/** Junction rows reached from words, and the columns only queries read. */
export type LexemeDatabaseOnlyField =
  | "alphabetical"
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
